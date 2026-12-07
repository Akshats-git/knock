# Ranking and draft benchmark

The 7 December 2026 benchmark uses five fictional students and the 41-company shortlist. A recommendation counts as relevant when the company's product fits the student's stated work and interests. The relevance labels in the script were fixed before this pass. These five profiles also guided the product research, so treat the results as a development benchmark.

Each method returns five distinct companies. The fit-only baseline uses sector, stack, stage, location and timing. The original blend adds shared background and contact evidence. The current rank adds up to 25 points for a sourced product capability that matches an actual project detail, and uses sourced shared background to break ties. All three use the current draft writer.

| Profile | Founders with shared background | Original blend | Fit only | Current | Drafts citing the same project and product as the rank | First current draft meeting checks | Time |
| --- | ---: | ---: | ---: | ---: | ---: | --- | ---: |
| Riya, voice and observability | 10 | 3 | 3 | 4 | 2 | SigNoz | 7.8 ms |
| Arjun, payments and internal tools | 6 | 2 | 2 | 3 | 1 | Appsmith | 6.8 ms |
| Meera, healthcare delivery | 0 | 1 | 1 | 1 | 1 | CureBay | 5.2 ms |
| Dev, industrial and embedded systems | 0 | 3 | 4 | 4 | 1 | Haber | 9.8 ms |
| Ayaan, API and browser developer tools | 0 | 3 | 4 | 4 | 2 | Hoppscotch | 5.2 ms |
| **Total out of 25** | | **12** | **14** | **16** | **7** | | |

The previous release reached 14 relevant companies on these labels. The current list brings in Sarvam for Riya and Cashfree for Arjun. TestMu goes from ninth in the fit-only order to fifth for Ayaan. It displaces another relevant company, so Ayaan's count stays at four.

The 25 current drafts raised zero citation or number flags. A draft meets the timing check when its company is labelled relevant, it cites a company product fact and a student project, it has one question, and the checker raises no flags. Timing is cumulative through the first qualifying draft on the warm local template API. Human review, editing, and writing with Ollama are outside this measurement.

To reproduce without a server, run `node --import tsx scripts/eval-ranking.mts`. For HTTP timings, start Knock with `OLLAMA_URL=http://127.0.0.1:1 pnpm dev` and run `node --import tsx scripts/eval-ranking.mts http://localhost:3000`.

## Walkthrough without shared background

On a fresh background, load **Ayaan’s sample profile** and confirm it. Open **Asad Khan at TestMu AI**. The drawer pairs TraceCheck, Ayaan’s tool for replaying API requests and comparing browser test runs, with TestMu’s cloud Playwright testing. The draft leads with TraceCheck and cites the same product capability. [TestMu’s Playwright product page](https://www.testmuai.com/playwright-testing/)

## Student review

Ask three consenting engineering students to confirm their backgrounds and mark which of the top five companies they would actually approach. For a founder with both shared background and a product match, use the same recipient, facts and ask to produce a shared-background opening and a project-first opening. Show the two drafts in random order, ask which they would send, and record the requested edits and minutes to approve. A student with no shared background can rate whether the project-first draft makes a specific, credible case. The replies and recipient addresses stay outside the study.

Record student ID, acceptable companies out of five, preferred draft (A, B, or neither), unsupported or generic claims, edits, and time to approval. This protocol is ready for participants. The current benchmark contains no student preference or reply data.
