# Exception 3.0
*App/Software Development · ConstructEd 2026*

[Try Exception 3.0](https://exception-3-0.vercel.app/) in your browser. Choose **SQL counts** to test the example below. No account or upload is required.

## A correct answer can hide a broken rule

Give a student three marks, 82, 76 and 91. Ask how many rows there are, how many marks were recorded and how many different marks appear. The answer is 3 every time. A student could get full credit by counting rows three times.

That ambiguity inspired Exception. We wanted introductory computer science students to be able to ask a harder question after a correct answer. What could I change to prove my rule works?

## What the student builds

In the SQL lab, the student predicts three counts and runs them in SQLite. Then they construct two examples. Replacing 76 with 82 makes the counts 3, 3 and 2. Replacing 76 with a missing value instead makes them 3, 2 and 2. Seeing both cases helps the student explain why every mark must be present and unique for all three counts to agree.

The binary search lab applies the same idea to algorithms. On [1, 9, 3, 5], a search can find 9 and miss 3. A side-by-side linear trace shows the student exactly where the search lost a value that was there all along.

Students can start with a short quiz based on topics in selected papers or build a study plan with breaks and recall. A missed prediction, hint or bookmark creates a follow-up for that concept. After an independent success, Exception schedules a different case 48 hours later.

## Learning to judge an answer

Confidence is optional. A student who feels sure and makes a mistake can test competing rules before revealing the solution. Over time, the notebook compares actual accuracy across confidence choices. Students can also give a percentage estimate and compare it with their results. Supported attempts appear separately. These choices never affect grades.

One design challenge was counting evidence fairly. The SQL lab checks three skills, but the student makes one confidence prediction. We count the submission once in the overall comparison and show each skill separately. Students can delete confidence data while keeping their answers and review dates.

## How we built and tested it

We built the interface in React and TypeScript. SQLite runs in the browser, and deterministic code checks search traces and predictions. The public demo finds evidence locally. The optional local launcher can use Gemini to explain passages that a student reviews and approves. The app checks quotes against those passages and lets students challenge a reference. A matching quote alone cannot establish that an explanation is correct.

We verified scoring, timing, storage and privacy with 184 automated tests. Three independent reference checks included 15,625 synthetic job logs. The Gemini tests used simulated replies. Codex assisted with implementation, debugging, testing and documentation.

## What we still need to learn

We plan to compare equal study time spent reading worked examples and constructing examples. Both groups would receive a new problem immediately and a different one about 48 hours later. We would score whether students independently identify both conditions and construct both examples with accurate predictions. We have not yet run this study or measured learning gains.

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
| 79–90 s | Show the confidence comparison and explain the planned follow-up. | “Can students construct both examples independently two days later? That is our next test.” |

Add captions, check audience permissions and keep completed participant records private.
