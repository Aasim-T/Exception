# Exception 3.0 and ConstructEd 2026

**Submission route** — App/Software Development. The [official brief](https://constructed-2026.devpost.com/) gives approximate judging weights. Themes are optional. Only the project write-up is required.

| Criterion | Weight | Evidence to show | Check before submission |
| --- | ---: | --- | --- |
| Educational problem | 30% | Three correct counts conceal different rules. Quick Exam serves short revision sessions. Effective Learner supports spaced practice. | Open with 82, 76 and 91. Ask what a correct answer alone tells the teacher. |
| Creativity and originality | 25% | The learner changes one condition at a time and keeps both examples alongside the revised rule. | Show why a mixed table cannot isolate one cause. Acknowledge [Counterexample Cards](https://devpost.com/software/counterexample-cards) and [Invariant](https://github.com/lucid-nightmares/invariant). |
| Solution or prototype quality | 25% | Reproducible SQLite counts, search traces, source references, short tests and a daily plan. | Check a valid paper match and an unrelated question. Verify break timing, topic links and streak behavior. Run both labs on the release build. |
| Evaluation and planning | 20% | [Pilot guide](pilot-guide.md), [participant sheets](participant-sheets.md), [blank log](pilot-log.csv) and [software checks](verification.md). | Separate software evidence from learner outcomes. Report the planned SQL pilot until actual observations exist. |

## Evidence still needed

- **Quick Exam** — Manually label relevant passages for a small set of permitted papers. Record how often a suggested reference is useful, when the system misses a relevant source and what happens when no source fits.
- **Effective Learner** — Ask volunteers to follow one schedule. Record whether the work and breaks fit their available time and whether the video addresses the intended topic. Count practice days separately from learning outcomes.
- **SQL lab** — Record unaided full scores over unaided completions after equal study time and again around 48 hours later. Keep missing visits separate. Evidence for this lesson cannot establish effectiveness for the whole product.

## Release check

Verify the [write-up](devpost.md) against the shipped build. Label pending features as planned, disclose AI assistance and confirm that any optional links open for judges. The [official cutoff](https://constructed-2026.devpost.com/rules) is 28 December 2026 at 11:45 PM CST, or 29 December at 11:15 AM IST.

## Full brief check

- **Eligibility** — The [event page](https://constructed-2026.devpost.com/) lists students age 13 or older, excludes companies and professional organizations and lists geographic restrictions. Verify each entrant against Devpost at registration. An existing project or work in progress is eligible under the [rules](https://constructed-2026.devpost.com/rules).
- **Required item** — Use the write-up through the AI disclosure in docs/devpost.md. It covers the problem, inspiration, approach, build process, challenges and planned evaluation. Exclude the recording guide. A repository, accessible prototype and video are optional for the software track. The current private site will require access. Do not present that URL as a public demo.
- **Themes** — Prediction and error checks address Understand and Diagnose. Controlled counterexamples and traces address Explain and Explore. Feedback, breaks and retry opportunities address Support and Empower. Themes carry no separate prizes. The brief allows AI assistance and encourages disclosure.
- **Scope** — Keep the demo on SQL counts and binary search. Share fictional examples. Describe the optional AI component as disabled until configured and tested. A useful claim for the demo is that a separated duplicate exposes a faulty rule. Claims about improving attention, grades, motivation or retention require learner data.

## Change decisions

| Request | Delivered and bounded |
| --- | --- |
| 3.5 and 3.6 | Effective Learner uses practice-sensitive prompts, adjustable time, breaks, two curated CS50 links and recall questions. |
| 3.7 | Server-only Gemini integration for opt-in passage ranking. Local search is the default. SQLite and algorithm traces determine correctness. |
| 3.8 | Original artwork, two distinct study modes and a streak that counts practice attempts, including mistakes. |
| 3.10 | Short tests, retry variations, explanations and a separate SQL review after 48 hours. |
| 3.12 | Selectable sources, exact excerpts and clickable highlights, informed by [Google’s source and citation workflow](https://support.google.com/gemininotebook/answer/16179559). No Google account sync or open-ended AI answers. |
| 3.13 | Hosted ChatGPT sign-in and optional, editable profile with nickname, college, course, latest score, time, days, minutes and syllabus. No roster, forced personal disclosure or automatic access to college systems. |

The best remaining evidence is an independent attempt on a new problem after a delay. Report the number who returned and what they could explain, including incorrect explanations.
