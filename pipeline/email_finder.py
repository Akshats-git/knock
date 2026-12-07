"""Founder email waterfall for Knock.

Per founder:
  1. MX lookup -> mail provider (Google Workspace, Microsoft 365, Zoho, other).
  2. Published evidence: fetch the company's own contact/about/team/careers pages
     (after a robots.txt check) and collect any address at the company domain.
  3. Learn the format from published addresses (first@, first.last@, ...).
  4. Generate candidates, ordered by the learned format, else by priors.
  5. Catch-all probe and SMTP RCPT check, only when port 25 is reachable or a
     Reacher backend (check-if-email-exists) URL is given. Nothing is ever sent.
  5b. When port 25 is blocked: Hunter's free plan (HUNTER_API_KEY). Domain Search
     learns the company's address format; Email Verifier checks the best candidate
     over SMTP from Hunter's servers. Capped by --max-verifications. Nothing is sent.
  6. Write statuses. Addresses go to out/private/ (gitignored); the public file
     carries only status, method, pattern and provider.

Never: LinkedIn, Wellfound, GitHub commit emails, or any site whose terms forbid it.

Usage:
  python email_finder.py out/founders.json [--reacher http://localhost:8080] [--smtp]
  HUNTER_API_KEY=... python email_finder.py out/founders.json --hunter [--no-domain-search] [--max-verifications 45] [--write-app]
"""
from __future__ import annotations

import argparse
import json
import random
import re
import smtplib
import socket
import string
import sys
import time
import unicodedata
from datetime import date
from pathlib import Path
from urllib.parse import urljoin
from urllib.robotparser import RobotFileParser

import os

import dns.resolver
import requests

UA = "KnockResearchBot/0.1 (student project; respects robots.txt)"
PAGES = ["", "contact", "contact-us", "about", "about-us", "team", "careers", "jobs", "press", "privacy", "security", "legal"]
EMAIL_RE = re.compile(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}")
ROLE_LOCALS = {"hello", "hi", "info", "contact", "support", "help", "team", "careers", "jobs", "hr", "press", "media",
               "sales", "privacy", "security", "legal", "billing", "admin", "partners", "founders", "dpo", "grievance",
               "compliance", "abuse", "noreply", "no-reply", "feedback", "community", "marketing", "ops", "accounts"}

PATTERNS = {
    "first@": lambda f, l: f,
    "first.last@": lambda f, l: f"{f}.{l}",
    "firstlast@": lambda f, l: f"{f}{l}",
    "f.last@": lambda f, l: f"{f[0]}.{l}",
    "flast@": lambda f, l: f"{f[0]}{l}",
    "last@": lambda f, l: l,
}
PRIOR_ORDER = ["first@", "first.last@", "firstlast@", "flast@", "f.last@", "last@"]


def norm(s: str) -> str:
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z]", "", s.lower())


def split_name(name: str) -> tuple[str, str]:
    parts = [norm(p) for p in name.split() if norm(p)]
    return (parts[0], parts[-1] if len(parts) > 1 else "")


def mx_provider(domain: str) -> tuple[list[str], str]:
    try:
        answers = dns.resolver.resolve(domain, "MX", lifetime=8)
    except Exception:
        return [], "none"
    hosts = sorted(((r.preference, str(r.exchange).rstrip(".").lower()) for r in answers))
    names = [h for _, h in hosts]
    joined = " ".join(names)
    if "google" in joined:
        prov = "google-workspace"
    elif "outlook" in joined or "protection.outlook" in joined:
        prov = "microsoft-365"
    elif "zoho" in joined:
        prov = "zoho"
    elif not names:
        prov = "none"
    else:
        prov = "other"
    return names, prov


_robots: dict[str, RobotFileParser] = {}


def allowed(url: str, base: str) -> bool:
    if base not in _robots:
        rp = RobotFileParser()
        try:
            r = requests.get(urljoin(base, "/robots.txt"), headers={"User-Agent": UA}, timeout=8)
            rp.parse(r.text.splitlines() if r.ok else [])
        except Exception:
            rp.parse([])
        _robots[base] = rp
    return _robots[base].can_fetch(UA, url)


def published_addresses(domain: str) -> dict[str, str]:
    """Addresses at the company domain found on the company's own pages -> page URL."""
    base = f"https://{domain}/"
    found: dict[str, str] = {}
    for p in PAGES:
        url = urljoin(base, p)
        if not allowed(url, base):
            continue
        try:
            r = requests.get(url, headers={"User-Agent": UA}, timeout=8, allow_redirects=True)
        except Exception:
            continue
        if not r.ok or "text/html" not in r.headers.get("content-type", ""):
            continue
        for e in EMAIL_RE.findall(r.text):
            e = e.lower().strip(".")
            if e.endswith("@" + domain) and not e.endswith((".png", ".jpg", ".svg", ".webp")):
                found.setdefault(e, url)
        time.sleep(0.4)
    return found


def learn_format(addresses: dict[str, str], founders: list[dict]) -> str | None:
    """Match published personal addresses against known names at the company."""
    for addr in addresses:
        local = addr.split("@")[0]
        if local in ROLE_LOCALS:
            continue
        for fd in founders:
            f, l = split_name(fd["name"])
            for pat, fn in PATTERNS.items():
                if l or pat == "first@":
                    if fn(f, l or f) == local:
                        return pat
    return None


def candidates(name: str, domain: str, learned: str | None) -> list[tuple[str, str]]:
    f, l = split_name(name)
    order = ([learned] if learned else []) + [p for p in PRIOR_ORDER if p != learned]
    out = []
    for pat in order:
        if not l and pat != "first@":
            continue
        out.append((pat, f"{PATTERNS[pat](f, l)}@{domain}"))
    parts = [norm(p) for p in name.split() if norm(p)]
    if len(parts) > 2:  # many founders go by a middle name, e.g. Naga Bharath Daka -> bharath@
        out.insert(2, ("middle@", f"{parts[1]}@{domain}"))
    return out


def port25_open() -> bool:
    try:
        socket.create_connection(("gmail-smtp-in.l.google.com", 25), timeout=5).close()
        return True
    except OSError:
        return False


def smtp_rcpt(mx: str, address: str) -> str:
    """RCPT TO check without sending. Returns accepted / rejected / unknown."""
    try:
        with smtplib.SMTP(mx, 25, timeout=10) as s:
            s.helo("knock-verify.local")
            s.mail("verify@knock-verify.local")
            code, _ = s.rcpt(address)
            s.rset()
        return "accepted" if code in (250, 251) else "rejected" if 500 <= code < 600 else "unknown"
    except Exception:
        return "unknown"


def reacher(url: str, address: str) -> str:
    try:
        r = requests.post(f"{url}/v0/check_email", json={"to_email": address}, timeout=60)
        res = r.json().get("is_reachable", "unknown")
        return {"safe": "accepted", "invalid": "rejected", "risky": "catch-all"}.get(res, "unknown")
    except Exception:
        return "unknown"


HUNTER = "https://api.hunter.io/v2"
HUNTER_PATTERNS = {"{first}": "first@", "{first}.{last}": "first.last@", "{first}{last}": "firstlast@",
                   "{f}.{last}": "f.last@", "{f}{last}": "flast@", "{last}": "last@"}


class HunterStop(Exception):
    """Quota used up, bad key or rate limit: stop calling Hunter, keep what we have."""


def hunter_get(path: str, params: dict) -> dict:
    key = os.environ.get("HUNTER_API_KEY", "")
    # Hunter: 401 = bad key, 403 = rate limit (back off and retry), 429 = usage limit reached.
    for wait in (2, 5, 15, None):
        r = requests.get(f"{HUNTER}/{path}", params={**params, "api_key": key}, timeout=30)
        if r.status_code != 403 or wait is None:
            break
        time.sleep(wait)
    if r.status_code == 401:
        raise HunterStop("Hunter rejected the API key")
    if r.status_code in (402, 403, 429):
        raise HunterStop(f"Hunter quota or rate limit reached (HTTP {r.status_code})")
    if r.status_code >= 400:
        try:
            detail = r.json().get("errors", [{}])[0].get("details", "")
        except ValueError:
            detail = ""
        raise HunterStop(f"Hunter returned HTTP {r.status_code}: {detail}")
    if r.status_code == 202:  # verification still running on Hunter's side; ask once more
        time.sleep(3)
        r = requests.get(f"{HUNTER}/{path}", params={**params, "api_key": key}, timeout=30)
    r.raise_for_status()
    return r.json().get("data") or {}


def hunter_pattern(domain: str) -> str | None:
    """Hunter Domain Search reports the address format it has seen at a domain, e.g. "{first}". One search credit."""
    data = hunter_get("domain-search", {"domain": domain, "limit": 1})
    return HUNTER_PATTERNS.get(data.get("pattern") or "")


def hunter_verify(address: str) -> tuple[str, int | None]:
    """Email Verifier: SMTP check run by Hunter. One verification credit. -> accepted / rejected / catch-all / unknown."""
    data = hunter_get("email-verifier", {"email": address})
    st = data.get("status")
    res = {"valid": "accepted", "invalid": "rejected", "accept_all": "catch-all"}.get(st, "unknown")
    return res, data.get("score")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("founders")
    ap.add_argument("--reacher", help="Reacher backend URL for SMTP checks")
    ap.add_argument("--smtp", action="store_true", help="Direct SMTP checks (needs outbound port 25)")
    ap.add_argument("--hunter", action="store_true", help="Use Hunter's free plan (HUNTER_API_KEY) for format and verification")
    ap.add_argument("--max-verifications", type=int, default=45, help="Hunter verification credits to spend at most (free plan: check your dashboard)")
    ap.add_argument("--no-domain-search", action="store_true",
                    help="Skip Hunter Domain Search (1 credit per domain) and spend the free credits on verifications only")
    ap.add_argument("--write-app", action="store_true", help="Also write the results into the app (src/data, data/private)")
    args = ap.parse_args()
    if args.hunter and not os.environ.get("HUNTER_API_KEY"):
        sys.exit("--hunter needs HUNTER_API_KEY in the environment")
    hunter_on = args.hunter
    credits = {"searches": 0, "verifications": 0}
    hunter_note = None

    founders = json.loads(Path(args.founders).read_text())
    by_domain: dict[str, list[dict]] = {}
    for fd in founders:
        by_domain.setdefault(fd["domain"], []).append(fd)

    can_smtp = bool(args.reacher) or (args.smtp and port25_open())
    print(f"SMTP checks: {'on' if can_smtp else 'off (port 25 blocked / no Reacher)'}; Hunter: {'on' if hunter_on else 'off'}", file=sys.stderr)

    public, private, domains = [], [], []
    today = date.today().isoformat()
    for domain, group in by_domain.items():
        t0 = time.time()
        mx_hosts, provider = mx_provider(domain)
        addrs = published_addresses(domain)
        learned = learn_format(addrs, group)
        learned_from = "published address" if learned else None
        catch_all = None
        if hunter_on and not args.no_domain_search and not learned and mx_hosts and not can_smtp:
            try:
                learned = hunter_pattern(domain)
                credits["searches"] += 1
                learned_from = "Hunter domain search" if learned else None
            except HunterStop as e:
                hunter_on, hunter_note = False, str(e)
            except requests.RequestException:
                pass
        if can_smtp and mx_hosts:
            probe = "".join(random.choices(string.ascii_lowercase + string.digits, k=10)) + "@" + domain
            res = reacher(args.reacher, probe) if args.reacher else smtp_rcpt(mx_hosts[0], probe)
            catch_all = res in ("accepted", "catch-all")
        domains.append({"domain": domain, "mxProvider": provider, "publishedAddresses": len(addrs),
                        "roleAddresses": sorted(a.split("@")[0] for a in addrs if a.split("@")[0] in ROLE_LOCALS),
                        "learnedPattern": learned, "learnedFrom": learned_from, "catchAll": catch_all, "seconds": round(time.time() - t0, 1)})
        for fd in group:
            cands = candidates(fd["name"], domain, learned)
            status, method, chosen, pattern = "pattern-guess", "", None, None
            direct = [a for a in addrs if a in {c for _, c in cands}]
            if not mx_hosts:
                status, method = "not-found", "domain has no MX records"
            elif direct:
                chosen = direct[0]
                pattern = next(p for p, c in cands if c == chosen)
                status, method = "source-confirmed", f"published on {addrs[chosen]}"
            elif can_smtp and catch_all is False:
                for pat, c in cands:
                    res = reacher(args.reacher, c) if args.reacher else smtp_rcpt(mx_hosts[0], c)
                    if res == "accepted":
                        chosen, pattern, status, method = c, pat, "smtp-verified", "SMTP RCPT accepted; nothing sent"
                        break
                else:
                    status, method = "not-found", "all candidates rejected over SMTP"
            elif catch_all:
                pattern, chosen = cands[0]
                status, method = "catch-all", "domain accepts any address; SMTP cannot confirm"
            elif hunter_on and credits["verifications"] < args.max_verifications:
                status, method, pattern, chosen = "pattern-guess", "Hunter verifier could not tell; unverified", cands[0][0], cands[0][1]
                # Learned format first; without one, try the two most common founder formats.
                for pat, c in cands[: 1 if learned else 3]:
                    if credits["verifications"] >= args.max_verifications:
                        break
                    try:
                        res, score = hunter_verify(c)
                    except HunterStop as e:
                        hunter_on, hunter_note = False, str(e)
                        break
                    except requests.RequestException:
                        break
                    credits["verifications"] += 1
                    if res == "accepted":
                        chosen, pattern, status = c, pat, "smtp-verified"
                        method = f"Hunter verifier: valid (SMTP check, score {score}; nothing sent)"
                        break
                    if res == "catch-all":
                        chosen, pattern, status = c, pat, "catch-all"
                        method = "Hunter verifier: domain accepts any address"
                        domains[-1]["catchAll"] = catch_all = True  # skip checks for the domain's other founders
                        break
                    if res == "rejected":
                        status, method = "not-found", "Hunter verifier rejected the candidates tried"
                        chosen = None
                time.sleep(0.2)
            else:
                pattern, chosen = cands[0]
                why = f"format learned from published address ({learned})" if learned else "prior: founders at small startups often use first@"
                status, method = "pattern-guess", f"{why}; unverified, port 25 unavailable"
            public.append({"personId": fd["personId"], "status": status, "method": method, "pattern": pattern,
                           "mxProvider": provider, "checkedAt": today})
            if chosen:
                private.append({"personId": fd["personId"], "email": chosen, "status": status})
        print(f"{domain:22} {provider:17} published={len(addrs)} learned={learned}", file=sys.stderr)

    out = Path(args.founders).parent
    (out / "private").mkdir(exist_ok=True)
    (out / "contacts.public.json").write_text(json.dumps(public, indent=2))
    (out / "domains.json").write_text(json.dumps(domains, indent=2))
    (out / "private" / "contacts.json").write_text(json.dumps(private, indent=2))

    counts: dict[str, int] = {}
    for p in public:
        counts[p["status"]] = counts.get(p["status"], 0) + 1
    summary = {"founders": len(public), "domains": len(domains), "smtpChecks": can_smtp,
               "verifier": "hunter" if args.hunter else None, "freeCreditsUsed": credits, "verifierNote": hunter_note,
               "byStatus": counts,
               "providers": {d["mxProvider"]: sum(1 for x in domains if x["mxProvider"] == d["mxProvider"]) for d in domains},
               "domainsWithPublishedAddress": sum(1 for d in domains if d["publishedAddresses"]),
               "domainsWithLearnedPattern": sum(1 for d in domains if d["learnedPattern"]),
               "avgSecondsPerDomain": round(sum(d["seconds"] for d in domains) / max(1, len(domains)), 1),
               "runDate": today}
    (out / "summary.json").write_text(json.dumps(summary, indent=2))
    if args.write_app:
        root = Path(__file__).resolve().parent.parent
        (root / "src/data/contacts.json").write_text(json.dumps(public, indent=2) + "\n")
        (root / "src/data/email-sample.json").write_text(json.dumps({"summary": summary, "domains": domains}, indent=2) + "\n")
        (root / "data/private").mkdir(parents=True, exist_ok=True)
        (root / "data/private/contacts.json").write_text(json.dumps(private, indent=2))
        print("wrote src/data/contacts.json, src/data/email-sample.json and data/private/contacts.json", file=sys.stderr)
    if hunter_note:
        print(f"Hunter stopped early: {hunter_note}", file=sys.stderr)
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
