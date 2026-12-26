# Exception 3.0 | Project review and release plan

26 December 2026 · Local demonstration build · ConstructEd 2026

## What the product should prove

A student can copy a correct result while relying on a rule that fails on the next example. Exception asks the student to commit a prediction, change a condition, inspect an executable result, explain the difference and try the idea in a new context. A useful demonstration shows the student changing their reasoning. The separate learning study should measure whether they can still do it without help later.

The [Study Mate conversation](https://chatgpt.com/share/6b2ea963-baac-83ee-9aa2-b7214b92d343) began with a broad research notebook and narrowed to two computer science labs. The two study modes came from Aasim's revision of the idea. The final discussion added a question about insufficient evidence. Exception is the product name.

## Which version to use

| Version | What the evidence supports |
| --- | --- |
| Hosted baseline 902244b | The PRD records 78 tests. The [previous demo](https://exception-lab-aasim-26.aasim10201.chatgpt.site) returned HTTP 401 to a signed-out request. Its live internals were unavailable. |
| Judge Review RC1 | The supplied ZIP matched the PRD page 27 SHA-256, 609b0233980455f753e11f72b5ee01e6676b4166f2a4fd50ed6ebba5d5449491. I reproduced 86 passing tests in 10 files before editing. |
| Missing Codes experiment | The chat described a standalone HTML prototype. Its file was absent from RC1. This build includes a new implementation based on the discussion. Previous test totals and prototype-specific claims do not apply to this implementation. |
| This local build | Includes the two fixes below, optional investigation, local launcher, test additions and revised Devpost draft. All 90 tests in 12 files passed. No remote site, account settings or submission was changed. |

## Try it from Windows PowerShell

Extract the ZIP, open PowerShell in its Exception folder and use Node 24. The original source archive remains unchanged.

~~~powershell
node --version
node demo.mjs
~~~

Open http://127.0.0.1:5190/ and expand **The Missing Codes** below the labs. The launcher serves only the compiled client on loopback. It needs no npm installation, credentials or database. External videos require internet. Ctrl+C stops the server. Profile and activity use this browser and origin. A new port has separate browser storage.

For development, use a second PowerShell window in the same folder. The install requires npm registry access.

~~~powershell
npm ci
npm test
npm run build
node worker/check-build.mjs
npm run dev
~~~

The build checks TypeScript, bundles the client and packages the Worker. Use the address Vite prints. Restart the demo launcher after rebuilding. Do not open index.html directly. The SQLite runtime loads a WebAssembly file through HTTP.

## Requirements and code map

The reference is the 18 December PRD, pages 4–25. This map distinguishes source inspection from tests of a real service.

| PRD | Local behavior and limits | Source |
| --- | --- | --- |
| FR-01–03 | Optional nickname, course, college, percentage, study time, availability and syllabus. The local profile stays in browser storage. Hosted profile deletion is separate from clearing local files and notes. | Start.tsx, study.ts, worker/api.mjs |
| FR-04–07 | Quick Exam uses selected papers only. Each contributes once per matched topic. A weighted allocation distributes 5, 15, 30 or 60 minutes. Four topics cover distinct values, row counts, NULL and binary search. No papers triggers labelled examples. Unrelated real papers should produce no plan. | Quick.tsx, quickLogic.ts |
| FR-08–14 | Effective Learner builds a rolling plan for 1–30 days, 5–180 minutes per day. Includes breaks, recall, five-minute practice, rule-based prompts and two optional CS50 resources with checks. Active attempts count toward streaks, including mistakes. | Plan.tsx, schedule.ts, study.ts |
| FR-15, FR-26 | The main app tracks latest skill results. The new lesson offers optional confidence and competing explanations. A persistent per-skill follow-up queue remains proposed. | study.ts, MissingCodes.tsx |
| FR-16–19 | Selectable-text PDFs, TXT, Markdown and pasted material support local passage search. Review the extracted page and matching text. Limits include 10 MiB, 60 PDF pages and 300,000 characters. No OCR or Drive sync. | Sources.tsx, study.ts |
| FR-20–23 | The SQL lab compares total rows, recorded values and distinct recorded values. Students must isolate a repeat and a NULL separately. Written explanations are self-reviewed. | engine.ts, assessment.ts, main.tsx |
| FR-24–25 | On [1, 9, 3, 5] binary search hits 9 and misses 3. A linear scan exposes the discarded value. Sorting repairs the precondition. | SearchLab.tsx, searchLogic.ts |
| FR-27–30 | SQL notebook snapshots, exports, inventory application and a different attendance review 48 hours after saving. This is practice in the same browser. It does not establish independent retention. | model.ts, main.tsx |
| FR-31 | Optional server-side Gemini ranking selects from retrieved excerpts after opt-in. Keep off until live tests. SQL, quiz answers and search traces use deterministic code. | Sources.tsx, worker/api.mjs |

For hosted profiles, the Worker expects a trusted identity gateway, D1 binding DB and the migration in drizzle/0001_profiles.sql. GET, PUT and DELETE /api/me manage a profile. POST /api/rank uses the optional GEMINI_API_KEY and GEMINI_MODEL on the server. The local launcher intentionally exposes no API or credentials.

## Reproduced fixes and checks

1. **Quick Exam** — The React key used only topic IDs. Two papers could yield the same topic list as one, so the old answer or completed score stayed mounted. The new key uses sorted unique paper IDs and ordered topic IDs. Three regression checks cover removal, same-topic replacement and time/order changes. Two failed before the patch. All passed after it. Browser verification used two fictional COUNT papers, a submitted 4, a change to 30 minutes and deselecting one paper. The field stayed locked after the time change, then cleared after the paper change.
2. **Windows build** — The original Worker returned 200 for the page and 404 for the main JavaScript file. The packer now converts filesystem separators to URL separators. The smoke check fetched all nine packaged client files and compared each with the build byte-for-byte.
3. **The Missing Codes** — Available below Study, Quick Exam and Effective Learner. A learner can choose a confidence level, compare logs, request a hint, choose the extra measurement, attempt another problem and download a practice record. Only the latest parcel result feeds the separate SQL skill signal. The investigation itself resets on reload. A real SQLite-backed UI test rejects an invalid log and a duplicate missing count, then completes the lesson. Browser checks covered the compiled app and the new lesson at 320 CSS pixels with no page-wide overflow. This was a simulated viewport.
4. **Independent example checks** — With Python 3.11, run python docs/verify_examples.py. The script enumerates 15,625 synthetic ordered logs using four codes and NULL. Of the 3,360 with all four codes, 1,560 have zero missing, 1,440 have one missing and 360 have two missing. This establishes possibility only. The counts are not prevalence estimates. The script also checks the PRD's SQL and binary-search fixtures.

## A focused 90-second demo

- **0–15 seconds** — Ask whether six jobs and four distinct codes prove exactly two missing. Commit an answer.
- **15–40 seconds** — Check the starting log. Change job 5 from NULL to 0. Both logs fit the report, yet the missing count changes from two to one.
- **40–55 seconds** — Choose COUNT(code). Explain why the recorded count is the missing piece. Solve the parcel transfer task and show the export.
- **55–75 seconds** — In Quick Exam, show the paper excerpt and a numerical prediction. In Effective Learner, point out a targeted exercise and recall time.
- **75–90 seconds** — Show a saved SQL lab explanation and describe the separate 48-hour review. Label any staged review. The investigation export and the SQL notebook are separate.

## Remaining decisions in order

1. **Submission.** Update docs/devpost.md with the actual team and build. Test links signed out. A captioned recording with fictional data is a practical option while the hosted page is restricted. Only the write-up is compulsory. The [event page](https://constructed-2026.devpost.com/) lists approximate weights of 30% problem, 25% originality, 25% solution and 20% evaluation. The [rules](https://constructed-2026.devpost.com/rules) give 28 December 2026 at 11:45 PM CST, equivalent to 29 December at 11:15 AM IST. Check eligibility and team details before submitting.
2. **Real deployment.** Verify two fictional accounts, sign-out, back navigation, isolation, deletion and recovery. Test representative PDFs and permitted papers with independently labelled topics and unrelated controls. Check keyboard, screen reader, zoom and a real phone. Confirm optional ranking with fictional inputs or keep it off. No such live validation is claimed.
3. **Learning evidence.** The PRD proposes 8–12 volunteers, equal eight-minute study periods, worked examples versus learner-made cases, a new immediate task and a separate task around 48 hours later. Use docs/pilot-guide.md and the participant sheets. Withhold test cases. Report assisted attempts, absences and unaided four-point results separately. No evidence of better grades, concentration or retention has been collected here.
4. **After stabilization.** Add optional confidence across both modes and one “Revisit this idea” entry per skill. Open it on a miss, help or bookmark. Schedule a different check 48 hours after a fresh unaided success. Resolve only after the second unaided success. A correct COUNT(*) must never clear a DISTINCT error. Keep this clock separate from notebook save time. Later improvements include missed-day recovery, a binary-search notebook and additional reviewed labs.

The competitor references in PRD page 3 inform the positioning. This review did not independently establish novelty or rank the project against the field.
