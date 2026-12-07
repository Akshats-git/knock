# Ranking and draft benchmark

The 7 December 2026 benchmark uses five fictional student profiles and the 41-company shortlist. The script contains the preassigned relevance labels. A company counts as relevant when its product matches the student's stated work and interests. These are editorial labels for a small development sample.

Each ranking returns five distinct companies. The fit-only baseline uses the same fit score, with a stable tie-break across companies. The blended order adds shared background and contact evidence. The released order uses the blend when the profile has sourced shared background and falls back to company fit otherwise. All three use the same draft writer.

| Profile | Founders with shared background | Blended | Fit only | Released | First released draft meeting the checks | Time |
| --- | ---: | ---: | ---: | ---: | --- | ---: |
| Riya, voice and observability | 10 | 3 | 3 | 3 | SigNoz | 8.7 ms |
| Arjun, payments and internal tools | 6 | 2 | 2 | 2 | Appsmith | 5.9 ms |
| Meera, healthcare delivery | 0 | 1 | 1 | 1 | CureBay | 6.0 ms |
| Dev, industrial and embedded systems | 0 | 3 | 4 | 4 | Haber | 12.6 ms |
| Ayaan, API and browser developer tools | 0 | 3 | 4 | 4 | SigNoz | 6.2 ms |
| **Relevant recommendations out of 25** | | **12** | **14** | **14** | | |

The 25 released drafts produced zero flags from the citation and number checker. A draft meets the benchmark check when its company is labelled relevant, it cites a company product fact and a student project, it has one question, and the checker raises no flags. Time is cumulative generation and checking through the first draft that meets those conditions. The times above come from a warm local HTTP run on the deterministic path. They exclude human review and editing. The benchmark measures the system's behaviour on these fixtures. Student preference, actual reply rate and the model-assisted path still need evaluation.

To reproduce the ranking and draft checks without a server, run `node --import tsx scripts/eval-ranking.mts`. For warm HTTP timings, start Knock with `OLLAMA_URL=http://127.0.0.1:1 pnpm dev` and run `node --import tsx scripts/eval-ranking.mts http://localhost:3000`.
