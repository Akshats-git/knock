<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Knock project context

Knock is Akshat's project for Proofr's founding full-stack internship assignment. It helps an engineering student in India find founders at startups they would genuinely join and explain why each founder might reply. Mapped (mpped.com) was the reference for the outreach flow.

- **Product flow.** The student adds a CV or enters their background, confirms the facts, and sees founders ranked by shared background and company fit. They can inspect the evidence, edit a short personalised email, send a test to their own verified inbox, and track replies and follow-ups. Assignment sends go only to the student.
- **Evidence.** Keep the source URL, excerpt and checked date for founder and company facts. A shared college or past employer can explain a match when the evidence identifies the individual founder. Leave unknowns open. Report published addresses, pattern guesses and mailbox checks separately. An MX record establishes only that the domain has a mail route.
- **Assignment brief.** Proofr asked for an end-to-end tool on a real, self-sourced sample of Indian startups, free or open-source tooling, and a cost estimate per 1,000 founder lookups. The requested deliverables were a hosted tool or GitHub setup instructions, a source repo with a README, a separate link-readable methodology Doc, and a short database and verification note. The brief gave 7 December 2026 at 6 PM IST as the deadline.
- **Earlier research.** The initial build plan explored Vercel, Supabase, hosted models and a larger dataset. Those were proposals. The design took inspiration from India's pale-blue inland letters. For setup, start with the [README](README.md). For sourcing decisions and measured email results, see the [methodology Doc](https://docs.google.com/document/d/1dRPNCUPBBfwPMyaHLLJ2ywPWh4rycjpurHEL3st0UZk/edit), [pipeline notes](pipeline/README.md) and [follow-up sample](src/data/contact-review.json).
- **Delivery check.** On 6 December 2026, Akshat confirmed that the sample test email reached his inbox. This confirms one end-to-end test send. Founder mailbox verification is measured separately.

## Akshat's working preferences

Make focused commits as fixes land. Use the configured Git author and omit assistant co-author trailers, tags and signatures.
