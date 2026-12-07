# Knock

Write to founders who might write back.

Knock helps an engineering student in India find founders of startups they would actually join, ranks those founders by what the student shares with them, and drafts a short email with citations and flags for claims that need review.

**Flow:** landing page → create an account → add your background (upload a CV or type it in) → see founders ranked by common ground and company fit → review a grounded draft on the letter sheet → send a test to yourself → track replies on the pipeline board.

[Methodology Google Doc](https://docs.google.com/document/d/1dRPNCUPBBfwPMyaHLLJ2ywPWh4rycjpurHEL3st0UZk/edit) · [Founder-email follow-up sample](src/data/contact-review.json)

## Results

| | |
| --- | --- |
| Shortlist | 82 founders at 41 Indian startups, with 286 sourced facts. Seven companies had an employer-listed opening when checked on 7 December. |
| Founder email sample | Of 69 founders in the email lookup sample, 8 had published work addresses and 35 more had an address accepted by a mail server (43 of 69 combined). 25 remained unresolved on catch-all domains, and one founder's candidates were rejected. The 13 founders added from recruiter spreadsheet leads have unchecked emails. |
| How | An automated search of 4,840 cited and company pages for addresses founders published, then the company's address format, then a mailbox check through Hunter's free verifier (port 25 is blocked at home). 61 checks, 30.5 free credits, $0 spent, no founder ever emailed. |
| Cost per 1,000 lookups | $0 for published sources and guesses, about $8 to check one guess per founder, about $49 for Hunter search plus checks. Human review (about 33 hours) costs more than any vendor. |
| Ranking benchmark | Five fictional profiles, 14 of 25 recommendations judged relevant. Fit-only also reached 14, and an always-blended ranking reached 12. [Results and reproduction](docs/evaluation.md) |
| Tests | 39 unit tests and 18 browser tests |

Details, sources and limits are in the [methodology Doc](https://docs.google.com/document/d/1dRPNCUPBBfwPMyaHLLJ2ywPWh4rycjpurHEL3st0UZk/edit) and [pipeline/README.md](pipeline/README.md).

## Five-minute review

1. With Node.js 22 and pnpm 9.15.9, run `pnpm install --frozen-lockfile && pnpm dev`. Open http://localhost:3000 and create an account. No keys or database are needed.
2. On **Background**, choose **Use Riya’s sample profile**, then **Confirm and rank**. Riya is a fictional student with an OpenTelemetry project.
3. On **Founders**, open **Pranay Prateek at SigNoz**. Check the IIT Madras connection and the source for SigNoz’s OpenTelemetry tooling. Expand **1 more at SigNoz** to see the other founder.
4. Choose **Draft email** and inspect the citations. Select **Preview test email** on the default setup without SMTP.
5. Open **Data** for the 69-founder email sample, the evidence for each fact and the cost assumptions.

## Run it

```bash
pnpm install
pnpm dev            # http://localhost:3000
pnpm test           # matching, data and drafting-check tests
pnpm test:e2e       # browser tests; starts the dev server if one is not running
```

The demo runs without API keys. With no mail settings, the send step opens a preview. Drafting and CV reading use an open-source model on your own machine through [Ollama](https://ollama.com):

```bash
ollama pull qwen2.5:7b   # about 4.7 GB, Apache-2.0
ollama serve             # if it is not already running
```

If Ollama is unavailable, Knock uses a deterministic template for drafts and built-in rules for text-based CVs. See `.env.example` for optional settings.

| Variable | Turns on |
| --- | --- |
| `OLLAMA_MODEL` | Which local model writes drafts (default `qwen2.5:7b`; `qwen2.5:3b` is faster on machines with less memory) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Real test sends, for example Gmail SMTP with an app password, or Brevo |
| `SESSION_SECRET` | Signs the account and verified-address cookies. Required in production |
| `APP_URL` | Base URL used in verification links |

The browser tests in `tests/` cover account switching, failed and delayed saves, background confirmation, ranking, draft review, PDF attachments and follow-up tracking. Test sends are captured inside the browser, so nothing is mailed. Run `pnpm exec playwright install chromium` once first. Set `KNOCK_TEST_URL` to test a server that is already running elsewhere.

No database is needed: seed data ships in the repo, and each account's state is kept in the browser and in a private file on the server.

**Accounts** (`src/lib/accounts.ts`, `src/app/api/auth`, `src/proxy.ts`): sign up with name, email and password. New accounts have individual records under `data/private/accounts/` (gitignored). Existing accounts in `data/private/accounts.json` remain readable. Passwords are hashed with scrypt, and the session is a signed http-only cookie. `/app` requires an account. Each account's background, drafts, pipeline and CV are cached in the browser and saved under `data/private/users/` on the server, so another browser on the same installation can restore them. A hosted version would move accounts and state to Postgres.

## How it works

- **Data** (`src/data/seed.ts`): 41 hand-picked companies, 82 founders and 286 facts. The recruiter spreadsheet supplied company leads for Zocket, Haber, AgNext, Spyne and CureBay. Company and founder details came from public sources.
  - The original seed was re-checked on 6 Dec. Each addition records its own check date.
  - A fact is attributed to a founder when the source identifies that person.
  - The YC directory helped identify companies, and 24 facts cite YC pages. A Wellfound lead surfaced Richpanel and a LinkedIn lead surfaced Rocketlane. The [hiring lead review](src/data/hiring-leads.json) pairs each discovery link with the employer listing and a founder-authored contact source. Richpanel’s own board corroborated senior Bengaluru roles. The internship stayed unconfirmed.
  - Unknown values stay null, and the selection rubric leaves unknown criteria out instead of guessing them.
- **Matching** (`src/lib/score.ts`, `src/lib/normalize.ts`): alias tables merge spellings such as "IITM" and "Indian Institute of Technology Madras". The score combines 0.5 × common ground + 0.4 × company fit + 0.1 × reachability. When the student has no sourced shared background, companies are ordered by fit.
  - Common ground: same college 40, past employer 35, community 30, hometown or home state 20, city 10; the highest signal counts in full and each extra signal adds 5.
  - The list and draft queue surface one founder per company. Expand a company to find co-founders. The hiring filter and hiring bonus require a named role with an employer application path checked within 30 days.
- **Grounded drafts** (`src/lib/draft.ts`, `src/app/api/draft`, `src/lib/llm.ts`): the local model gets only a facts pack, and Ollama constrains its output to a JSON schema. Every sentence is checked on the server and in the editor:
  - Citations match complete supported statements to the student, founder or company they describe. Names and model-suggested citations alone do not establish a match.
  - Uncited sentences get a red wavy underline.
  - Any number not in a cited fact is flagged; if the LLM invents one, the server falls back to the template.
  - Drafts prioritise a sourced product detail that overlaps the selected student project.
  - A live coach scores length, the hook, a single question, subject length, clichés and spam words, with separate rules for follow-ups.
- **Review queue**: "Draft the top 10" writes first drafts for distinct companies in the background. Open "Review drafts" and use the arrows to step through them.
- **Pipeline**: Drag a card to change its stage. Moving it to Sent schedules the day 4 and day 9 follow-ups. Move is available on touch screens and when using the keyboard.
- **Safe sending** (`src/app/api/send`, `src/lib/session.ts`):
  - Changing the background flags existing drafts for review. CVs attach only when the user selects the displayed filename.
  - The user proves their address once through a signed link, which sets an http-only signed cookie.
  - `/api/send` always sends to that address and ignores any recipient in the request.
  - Sends are capped at 20 a day.
  - "Open in Gmail" prefills compose from the user's own mailbox, with their own address as the recipient in test mode.
- **Email finding** (`pipeline/`): an offline Python waterfall: MX lookup, then addresses published on the company's own pages (robots.txt respected), then format learning and candidate generation, then a catch-all probe and an SMTP RCPT check when port 25 or a Reacher backend is available. Where port 25 is blocked, `--hunter` uses Hunter's free plan for the format and the SMTP check, within a credit cap.
  - Addresses are written to a gitignored file; the app ships only status and method.
  - The original run and six-case follow-up found 5 published addresses among 36 founders. In a separate review, both new founders published a work address for feedback. The Results table gives totals for the 69-founder email lookup sample, including the mailbox checks on 7 December. Apollo, Lusha and Claude-assisted enrichment are evaluated in the methodology Doc. The running app requires none of them.

## Repo map

```
src/app/(marketing) landing page and public /method page
src/app/(auth)      /sign-in and /sign-up
src/app/app/        /app/{background,founders,draft/[id],pipeline,data}
src/app/api/        auth, draft, CV parsing, verification and test-send routes
src/components/     ui/ primitives, brand/, marketing/, auth/, app-shell/, and one folder per app screen
src/lib/            types, normalisation, scoring, drafting checks, store, accounts, session, mailer
src/proxy.ts        sends signed-out visitors from /app to /sign-in
src/data/           seed facts, the landing page's sample student, email statuses and run summary
pipeline/           email-finding waterfall (Python)
scripts/            seed export, screenshot walkthrough
docs/PLAN.md        build plan and phases
```
