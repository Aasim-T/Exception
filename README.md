# Exception 3.0 · Confidence calibration build

This release addresses the eight [logic audit findings](docs/Logic-fixes.md). Close or reload older tabs before using it. The local demo uses the existing storage keys, so using the same browser at the same address and port keeps your saved work.

Exception helps a learner test a rule on examples that separate competing explanations. Quick Exam and Effective Learner share the SQL and binary search labs. **Revisit this idea** carries missed predictions, requests for help and bookmarks across sessions.

## Public demo

[Open Exception 3.0](https://exception-3-0.vercel.app/) in a modern browser. Choose **Start revision** to try a prediction, then check **Notebook**. No account or API key is required.

Each browser keeps its own profile, sources and progress for this site. The public URL and localhost have separate storage. Use fictional examples on shared devices. **Ask your sources** finds local evidence in the public demo. The optional Gemini integration is available separately through the local launcher.

### Rebuild the public version

With Node.js 24, run `npm ci` and `npm run build:public`. The public build writes only client files to `dist-public`. The repository's `vercel.json` selects this build and applies the browser security headers. The current Vercel deployment was published from the compiled assets. Future releases require a new deployment. Keep the authenticated Worker and its credentials separate.

## Start on Windows

Install Node.js 24 and open PowerShell in the cloned repository. Build the client once after cloning and repeat the build after source changes.

```powershell
npm ci
npm run build
```

Run `npm test` to check the project. If you extracted a release archive that already includes `build-client`, you can skip the build. To start the app, run

```powershell
node demo.mjs
```

Open [the local demo](http://127.0.0.1:5190/). The compiled app uses this browser for storage. Once built, it works without a login, a database or a model key. External video links need internet. Press Ctrl+C to stop. If the port is busy, run `node demo.mjs 5191` and use the printed address. Stay on the same host and port to see the same saved work. Opening index.html directly can prevent SQLite from loading.

## Confidence calibration

Choose **Guessing**, **Unsure** or **Confident** before submitting an answer. You can optionally estimate the chance your whole answer is correct from 0% to 100% in five-point increments. **Skip** and an empty choice are always available. Changing the label clears its estimate.

Open **Notebook → Confidence calibration**. Use **View results for** to switch between all six skills and an individual skill. Compare **All saved** with **Latest 10**. Expand **See estimates by range** to spot high and low estimates that cancel out in the average. For repeated confident misses, you can open an existing practice task or a due review directly. Viewing these results never changes a grade or review schedule. Clear both labels and percentages in **Notebook → Attempt history and privacy → Clear confidence choices**.

See [how the comparison works](docs/Calibration.md) and the [ConstructEd project write-up](docs/ConstructEd-Writeup.md).

## Try the new features

- In **Start revision**, select **Confident** before deliberately missing the DISTINCT question. Make two rules disagree, then open **Revisit this idea**. Choose **Show a hint** and compare the result with a fresh attempt without help. The [five-minute walkthrough](docs/Project-review.md) includes example answers, expected states and test results.
- Pick **Guessing**, **Unsure**, **Confident**, **Skip** or leave it blank. Confidence never changes the grade. Review the last 40 attempts per skill in **Notebook → Attempt history and privacy**. You can clear confidence separately from answers and dates.
- In **Plan my study**, open **Adjust dates or reschedule a missed day**. Set an exam date, change one day's minutes or move its activity forward. Adjust the plan length if any work falls outside it.
- In **Binary search**, use [1, 9, 3, 5]. Compare a hit for 9 with a miss for 3. Complete the explanation and save both traces in Notebook.
- In **Sources**, add fictional text such as “A table contains 7, 7 and 9. COUNT(marks) returns 3.” Search for COUNT, open the reference and choose **Test this example in SQL**. Confirm the parsed table first. The lab only executes fixed queries.
- In **SQL lab**, predict 3, 3, 3 on the initial table. Change the second mark to 82 for a duplicate and predict 3, 3, 2. In the missing-value challenge use one NULL with all other values unique and predict 3, 2, 2. Explain the difference, save the note and try the inventory task.
- In **The Missing Codes**, compare two logs with four distinct codes and different missing totals. Try setting Job 5 to zero. COUNT(code) counts recorded codes, including zero and repeats.

## Storage and scope

A follow-up becomes due 48 hours after a fresh independent success. The SQL attendance review becomes due 48 hours after saving the note. The learner returns in the same browser. Device time determines availability. The app cannot verify outside help.

Profile, sources, practice, scheduling, confidence, follow-ups and saved evidence stay on the local browser in demo mode. On a configured hosted deployment only the profile, including its optional syllabus, follows the authenticated account. SQL note saving has its own switch. Clearing SQL notes leaves separate search traces and follow-ups intact. Delete each record using its controls or clear site data to remove all local work. Previously downloaded exports remain on disk. Use fictional inputs on shared devices.

Sources supports selectable text in PDFs up to 60 pages, TXT, Markdown and pasted material. File limits are 10 MiB and 300,000 extracted characters. Scans require manual transcription. Quick Exam recognizes four patterns in selected papers and labels its fallback examples. It does not predict exams. Hints are authored and grading is deterministic. The conversational tutor works with selected sources. Cloud notebook sync is outside this release.

## Development and verification

In PowerShell with Node 24 and npm, run the following commands from this folder. Installation needs access to the npm registry. The independent reference script uses Python 3.

```powershell
npm ci
npm test
npm run build
node worker/check-build.mjs
node worker/check-demo.mjs
python docs/verify_examples.py
npm run dev
```

Vite prints the development URL. The build checks TypeScript and generates build-client plus dist/server/index.js. The ZIP includes the compiled client. Rebuild to generate the Worker, then restart the launcher after changing code.

## Ask your sources

Open Sources, add a permitted passage and expand Ask your sources. Try “What does COUNT ignore?” with “COUNT ignores NULL values.” Preview the exact text first. Without a key, Keep evidence local displays the original matches.

For Gemini, run the following from PowerShell in this folder. The launcher prompts privately for the key if GEMINI_API_KEY is missing. It uses port 5191 to coexist with the local demo. This port has separate browser storage, so add your sources there.

~~~powershell
.\Start-Tutor.ps1
~~~

Open http://127.0.0.1:5191/. Review the question, optional previous question and up to five excerpts. Exclude private passages before sending. No profile, filenames or full chat history are included. Each follow-up can reuse the last question and its approved excerpts. Clear the conversation to start fresh. Only eight turns remain visible. Navigating away or changing the selected sources clears the conversation.

The server and browser require a valid passage index and an exact quote for each teaching point. Expand a citation to inspect it. Quote matching cannot prove that the explanation follows logically. Challenge a citation to exclude the passage before retrying. The tutor never modifies grading or review status. Empty or rejected responses show the available evidence. Only simulated provider replies were tested. Check model availability, billing and privacy before live use.

## Optional ranking and hosting

Both Gemini features are disabled by default. Either --rank or --tutor enables both when a server key is present. For a private test with fictional excerpts only, configure GEMINI_API_KEY in the server process environment and run `node demo.mjs --rank`. GEMINI_MODEL can override the default model. The launcher binds to 127.0.0.1, checks origin and caps combined Gemini usage at ten requests per minute. Keep the key out of source files and browser configuration. Provider use may incur charges.

In Sources, opt in for one search, inspect the candidate excerpts and remove any private material. The send button shares the question and up to eight selected excerpts with Google. A valid reply selects at most three existing passages. Invalid results or outages return local matches. Provider tests used simulated replies. Keep hosted ranking disabled until a live test and data review have passed.

For hosted profiles, apply drizzle/0001_profiles.sql to the D1 binding DB. The Worker expects a trusted authentication gateway that strips client identity headers and supplies oai-authenticated-user-id. Do not expose that Worker directly. Verify two separate accounts, deletion, sign-out and recovery before release.

See the [release notes and walkthrough](docs/Project-review.md), [pilot guide](docs/pilot-guide.md) and [draft project write-up](docs/devpost.md). Earlier review documents describe older builds. No learner study has been completed.

## Repository history

The first 27 commits import six saved project versions in order, from the original demo through Study, Fixed, Tutor, Calibration and Calibration Plus. Each commit identifies its source snapshot. Git author and committer dates form a reconstructed timeline across December 18, 26 and 27, 2026 (IST). The dates use the original archive, working files and build snapshots as reference points. Times within work sessions are approximate and preserve feature order. Each commit message records its actual import time on December 27. Changes within a snapshot are grouped by feature, so intermediate commits may depend on later files in the same snapshot. Use the latest commit for a complete build.
