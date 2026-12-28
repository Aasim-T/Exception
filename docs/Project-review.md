# Exception 3.0 · Confidence calibration build

See [the eight logic fixes](Logic-fixes.md) for the changes to review integrity, storage, scoring feedback and source search.

This local release implements Understanding Debt and Confidence Assessment from pages 15–16 of the product requirements. The learner sees **Revisit this idea**. Each card explains what prompted the follow-up, what happened most recently and what to do next. The app gives no debt score or class ranking.

See [Confidence calibration](Calibration.md) for the optional estimate and the comparison by skill.

## Five-minute walkthrough

1. Open **Study → Start revision** with the sample papers. On the DISTINCT question, choose **Confident**, enter 99 and check the prediction. This intentionally wrong answer should create one Distinct values card.
2. In **Make two rules disagree**, change the last entry to 7. Compare the rules. The adjacent-only rule gives 3 on [7, 8, 7]. Counting each distinct value gives 2.
3. Choose **Revisit this idea**. Use **Show a hint**, close the dialog and reload. Open **Notebook** and continue practice. The case still counts as supported. For the first DISTINCT case [13, 14, 13, NULL, 0], the answer is 3. Count each recorded value once, wherever it occurs.
4. Submit both the number and the explanation. A correct supported answer leaves the item in practice. Try a fresh case without hints. On a clean run the next input is [0, 16, NULL, 17, 16, 17, 18]. Its distinct count is 4. Choose **Skip** or leave confidence blank. A successful check should show a review date 48 hours later.
5. Return to **Notebook** using the same browser, host and port. Try **Snooze 1 day**, then **Restore** under the hidden items. Clear confidence under **Attempt history and privacy**. The review date and correctness remain. A dismissed item can be restored. Deleting an idea also deletes its local attempt history.
6. At the due time, solve a different case without recorded help. The card moves to resolved and shows both dates. A new miss can reopen it. The automated UI test advances a simulated clock so you can check this sequence immediately without changing the computer clock.

The exact case numbers depend on prior work. A fresh browser profile gives a clean walkthrough without erasing any existing notes.

## Evidence rules

| Observation | Effect |
| --- | --- |
| Correct answer with Guessing, Unsure, Confident or no choice | Same credit. The learner can try a variation or bookmark the idea. Uncertainty alone creates no follow-up. |
| Wrong answer, recorded help or manual bookmark | Open one item for the skill. Repeated attempts update its history. A confident miss can prompt a comparison of competing rules. |
| Correct ordinary quiz or unrelated skill | Keep any required follow-up. A correct row count cannot clear a DISTINCT error. |
| Fresh follow-up with correct number and explanation, without a recorded hint | Schedule a new case for 48 hours later. Voluntary practice before that time cannot close the item. |
| Wrong or helped follow-up, or opening relevant saved evidence during a due review | Return to practice. The next independent success starts a new waiting period. |
| Fresh independent success on a case started at or after the deadline | Record both checkpoints and resolve the item. |

The SQL notebook attendance exercise still uses 48 hours from saving a rule. The follow-up clock starts at the first independent check. The app uses the device clock and does not send notifications. It cannot detect outside help or establish that a learner has mastered the subject. Written explanations remain self-reviewed.

## Implementation map

| Area | Files and coverage |
| --- | --- |
| FR-15 and FR-26 | `src/followups.ts` manages six skills, observations, scheduling, retries and generated checks. `src/Revisit.tsx` provides confidence choices, history, cards and the practice dialog. `src/Contrast.tsx` compares competing rules. |
| Quick Exam | `src/Quick.tsx` and `src/quickLogic.ts` use selected papers, reset attempts after a paper change and keep COUNT(*) separate from COUNT(score). |
| Effective Learner | `src/calendar.ts`, `src/Plan.tsx` and `src/schedule.ts` support daily budgets, rest days and an optional exam date. Move a missed activity forward. Work that cannot fit stays visible outside the plan. |
| Binary search | `src/SearchLab.tsx` and `src/SearchEvidence.tsx` let learners save a hit and a miss together, inspect both traces and try a new array. |
| SQL and Missing Codes | `src/main.tsx`, `src/engine.ts` and `src/MissingCodes.tsx` connect predictions and supported work to the relevant concepts. SQLite checks fixed queries. |
| Sources | `src/Sources.tsx`, `src/EvidenceSearch.tsx` and `src/sourceGuide.ts` provide local retrieval, authored hints, reference removal and a preview for supported SQL examples. Citation snapshots preserve the title, page, offset and excerpt. |
| Optional ranking | `worker/api.mjs` validates candidate indexes. `worker/local-rank.mjs` supports explicit local opt-in. Learners review and can remove excerpts before sending. Ranking never determines grades. |

## Verification and remaining work

- 184 automated tests in 27 files passed on Windows with Node 24. The tests cover the 48-hour boundary, stale and assisted attempts, simultaneous workspace edits, privacy controls, scheduling, source selection and mocked ranking. See the [README](../README.md) for commands.
- Browser checks exercised a confident miss, rule comparison, a hint across reload, scheduling, source transfer and saving search traces. A 320-pixel viewport check covered the plan and review dialog. The delayed success used a simulated clock in the automated UI test.
- The production build type-checks the app, compiles the client and packs the Worker. The Worker check compares all nine client files byte for byte. Three independent Python reference checks include 15,625 synthetic logs for Missing Codes.
- Live sign-in, real account isolation, an actual phone and screen reader, live Gemini responses, representative course papers and a student study still need verification. The local demo has no cloud sync. Additional subjects need reviewed exercises and answers. The [public demo](https://exception-3-0.vercel.app/) runs without a backend. It uses browser storage and local evidence search.
- Use the [pilot guide](pilot-guide.md) and withheld participant sheets to measure learning separately. Keep individual records private. Test results alone do not establish an educational benefit.

The source came from the supplied Judge Review candidate, SHA-256 `609b0233980455f753e11f72b5ee01e6676b4166f2a4fd50ed6ebba5d5449491`. This release retains the Windows asset-path fix, the paper-switch regression fix and The Missing Codes investigation. The earlier judge review, sprint checklist, alignment and verification documents are historical.

