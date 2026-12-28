# Exception 3.0

**Can you change one value to prove your answer was right for the right reason?**

Exception helps introductory computer science students test their understanding of SQL and binary search. Predict a result, construct a case where two plausible rules disagree, then try a fresh problem two days later.

[**Open the live demo**](https://exception-3-0.vercel.app/) · [ConstructEd 2026 write-up](docs/ConstructEd-Writeup.md) · [Run locally](#run-locally) · [Verification](#verification)

## For judges

Open the demo in a modern browser. You can use the sample data immediately without an account, upload or API key.

### Try the SQL experiment

Three students scored 82, 76 and 91. Each question has the same answer, **3**, whether you count rows, recorded marks or different marks. A learner could count rows three times and get full credit. Change one mark to see which rule they actually used.

1. Choose **Study → SQL counts**. Enter `3`, `3`, `3` and click **Run experiment**. Choose **It counts different recorded marks**, then **Start challenges**.
2. Replace the second mark with `82`. Predict `3`, `3`, `2`. Run the experiment and select **Next challenge**.
3. In the reset table, toggle **NULL** on row 2. Predict `3`, `2`, `2` and run again. Choose **Explain results** to write the rule and save your evidence.

![Exception SQL lab with marks 82, 82 and 91. SQLite returns three rows, three recorded marks and two distinct marks.](docs/assets/sql-repeat.png)

| Marks | `COUNT(*)` | `COUNT(marks)` | `COUNT(DISTINCT marks)` |
|---|---:|---:|---:|
| 82, 76, 91 | 3 | 3 | 3 |
| 82, 82, 91 | 3 | 3 | 2 |
| 82, NULL, 91 | 3 | 2 | 2 |

All three counts agree exactly when every row has a mark and every mark is unique. The [SQL engine](src/engine.ts) runs fixed queries in a fresh SQLite database in the browser. It never executes SQL supplied by a learner.

### Follow a confident mistake

Choose **Study → Start revision** with the sample papers. On **Distinct values**, choose **Confident**, set the optional estimate to **90%** and enter the total number of displayed cells, including repeats. Click **Check prediction**. In **Make two rules disagree**, change the last entry to `7` and click **Compare rules**.

![On the list 7, 8, 7, merging adjacent repeats returns three while counting unique values returns two.](docs/assets/compare-rules.png)

Select **Revisit this idea**. Try a hint, then try another case without help. A correct prediction and explanation on a fresh, independent attempt schedule a different case **48 hours later**. A correct answer with a hint stays in practice. The [walkthrough](docs/Project-review.md) includes example answers and the conditions for resolving a review.

### Check whether confidence matches accuracy

Open **Notebook → Confidence calibration → See estimates by range**. In the five scripted answers below, average confidence and accuracy both reached 80%. In the highest range, only one of two answers was correct despite a 95% average estimate.

<details>
<summary>See the Notebook and reproduce the five-answer example</summary>

![Notebook comparing five demonstration answers. The overall averages match at 80%, while accuracy for estimates from 90% to 100% is 50%.](docs/assets/confidence-ranges.png)

Start in a fresh browser profile. Do the confident mistake above **before** the SQL lab. Leave the hinted attempt unrated. For the independent follow-up, choose **Unsure** at 60% and answer correctly. Then complete the three SQL experiments correctly with estimates of 70%, 80% and 100%, in that order. Set each estimate after editing the table.

One three-part SQL prediction counts once in the overall comparison. Select a skill to inspect its individual results, or switch from **All saved** to **Latest 10**. Confidence never changes the grade. These five answers illustrate the calculation. They are too few to infer a learning effect.

</details>

The [calibration guide](docs/Calibration.md) explains grouped answers, recorded help, optional estimates and the weighted gap across ranges.

## Other ways to explore

| Open | Try | What to look for |
|---|---|---|
| **Binary search** | Keep `[1, 9, 3, 5]`. Trace `9`, then `3`. | Binary search finds 9 but discards the side containing 3. Compare the linear trace and save both outcomes. |
| **The Missing Codes** | Choose **We need more evidence**. Check the original log, then set Job 5 to `0` and check again. | Four distinct codes are consistent with different numbers of missing entries. Zero is a real code. |
| **Plan my study** | Set five days and 45 minutes. Open **Adjust dates or reschedule a missed day** and move today’s work forward. | The [planner](src/calendar.ts) shows rest days, practice and work that falls outside the available time. |
| **Sources** | Add a note containing “A table contains 7, 7 and 9. COUNT(marks) returns 3.” Search for `COUNT`, open the reference and choose **Test this example in SQL**. | Inspect the extracted table before running the lab. **Ask your sources** shows matching passages locally on the public site. |

Quick Exam looks for [four topic patterns](src/quickLogic.ts) in selected past papers. It uses labeled sample papers when none are selected. It generates practice questions and makes no prediction about a future exam. Sources accepts pasted text, TXT, Markdown and selectable-text PDFs. Files are limited to 10 MiB, PDFs to 60 pages and extracted text to 300,000 characters. Scanned pages need transcription.

## Run locally

Use **Node.js 24** and npm. In PowerShell, start in the directory where you want the clone. GitHub access to this repository is required to clone it.

```powershell
git clone https://github.com/Aasim-T/Exception-3.0.git
Set-Location Exception-3.0
npm ci
npm run build
node demo.mjs
```

Open [localhost on port 5190](http://127.0.0.1:5190/). Stop with **Ctrl+C**. If the port is busy, use `node demo.mjs 5191`. Serve the app over HTTP so SQLite can load its WebAssembly file. A release archive that already contains `build-client` can start directly with `node demo.mjs`.

For development, run `npm run dev` from the repository root and use the URL printed by Vite. Rebuild and restart the compiled demo after changing code.

## Where data goes

| Version | Storage and network behavior |
|---|---|
| [Public demo](https://exception-3-0.vercel.app/) | Profiles, sources, notes and progress stay in this browser. No sign-in, Gemini requests or cloud sync. |
| [Local demo](demo.mjs) | Browser storage is separate for each host and port. Gemini is off by default. External course links require internet. |
| [Optional Worker](worker/api.mjs) | An authenticated deployment can store the profile and optional syllabus in D1. Learning records remain in the browser. This backend is separate from the public demo. |

Return with the same browser, address and port for scheduled reviews. Device time controls availability. The SQL attendance review starts 48 hours after saving a note, separately from concept reviews. The app records help requested inside the experience and cannot detect outside assistance.

**Notebook → Attempt history and privacy** keeps up to 40 attempts per skill. **Clear confidence choices** removes labels and estimates while preserving answers and review dates. Deleting a profile clears its syllabus and schedule but keeps uploaded documents and learning records. Clearing SQL notes leaves search traces and follow-ups intact. Clearing browser site data removes local work. Downloaded exports remain on disk.

### Optional Gemini tutor

After building, run the [PowerShell launcher](Start-Tutor.ps1) from the repository root.

```powershell
.\Start-Tutor.ps1
```

The launcher prompts privately for `GEMINI_API_KEY` if absent. Open [the tutor on port 5191](http://127.0.0.1:5191/) and add permitted material there. Keep the key server-side. The [server](worker/api.mjs) defaults to `gemini-3.8-flash`. Set `GEMINI_MODEL` to override it. Check provider availability, privacy and billing before use. Provider tests use simulated replies.

- **Ask your sources** lets you review the question, optional previous question and up to five passages before sending them to Google. **Keep evidence local** works without a model. Changing sources or leaving the page clears the conversation. Up to eight turns are visible.
- **Find evidence** can optionally send a question and up to eight reviewed excerpts for ranking. It accepts at most three returned references. Failed requests fall back to local matches.
- The tutor checks passage indexes and exact quotes on both the server and client. A matching quote cannot establish that the explanation follows logically. You can challenge a citation. Grading and scheduling are independent of Gemini.

With a server key, either `--tutor` or `--rank` enables both features in the local launcher. The [local adapter](worker/local-rank.mjs) binds through the loopback server, checks origin and limits combined usage to ten requests per minute.

## Verification

Run these commands in the repository root after `npm ci`. The final independent check requires Python 3.

```powershell
npm test
npm run build
node worker/check-build.mjs
node worker/check-demo.mjs
npm run build:public
python docs/verify_examples.py
```

| Check | Verified on Windows with Node.js 24 |
|---|---|
| Vitest | 184 tests in 27 files, including profile deletion, concurrent source edits, delayed review, scoring and simulated provider replies |
| Build and asset checks | TypeScript and Vite builds passed. The Worker served all nine client files byte for byte. The local demo passed with ranking off and with a simulated provider key. |
| [Python reference checks](docs/verify_examples.py) | Three checks passed, including 15,625 synthetic job logs. |

The [logic audit](docs/Logic-fixes.md) documents earlier regression fixes. The [pilot plan](docs/pilot-guide.md) describes how to compare example construction with worked examples at equal study time. No learner study has been completed.

## Deployment and repository history

`npm run build:public` produces the browser-only site in `dist-public`. [Vercel configuration](vercel.json) selects the public build and sets security headers. The live site uses compiled assets. A Git push alone does not update it.

`npm run build` produces `build-client` and `dist/server/index.js`. For hosted profiles, apply [the migration](drizzle/0001_profiles.sql) to the D1 binding `DB`. The Worker requires a trusted authentication gateway that strips client identity headers and supplies `oai-authenticated-user-id`. Do not expose it directly. Verify account isolation, deletion, sign-out and recovery before enabling it for real users.

The first 27 commits import six saved versions, from the original demo through Calibration Plus. The first 28 commits use a reconstructed timeline for December 18, 26 and 27, 2026. Their messages preserve the original December 27 import times. Intermediate imports may depend on later files from the same snapshot. Use the latest revision for a complete build.

Codex assisted with implementation, debugging, tests and documentation. See the [third-party notices](docs/licenses/) for bundled dependencies.
