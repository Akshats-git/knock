# Email-finding pipeline

Offline, never on Vercel (Vercel cannot open port 25).

```bash
python3 -m venv pipeline/.venv && pipeline/.venv/bin/pip install dnspython requests
npx tsx scripts/export-seed.ts                       # seed -> pipeline/out/founders.json
pipeline/.venv/bin/python pipeline/email_finder.py pipeline/out/founders.json --smtp
# or with a Reacher backend (docker run -p 8080:8080 reacherhq/backend):
pipeline/.venv/bin/python pipeline/email_finder.py pipeline/out/founders.json --reacher http://localhost:8080
```

Outputs: `out/contacts.public.json` (status only, safe to commit), `out/summary.json`,
`out/domains.json`, and `out/private/contacts.json` (addresses, gitignored).
Copy the public files into `src/data/` and the private file into `data/private/`.
