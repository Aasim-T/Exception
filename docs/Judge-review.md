# Exception 3.0 | ConstructEd rejection review

18 December 2026 · Baseline 902244b · Offline candidate for review

**Decision.** Continue with the project. Demonstrate the two learner-created counterexamples first. Protect independent assessment and make the evidence reproducible. The live site remains unchanged. This package contains an alternative source build and simulated regression checks. No volunteer results are claimed.

## Eligibility and presentation

The [event page](https://constructed-2026.devpost.com/) lists a student-only event for ages 13+ with location restrictions. Check the actual entrant details separately. AI assistance is permitted and disclosure encouraged. Existing projects are allowed under the [rules](https://constructed-2026.devpost.com/rules). The write-up is the only required submission item. The deadline is 28 December 2026 at 11:45 PM CST, or 29 December at 11:15 AM IST. Aim to submit on 28 December by 6 PM IST.

The private deployment has restricted access. Use a captioned recording with fictional data or a separately approved public demo that collects no student information. Check every optional link from a signed-out device. Leave out inaccessible links. The project’s private build and academic profile should stay protected.

## What the tests exposed

| Risk | Baseline observation | Candidate change | Remaining check |
|---|---|---|---|
| A quiz rewards guessing | In the default first round, selecting the first option every time gave 3/4 in a simulated interface. A synthetic SQL-only paper gave 3/3 using the same strategy against the question generator. | Ask for a typed count before revealing the answer. Rotate the binary choices and vary the initial round. | Try numeric entry on a phone and with keyboard only. A random answer may still be right. |
| Familiar inputs inflate scores | The first 80 generator seeds produced 20 unique questions per topic. The three SQL topics shared the same four-round answer-position cycle. | Spread out repeated number sequences and remove SQL choice positions. | The structural question bank remains finite. Use separate unseen questions in evaluation. |
| Earlier feedback primes recall | A synthetic 49-hour-old note displayed the inventory answer and rule on the same card as the review launch. The same rule was among the review choices. | Prior outcomes are collapsed. Earlier evidence opened during the current due notebook session is flagged. | A learner can consult notes elsewhere, reload or leave the page. Treat the built-in review as practice. Use a separate closed-note task for retention claims. |
| A correct answer erases an unrelated error | An incorrect distinct-count answer followed by a correct row count left one positive SQL status. The planner switched to search. | Store quiz outcomes per concept. Preserve the SQL priority while a different SQL concept remains unresolved. | The daily activity still opens a general SQL lesson. A future version should deep-link to the exact missed exercise. |
| Topic ranking misreads text | A theatre seating question triggered SQL row counts. Missing data in regression triggered SQL NULLs. A line break in binary search hid that topic. | Require more context for ambiguous counts and missing data. Join selected wrapped terms. | Keyword rules can miss authentic questions. Test separately on a manually labelled set of permitted papers with different layouts. |
| A citation can be real yet irrelevant | A COUNT query returned a sentence about a bicycle discount. | Require complete search terms in local retrieval. | Exact words can miss plurals, synonyms and some language forms. Test representative searches and preserve the no-match option. |

All baseline fixtures are synthetic. The checks establish reproducible behavior in the tested cases. They provide no estimate of how frequently students encounter these problems.

## Remaining judging risks and solutions

1. **Novelty.** [Counterexample Cards](https://devpost.com/software/counterexample-cards) also uses student-designed tests to distinguish rules. [JoinTrace](https://devpost.com/software/jointrace) uses prediction and SQL traces. [ExamSprint](https://devpost.com/software/examsprint-n1gy04) covers personalized study plans. [Lucky or Learned?](https://devpost.com/software/lucky-or-learned) covers confidence and guessing. These are public submissions to the same event. They are comparisons, not evidence of judging outcomes. Show how a learner has to break each SQL equality condition separately, save both examples, and apply the rule again. Do not claim worldwide novelty.
2. **Educational evidence.** Use the included pilot materials. Give willing SQL novices equal study time with either worked examples or constructed examples. Score a new task away from the app immediately and around 48 hours later. Report group sizes, unaided full scores, absences, help and limitations. If no study runs, describe the protocol and engineering results. Avoid claiming increased engagement or grades.
3. **Scope.** State two lab subjects, four quick-test topics, keyword retrieval and two curated videos. Use the term guided practice for the current tutor. Live Gemini ranking is unverified. Omit claims about arbitrary textbook understanding, guaranteed exam questions, or scoring written reasoning.
4. **Accessibility and trust.** Rehearse from a clean session. Confirm an unassisted start, file errors, text-only video alternatives, screen-reader feedback and focus order. Verify account isolation and deletion with authorized test profiles before inviting students. Keep materials fictional for the public walkthrough.
5. **A simpler demonstration.** Start with three different marks. Ask why the three queries agree. Change one mark into a repeat, restore it, and change one mark to NULL. Then show why [82, 82, NULL] cannot establish which single condition failed. Finish with a new context. Leave streaks, profiles and scheduling for the final few seconds.

## Reproduce the candidate

Use Node 24 in a fresh project directory. Run npm ci, npm test, npm run build and npm run dev. The 78 original tests are supplemented by seven targeted logic checks and one simulated UI session with a synthetic saved note and mocked identity. The new files are tests/diagnostics.test.ts and review-ui.test.ts. The UI fixture uses jsdom. It does not certify browser layout, multi-account sign-in, a real 48-hour return or an improvement in learning.

A clean run should report 86 passing tests. The numbers on a new quiz can vary. Verify the numerical answer from the displayed cells. For a SQL-only reproduction, paste “How does SQL COUNT(DISTINCT score) treat NULL values?” as a past paper. Each supported SQL question should require a number. The 3/3 shortcut describes the original release only.

The PRD and earlier test report refer to the baseline. This candidate has no live deployment or provider credentials. The product code changes are limited to Quick Exam, the results stored by concept, the notebook display and its text export, paper parsing and local search. Review and retest these changes before adoption.
