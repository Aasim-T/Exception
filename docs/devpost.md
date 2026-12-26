# Exception 3.0

**Three SQL queries. Three identical answers. Can you change one value to show the difference?**

## Inspiration

An introductory database student sees three marks, 82, 76 and 91. How many distinct marks are there? Counting students, counting recorded marks and counting distinct marks all give 3. A correct answer leaves the reasoning unresolved.

That ambiguity prompted a second question. What should a student do next, whether they have a few minutes before an exam or a week to practise? We designed Exception around the learner’s next attempt.

## Two ways to study

**Quick Exam** ranks four topics by how many selected papers mention them. Students can inspect the matching lines, divide 5–60 minutes across topics and try short questions with different inputs. A match suggests a place to look. It cannot predict what will appear in an exam.

**Effective Learner** organizes practice into a daily schedule with breaks and videos selected for the topic. The activity streak records days of practice. Students can select notes, text PDFs and papers in Sources, search them and open numbered references to see the original passage. Students can use a lab to test a rule they have just studied.

## What happens after a mistake?

A student who confidently predicts three distinct values for [7, 8, 7] can compare two rules and construct an example that separates them. A missed answer, help or a bookmark places that concept in **Revisit this idea**. Guessing correctly carries no penalty. Students can skip the confidence question and remove saved choices later.

The learner must predict a result and select the reasoning on a fresh problem without a recorded hint. That success schedules a different check 48 hours later. A second independent success resolves the follow-up. This clock runs separately from the SQL notebook review. The app cannot observe outside help.

Students can move work off a missed day, set an exam date, adjust the time available on one day and see which activities still need room. They can also save paired binary search traces and bring a supported example from a cited passage into the SQL lab.

## What makes an example useful?

In the SQL lab, learners predict three counts before running SQLite. A table containing both a repeated mark and a missing mark can give three different counts. That looks convincing, but it changes two conditions at once. We ask for two separate experiments.

| Marks | Rows | Recorded marks | Distinct recorded marks | What changed |
| --- | ---: | ---: | ---: | --- |
| 82, 76, 91 | 3 | 3 | 3 | Starting example |
| 82, 82, 91 | 3 | 3 | 2 | One value repeats |
| 82, NULL, 91 | 3 | 2 | 2 | One mark is missing |

Students explain why each change matters, save the revised rule with their examples and try it on unfamiliar data. A follow-up is due after 48 hours.

The search lab tests the same habit. On the unsorted array `[1, 9, 3, 5]`, our binary search finds 9 immediately but misses 3. Learners can compare the steps with linear search and identify where binary search discards the target.

## The Missing Codes

A 3D printing lab has six jobs and four distinct project codes. Can we conclude that two jobs have missing codes? Students edit six records and use SQLite to produce two logs that fit the report but disagree on the missing count. They choose which measurement would settle the question and try a new parcel-register case. This optional investigation runs in the local demo.

## How we built it

We used React, TypeScript and Vite. The SQL lab reads a supported integer list and COUNT expression, then runs three fixed queries in the browser through sql.js. Separate checks determine which condition the data violates. SQLite can verify a numerical prediction. A teacher or learner still needs to assess the written explanation.

A challenge was making it hard to pass with a faulty rule. A student who grouped only adjacent repeats could get our earlier examples right. We added separated repeats, multiple missing values and a question about when all three counts agree.

Students can save their schedule and a syllabus outline in the local demo. Source files are processed locally. The code includes a separate Worker for authenticated profiles and optional Gemini ranking of selected excerpts. Neither service is required to try this build. Live account isolation and model behavior still need verification. Grading uses deterministic checks.

[Counterexample Cards](https://devpost.com/software/counterexample-cards) asks students to distinguish plausible rules. [Invariant](https://github.com/lucid-nightmares/invariant) finds counterexamples to a learner’s claim. Our focus is the student’s ability to isolate each condition independently and keep that evidence alongside the source and corrected explanation.

## How we will evaluate it

We plan to give 8–12 volunteers equal time either reading worked examples or constructing their own in the SQL lab. Both groups will attempt the same unseen task and a different one about 48 hours later. We will score whether each learner names both conditions and constructs both isolated examples with correct predictions.

This pilot is still pending. It examines the SQL lesson only. We also need to check how often paper matches lead to relevant passages and whether students can follow the daily schedule. Neither a streak nor a high practice score establishes understanding.

## AI disclosure

OpenAI’s Codex and subagents helped with planning, implementation, tests and documentation. The numerical results in the SQL lab come from SQLite.

---

## Recording guide for the team

Keep this section separate from the project write-up. Before recording, check every feature above against the final build and move unfinished work to future plans. Use fictional data and permitted sources throughout.

| Time | Show | Narration cue |
| --- | --- | --- |
| 0–10 s | Open the marks example. | “Three different rules give the same answer. How could we tell them apart?” |
| 10–23 s | Open Quick Exam. Inspect one paper match and its reference, then show a short test. | “A student with limited time can see why this topic was suggested.” |
| 23–35 s | Show the Effective Learner schedule, break and a topic video. | “A student with more time can plan a practice session and return to their source.” |
| 35–55 s | Predict and run the duplicate-only case, then the missing-only case. | “A repeated mark changes the distinct count. A missing mark changes the recorded count too.” |
| 55–68 s | Save the two examples, revised rule and independent follow-up. | “The student has to explain why both conditions matter.” |
| 68–79 s | Compare binary and linear search for 3 on the unsorted array. | “Where did the algorithm lose the target?” |
| 79–90 s | Show the planned comparison and follow-up. | “Can students construct both examples independently two days later? That is our next test.” |

Add captions, check audience permissions and keep completed participant records private.
