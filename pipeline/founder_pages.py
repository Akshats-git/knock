"""Find addresses that founders or their companies have published on the open web.

The manual follow-up found most published founder addresses in signed company blog
posts, founders' own sites and replies the founders wrote. This step repeats that search
automatically and costs no credits:

  1. Pages already cited for the founder or the company in the seed (interviews,
     investor posts, the founder's own site).
  2. The company's own sitemap(s), including blog subdomains, ranked so that blog,
     article, author, about and team pages come first, capped per domain.

A page counts only if robots.txt allows our user agent. LinkedIn, Wellfound and GitHub are
skipped because their terms forbid this use. A hit is an address at the company domain whose
local part matches one of the founder's name formats. Every hit still needs a person to read the
page and confirm who published it and why before the app shows it as published.

Usage:
  python founder_pages.py pipeline/out-pages/founders.json [--max-pages 150]
Writes, next to the input file:
  hits.public.json   personId, page URL, format, excerpt with the address masked
  summary.json       pages scanned, hits, known addresses rediscovered
  private/hits.json  the addresses themselves (gitignored)
"""
from __future__ import annotations

import argparse
import json
import re
import sys
import time
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor
from datetime import date
from html import unescape
from pathlib import Path
from urllib.parse import urlparse

import requests

sys.path.insert(0, str(Path(__file__).parent))
from email_finder import EMAIL_RE, PATTERNS, UA, allowed, split_name  # noqa: E402

BLOCKED_HOSTS = ("linkedin.com", "wellfound.com", "angel.co", "github.com", "githubusercontent.com")
PRIORITY = re.compile(r"blog|post|article|author|learn|news|press|about|team|founder|story|journal|changelog|podcast", re.I)
OBFUSCATED = re.compile(r"[\w.+-]+\s*(?:\[at\]|\(at\)|\sat\s)\s*[\w-]+\s*(?:\[dot\]|\(dot\)|\sdot\s)\s*\w+", re.I)
SKIP = re.compile(r"\.(png|jpe?g|gif|svg|webp|pdf|zip|mp4|xml)$|/(tag|category|page)/\d*|/(de|fr|es|ja|pt|it)/", re.I)


def get(url: str, timeout: int = 10) -> requests.Response | None:
    host = urlparse(url).hostname or ""
    if any(host == h or host.endswith("." + h) for h in BLOCKED_HOSTS):
        return None
    base = f"{urlparse(url).scheme}://{host}/"
    if not allowed(url, base):
        return None
    try:
        r = requests.get(url, headers={"User-Agent": UA}, timeout=timeout, allow_redirects=True)
    except requests.RequestException:
        return None
    return r if r.ok else None


def sitemap_urls(host: str, limit: int) -> list[str]:
    """Page URLs from the host's sitemaps (robots.txt Sitemap lines, then /sitemap.xml)."""
    roots: list[str] = []
    r = get(f"https://{host}/robots.txt")
    if r is not None:
        roots = [line.split(":", 1)[1].strip() for line in r.text.splitlines() if line.lower().startswith("sitemap:")]
    roots = roots or [f"https://{host}/sitemap.xml", f"https://{host}/sitemap_index.xml"]
    pages: list[str] = []
    queue, seen = list(roots), set()
    while queue and len(seen) < 25 and len(pages) < limit * 20:
        sm = queue.pop(0)
        if sm in seen:
            continue
        seen.add(sm)
        r = get(sm)
        if r is None:
            continue
        try:
            root = ET.fromstring(r.content)
        except ET.ParseError:
            continue
        locs = [el.text.strip() for el in root.iter() if el.tag.endswith("loc") and el.text]
        if root.tag.endswith("sitemapindex"):
            queue.extend(sorted(locs, key=lambda u: not PRIORITY.search(u)))
        else:
            pages.extend(locs)
    pages = [u for u in dict.fromkeys(pages) if not SKIP.search(u)]
    pages.sort(key=lambda u: (not PRIORITY.search(u), len(u)))
    return pages[:limit]


def name_locals(name: str) -> dict[str, str]:
    f, l = split_name(name)
    return {fn(f, l or f): pat for pat, fn in PATTERNS.items() if l or pat == "first@"}


def scan_domain(domain: str, founders: list[dict], max_pages: int) -> dict:
    hosts = {domain, f"www.{domain}"} | {urlparse(u).hostname for fd in founders for u in fd["sources"]
                                         if (urlparse(u).hostname or "").endswith("." + domain)}
    blog_hosts = sorted(h for h in hosts if h not in (domain, f"www.{domain}"))
    urls = list(dict.fromkeys(u for fd in founders for u in fd["sources"]))
    per_host = max(20, max_pages // max(1, 1 + len(blog_hosts)))
    for h in [domain, *blog_hosts]:
        urls.extend(sitemap_urls(h, per_host))
    urls = list(dict.fromkeys(urls))[: max_pages + len(founders) * 10]

    wanted = {fd["personId"]: name_locals(fd["name"]) for fd in founders}
    hits: list[dict] = []
    seen_addr: set[tuple[str, str]] = set()
    scanned = 0
    for url in urls:
        r = get(url)
        time.sleep(0.3)
        if r is None or "html" not in r.headers.get("content-type", ""):
            continue
        scanned += 1
        text = unescape(r.text)
        for m in EMAIL_RE.finditer(text):
            addr = m.group(0).lower().strip(".")
            local, _, dom = addr.partition("@")
            if dom not in (domain, f"www.{domain}"):
                continue
            for pid, locals_ in wanted.items():
                if local in locals_ and (pid, addr) not in seen_addr:
                    seen_addr.add((pid, addr))
                    raw = re.sub(r"<[^>]+>", " ", text[max(0, m.start() - 400): m.end() + 200])
                    snippet = re.sub(r"\s+", " ", raw).strip().replace(m.group(0), "[address]")
                    snippet = OBFUSCATED.sub("[address]", snippet)
                    hits.append({"personId": pid, "address": addr, "pattern": locals_[local], "pageUrl": r.url,
                                 "excerpt": snippet[-300:]})
    return {"domain": domain, "pagesScanned": scanned, "blogHosts": blog_hosts, "hits": hits}


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("founders", type=Path)
    ap.add_argument("--max-pages", type=int, default=150)
    ap.add_argument("--known", type=Path, help="private contacts file; reports which known addresses were rediscovered")
    args = ap.parse_args()
    founders = json.loads(args.founders.read_text())
    by_domain: dict[str, list[dict]] = {}
    for fd in founders:
        by_domain.setdefault(fd["domain"], []).append(fd)

    t0 = time.time()
    with ThreadPoolExecutor(max_workers=8) as pool:
        results = list(pool.map(lambda d: scan_domain(d, by_domain[d], args.max_pages), by_domain))
    for res in results:
        print(f"{res['domain']:<22} pages={res['pagesScanned']:<4} hits={len(res['hits'])}", file=sys.stderr)

    out = args.founders.parent
    (out / "private").mkdir(parents=True, exist_ok=True)
    hits = [h for res in results for h in res["hits"]]
    (out / "private" / "hits.json").write_text(json.dumps(hits, indent=2))
    public = [{k: v for k, v in h.items() if k != "address"} for h in hits]
    (out / "hits.public.json").write_text(json.dumps(public, indent=2, ensure_ascii=False) + "\n")

    rediscovered = None
    if args.known and args.known.exists():
        known = {c["personId"]: c["email"].lower() for c in json.loads(args.known.read_text())}
        rediscovered = sorted({h["personId"] for h in hits if known.get(h["personId"]) == h["address"]})
    summary = {
        "founders": len(founders), "domains": len(by_domain),
        "pagesScanned": sum(r["pagesScanned"] for r in results),
        "foundersWithHit": len({h["personId"] for h in hits}),
        "hits": len(hits),
        "matchesKnownAddress": rediscovered,
        "minutes": round((time.time() - t0) / 60, 1),
        "runDate": date.today().isoformat(),
        "perDomain": [{k: v for k, v in r.items() if k != "hits"} | {"hits": len(r["hits"])} for r in results],
    }
    (out / "summary.json").write_text(json.dumps(summary, indent=2) + "\n")
    print(json.dumps({k: v for k, v in summary.items() if k != "perDomain"}, indent=2))


if __name__ == "__main__":
    main()
