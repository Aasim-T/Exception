# Exception 3.0 · Local demo

With Node.js 24, run `node demo.mjs` here and open http://127.0.0.1:5190/ in a browser. This serves the included build locally. No package installation, login or API key is needed for this demo. Use Ctrl+C to stop. If the port is occupied, use `node demo.mjs 5191` and open the printed URL. Stay on the same port to see your saved local data.

Read [the current project review](docs/Project-review.md) for the 90-test result, the new optional investigation and release limits. The earlier [judge review](docs/Judge-review.md) and verification notes describe previous builds.

A ConstructEd 2026 learning lab. A student tests which assumptions are needed to make a rule hold, then records a better explanation.

## Run it

Use Node.js 22.12+ (tested with 24) and npm. In the project folder run the following commands.

```sh
npm ci
npm test
npm run build
node worker/check-build.mjs
npm run dev
```

Open the address Vite prints. To check a production build, run `npm run build` then `npx vite preview`. The local preview uses a browser-only profile. The build produces a static client in build-client and a self-contained Worker in dist/server/index.js. Opening the HTML by double-clicking can prevent the WebAssembly module from loading. No API keys or cloud database are needed.

## Walkthrough

Open **The Missing Codes** below the labs on Study or below either study mode. Choose a response, check the initial log, set Job 5 to 0 and run the check again. Both logs have four distinct codes, yet they disagree about the number missing. Select COUNT(code), solve the parcel question and download the local practice record. This activity keeps its in-progress inputs in memory. The last parcel result counts toward SQL practice. Its optional confidence response is confined to this exercise and its export.

1. In SQL lab, predict 3, 3, 3 for the initial table and run the queries. Choose your interpretation, then start the challenges.
2. Edit the second mark to 82. Predict 3, 3, 2. A repeated mark counts twice as rows but once as a distinct mark.
3. Start the next challenge and toggle NULL on the second row. Predict 3, 2, 2. The missing mark still occupies a row.
4. Explain the two cases. Save the note and try the inventory exercise. Return to My notebook after 48 hours in the same browser for an attendance review.
5. In Binary search, choose 9, predict Found and complete the trace. Then choose 3 and predict Missed. Compare with linear search and explain why ordering matters.

Use Change source to paste a narrow example such as “A table contains 7, 7 and 9. COUNT(marks) returns 3.” The reader accepts up to 100 integer or NULL entries with one supported COUNT expression and maps the column to marks. Confirm the parsed values. Text extraction is deliberately limited. The app does not execute the pasted passage. It uses fixed queries, even if the passage reports an incorrect answer.

## What is verified

- src/engine.ts uses SQLite via sql.js for three unfiltered counts. The two challenges check the structure of the student's examples. Incorrect predictions get feedback. A valid isolated example can progress even when its prediction was wrong.
- src/model.ts defines evidence and the due-time check. src/main.tsx runs the SQL lesson, self-review, application task and notebook. Text explanations are saved for human review.
- src/searchLogic.ts and src/SearchLab.tsx implement separate binary and linear traces. This activity is independent of SQL notebook scoring.
- tests contains Vitest checks including generated data, parsing, two-condition isolation, binary search and review time. Passing them cannot demonstrate educational benefit.

## Storage and pilot

Use fictional data. Notes and source excerpts use localStorage on this browser. On the hosted site, the optional profile is saved in D1 after ChatGPT sign-in. Papers, SQL notes, streak history and daily plan adjustments stay on this device. Change the profile to sync new default times. Delete profile removes only the profile. Clear site data on a shared device after exporting any work you need. Unfinished lab edits disappear on reload. Export saved evidence as plain text. Disable device saving in My notebook for session-only practice. Enabling it again stores current notes. Clear notebook removes saved work on this device.

The pilot facilitator can use docs/pilot-guide.md, docs/participant-sheets.md and a private copy of docs/pilot-log.csv. Do not commit participant results or send materials to volunteers without authorization. The draft in docs/devpost.md contains a separate recording guide. No learner study has been completed.

## Scope

Quick Exam matches four topic patterns in selected papers and uses generated variations. With no selected paper, it labels its sample set as fictional. Effective Learner adapts a rolling schedule using the latest lab or quiz result by topic. It offers two curated CS50 resources with follow-up recall. It has no general-purpose AI tutor, automatic syllabus coverage or exam forecasts.

Sources accepts text PDFs up to 60 pages, TXT, Markdown and pasted text. Each file is limited to 10 MB and 300,000 extracted characters. Check the text before adding it. Scans require manual transcription. Local keyword search highlights exact extracted text. A PDF page can differ from the printed page number. Storage depends on the browser quota.

## Hosted runtime

The Worker requires a trusted authentication gateway that removes spoofed identity headers and supplies the authenticated user ID in oai-authenticated-user-id. Do not expose the Worker directly without that gateway. Bind D1 as DB and apply drizzle/0001_profiles.sql before serving. The optional server secret GEMINI_API_KEY enables per-query passage ranking. GEMINI_MODEL overrides the model. Never place credentials in browser configuration. The request sends a question and up to eight candidate excerpts to the provider. Invalid responses fall back to keyword matching. Neither a model nor a key is needed for grading. No direct Google Notebook account connection is present.

See docs/alignment.md and docs/verification.md for the scope and test record. The 2.0 sprint checklist is historical. AI coding assistance and subagents contributed to implementation and documentation.
