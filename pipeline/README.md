# Email-finding pipeline

Offline, never on Vercel (Vercel cannot open port 25).

```bash
python3 -m venv pipeline/.venv && pipeline/.venv/bin/pip install dnspython requests
npx tsx scripts/export-seed.ts                       # seed -> pipeline/out/founders.json
pipeline/.venv/bin/python pipeline/email_finder.py pipeline/out/founders.json --smtp
# or with a Reacher backend (docker run -p 8080:8080 reacherhq/backend):
pipeline/.venv/bin/python pipeline/email_finder.py pipeline/out/founders.json --reacher http://localhost:8080
```

Port 25 blocked (most home connections)? Use Hunter's free plan instead. Its domain search learns
each company's address format, and its verifier runs the SMTP check from Hunter's servers. Nothing is sent.
The key is read from the environment only and is never written to any output.

```bash
export HUNTER_API_KEY=...        # hunter.io > API; free plan
pipeline/.venv/bin/python pipeline/email_finder.py pipeline/out/founders.json --hunter --no-domain-search --max-verifications 90 --write-app
```

The free plan has 50 credits a month. A verification costs 0.5 credits and a Domain Search costs 1, so
`--no-domain-search` can spend the allowance on up to 100 checks. All 82 founders used
73 checks and 36.5 free credits. The app and its saved measurement run without a Hunter key. Repeating
the Hunter measurement requires a free API key.

`--write-app` copies the results into the app (`src/data/contacts.json`, `src/data/email-sample.json`)
and the addresses into `data/private/contacts.json` (gitignored), so the Data page shows the new run.

Outputs: `out/contacts.public.json` (status only, safe to commit), `out/summary.json`,
`out/domains.json`, and `out/private/contacts.json` (addresses, gitignored).
Copy the public files into `src/data/` and the private file into `data/private/`.

Public output includes each verifier's status or SMTP reply code in `mailboxChecks`,
with a separate `domainCheck` for catch-all evidence. A string found on a company page is
a publisher lead for identity review. The pipeline labels policy blocks, temporary
failures and incomplete checks inconclusive. It reports a rejection when every
candidate selected for the run received an explicit recipient rejection.

Run the verifier regression tests with
`pipeline/.venv/bin/python -m unittest discover -s pipeline -p 'test_*.py'`.

## Follow-up evidence

The December 5 snapshot remains in `out/`. The December 6 follow-up records six manually reviewed publisher pages in
[`contact-review.json`](../src/data/contact-review.json). Open the cited page, check who published the address and whether
it identifies an individual, then look up the company domain’s MX record. A grievance or support address stays a role inbox
even if the page names a founder. MX records establish domain routing only. The app merges published evidence into unresolved
guesses and keeps the original measurements intact. The follow-up used zero verifier credits and did not send founder mail.

## Batch added 6 December

`out-2026-12-06/` holds the run for the 22 founders at 11 companies added on 6 December (no SMTP, no Hunter).
All 22 came back as first-name guesses; eight of the 11 sites publish some address, but none named a founder.
Their statuses were appended to `src/data/contacts.json`; the 5 December files in `out/` are unchanged.

## Hunter run, 7 December

`out-hunter/` holds the run on all 60 founders with `--hunter --no-domain-search` (49 verifications,
24.5 free credits, no domain searches, nothing sent). Hunter accepted 29 mailboxes, 26 of them at `first@`
and three at `first.last@`. Fifteen domains accept any address, which left 28 founders as catch-all. One
founder's candidates were both rejected. The SigNoz pair stayed published. Rocketlane's published address
also passed the check, which serves as a positive control. These files replaced `src/data/contacts.json`
and `src/data/email-sample.json`. The app still shows a published source first, with the mailbox result
added to the note.

## Published-address search, 7 December

`founder_pages.py` repeats the manual follow-up automatically and spends no credits. For each
founder it reads the pages already cited in the seed and up to 150 pages from the company's own
sitemaps (blog, author and about pages first), when robots.txt allows. LinkedIn, Wellfound and
GitHub are skipped. The crawler checks each page redirect before following it and skips sites
whose robots rules cannot be checked. A hit is an address at the company domain that matches the
founder's name. Public excerpts mask email addresses.

```bash
npx tsx scripts/export-sources.ts
pipeline/.venv/bin/python pipeline/founder_pages.py pipeline/out-pages/founders.json --known data/private/contacts.json
```

The run read 4,180 pages across 31 domains in 11 minutes and returned three hits, all correct.
One was new: Hevo's author page for its co-founder and CTO links his work address. The other
two repeated addresses already found for Pranay Prateek and Amit RG. It missed two known company-site
addresses: Rocketlane's article sits outside the 150-page cap, and SigNoz's privacy page is not in
its sitemap. So on company sites the search found 2 of 4 known addresses, plus 1 new one. Hits are
read by a person and recorded in `src/data/page-review.json` before the app shows them as published.

## Batch added 7 December

`out-2026-12-07/` holds nine founders at five companies outside Bengaluru (Skyroot Aerospace and
Darwinbox in Hyderabad, Chargebee in Chennai, TestMu AI in Noida, Mindtickle in Pune), added because
25 of the first 31 companies were in Bengaluru. Hunter accepted seven at first run (11 checks). Naga
Bharath Daka's first@ and first.last@ were rejected. One more check on the name he goes by, bharath@,
was accepted, so the pipeline now tries a middle name for three-part names. Mindtickle's domain is
catch-all. The published-address search read 660 pages for these companies and found nothing.

## Targeted publisher audit, 7 December

The [audit ledger](../src/data/contact-audit.json) fixes the sample at ten server-accepted
cases and ten catch-all cases, with at most one founder per domain in each cohort. A stable
hash order fixed the sample before source review. The review looked at company and author
pages, research papers, interviews, and founder-owned profiles. Results were
eligible for promotion when the source connected the named founder to a work address on
the company domain.

One of ten accepted candidates matched a name and work address printed in a co-authored
paper. Two of ten catch-all cases gained a published individual address, one from interview
show notes and one from a founder's profile. The audit used zero verifier credits and
sent no messages. Published work-address coverage rose from 8 to 11 out of 69. After the
overlay, 34 other addresses remain server-accepted, 23 remain catch-all and one was rejected.
The original verifier snapshot stays in `src/data/contacts.json`.

The direct SMTP path also passed a controlled localhost check of a known recipient, an absent
recipient, a catch-all probe, a policy block and a temporary failure. The fixture observed
only envelope commands.

## Last batch, 7 December

`out-2026-12-07b/` holds the run for the 13 founders at Zocket, Haber, AgNext, Spyne and CureBay
(`--hunter --no-domain-search`, 12 verifications, 6 free credits, nothing sent). Seven candidates
were accepted: four at `first@` (Haber, AgNext) and three at `first.last@` (CureBay). Zocket and
Spyne accept any address, which left six founders as catch-all. The statuses were appended to
`src/data/contacts.json`, and the summary in `src/data/email-sample.json` now covers all 82 founders:
11 published, 41 accepted, 29 catch-all, 1 rejected.
