# Knock

Write to founders who might write back.

Knock helps engineering students in India find startups where their work fits. It shows which founders share their background and drafts a short email with citations for review.

**[Read the methodology Doc](https://docs.google.com/document/d/1dRPNCUPBBfwPMyaHLLJ2ywPWh4rycjpurHEL3st0UZk/edit)** for sourcing, email results, costs and limits.

## Setup

You need **Node.js 22** and **pnpm 9**. You do not need API keys or a database.

```bash
git clone https://github.com/Akshats-git/knock.git
cd knock
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3000 and create an account.

### Optional: local AI drafts

Drafts and CV reading use an open-source model running on your machine through [Ollama](https://ollama.com). Without Ollama, Knock uses a built-in template instead.

```bash
ollama pull qwen2.5:7b   # about 4.7 GB
ollama serve
```

### Optional: real test emails

Without mail settings, the send step shows a preview. To send a real test email to your own inbox, copy `.env.example` to `.env.local` and fill in the SMTP values (for example, Gmail with an app password). Set `SESSION_SECRET` to any long random string.

## Try it in five minutes

1. On **Background**, choose **Use Riya’s sample profile**, then **Confirm and rank**.
2. On **Founders**, open **Pranay Prateek at SigNoz**. Check the shared college and its source.
3. Choose **Draft email**. Check the citation for each sentence.
4. Choose **Preview test email**.
5. Open **Data** to see the email results and the evidence for each fact.

On a fresh profile, choose **Use Ayaan’s sample profile** to see a match without shared background. Open **Asad Khan at TestMu AI**. The founder drawer connects Ayaan’s browser-testing project to TestMu’s Playwright cloud, and the draft leads with that same project.

## What it does

- **Founders.** 82 founders at 41 Indian startups, with 298 facts. 21 companies have a cited product capability. Each fact keeps its source URL, an excerpt and the date it was checked.
- **Ranking.** Company fit covers sector, stack, stage, location and timing. An overlapping project and cited product capability add up to 25 points. Shared background helps choose the founder and draft opening. The [ranking benchmark](docs/evaluation.md) shows 16 relevant recommendations out of 25 on the five development profiles, up from 14.
- **Drafts.** The model sees only sourced facts. The app checks every sentence and flags claims or numbers that have no source.
- **Safe sending.** Emails go only to your own verified address, up to 20 a day. No founder is ever emailed.
- **Pipeline.** Track replies on a board. Moving a card to Sent schedules follow-ups on day 4 and day 9.

## Founder email results

Of 69 founders in the email sample after the targeted source audit:

| Result | Founders |
| --- | --- |
| Published source names the founder and provides a work address | 11 |
| Other guessed address accepted by the mail server | 34 |
| Unresolved (catch-all domain) | 23 |
| Rejected | 1 |

The targeted audit corroborated one server-accepted candidate and found two published addresses on catch-all domains. The 13 founders added later have unchecked emails. The lookup cost $0 using Hunter's free plan, and the audit used public sources. Budget about $8 to check one existing candidate per founder across 1,000 founders, before discovery and review labour. See the [methodology Doc](https://docs.google.com/document/d/1dRPNCUPBBfwPMyaHLLJ2ywPWh4rycjpurHEL3st0UZk/edit) for costs and [pipeline/README.md](pipeline/README.md) for the Python tool.

## Tests

```bash
pnpm test                               # unit tests
pnpm exec playwright install chromium   # once
pnpm test:e2e                           # browser tests
```

## Project layout

```
src/app/        pages and API routes
src/components/ UI components
src/lib/        scoring, drafting checks, accounts, sending
src/data/       founder seed data and email results
pipeline/       email-finding pipeline (Python)
docs/           ranking evaluation and build plan
```

Accounts and saved work are stored on your machine under `data/private/` (not committed).
