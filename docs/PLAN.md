# Knock build plan

Knock helps an engineering student in India find founders of startups they would join,
rank them by shared ground, and send each a short email where every claim has a source.

## Architecture

- **Next.js 16, run locally.** UI and API routes in one app.
- **Seed data in the repo** (`data/*.json`): companies, people, facts with source URL,
  excerpt and checked date. Email *addresses* never enter git; only status and method do.
  Private addresses live in `data/private/contacts.json` (gitignored) or the `KNOCK_CONTACTS` env var.
- **User state in the browser** (localStorage + IndexedDB for the CV). Nothing personal is stored server-side.
- **Send-to-self enforced on the server**: the user verifies their address once through a signed
  link; a signed, http-only cookie holds that address and `/api/send` only ever sends there.
- **LLM**: open-source models run locally through Ollama (default qwen2.5:3b), with deterministic templates when Ollama
  is not running or the model is not pulled.
- **Offline pipeline** (`pipeline/`, Python): MX lookup, published-address check, pattern
  generation, catch-all probe and SMTP check (needs port 25), writes contact statuses.

Deviation from the research plan: Supabase dropped. The app needs no account to run, cannot be
paused for inactivity, and send-to-self is still enforced server-side.

## Phases

| # | Phase | Done when |
|---|---|---|
| 0 | Scaffold, theme, repo | App builds; repo on GitHub |
| 1 | Data + pipeline | Seed loads; pipeline runs on the sample |
| 2 | Matching engine | Two profiles rank differently; tests pass |
| 3 | Step 1 Background | Sample profile and a PDF both produce confirmed chips |
| 4 | Step 2 Founders | Ranked table, filters, drawer with sources |
| 5 | Step 3 Draft | Grounded draft with claim checks, coach score, hook picker |
| 6 | Send | Verified send to self, Open in Gmail, postmark |
| 7 | Tracker | Status board, notes, follow-up dates and drafts |
| 8 | Landing + data page | Counts and sample results visible |
| 9 | Verify + polish | Screenshots at 390 and 1440 px, no console errors |
