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
pipeline/.venv/bin/python pipeline/email_finder.py pipeline/out/founders.json --hunter --max-verifications 45 --write-app
```

`--write-app` copies the results into the app (`src/data/contacts.json`, `src/data/email-sample.json`)
and the addresses into `data/private/contacts.json` (gitignored), so the Data page shows the new run.

Outputs: `out/contacts.public.json` (status only, safe to commit), `out/summary.json`,
`out/domains.json`, and `out/private/contacts.json` (addresses, gitignored).
Copy the public files into `src/data/` and the private file into `data/private/`.
