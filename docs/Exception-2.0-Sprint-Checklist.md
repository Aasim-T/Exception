# Exception 2.0 — Sprint checklist

ConstructEd 2026 • 17–28 December 2026 • 42 estimated hours • All times in IST

Target submission is 28 December at 6 PM. The [official deadline](https://constructed-2026.devpost.com/rules) is 29 December at 11:15 AM IST. The [project write-up](https://constructed-2026.devpost.com/) is required. Other material is optional.

Check each item only after observing it on the named build. Empty boxes are verification tasks. They do not indicate that a feature is missing. If a checkpoint is already satisfied, record the evidence and move forward.

## Evidence register

| Item | Owner | Version or link | Remaining issue |
|---|---|---|---|
| Preview and code package | | | |
| Engine test output | | | |
| Browser checks | | | |
| Pilot build | | | |
| Aggregate pilot results | | | |
| Release build | | | |
| Captions and video | | | |
| Devpost write-up | | | |
| Submission receipt | | | |

## Daily work

### 17 December • 4 hours

Integrate the sample, parser, database, lab and note views.

- [ ] Record the checkout, preview and version. Verify the setup instructions independently.
- [ ] Try the demo and a pasted passage with different values. Verify the original text remains inspectable.
- [ ] Compare the prototype against the six SQL fixtures. Record any gaps for the next day.

**Finish line** — A clean checkout launches. Record the build ID and any gaps in the first full run.

Evidence or blocker —

### 18 December • 4 hours

Check the SQL verifier and input rules. Test edge cases and unsupported passages.

- [ ] Run the SQL and parser tests. Verify that arbitrary text never becomes executable SQL.
- [ ] Check the 341 ordered tables with 0–4 values drawn from NULL, 7, 8 and 9. Save the test output.
- [ ] Reject unsupported grouped or filtered queries. Keep the learner’s passage when errors occur.

**Finish line** — Save test output against the reference examples and the 341 generated tables.

Evidence or blocker —

### 19 December • 4 hours

Try the lesson on desktop and mobile. Check predictions and changing rows.

- [ ] Make a prediction before running. Confirm the duplicate-only example appears in the feedback.
- [ ] Edit the same row again. Confirm the previous prediction cannot silently attach to the new result.
- [ ] Complete the task on a narrow screen and by keyboard. Check focus after running and editing.

**Finish line** — Each test uses its own snapshot. A learner can correct an edit and try again.

Evidence or blocker —

### 20 December • 4 hours

Review the source audit, two independent challenges and corrected rule.

- [ ] Verify that the original claim is preserved when the learner revises it.
- [ ] Test the mixed case. Confirm that it cannot earn credit for either isolated example.
- [ ] Compare binary and linear search for 9 and 3 on [1, 9, 3, 5]. Keep this separate from the SQL pilot.

**Finish line** — Mixed violations fail isolation. A correct initial claim still gets a useful exercise.

Evidence or blocker —

### 21 December • 4 hours

Test export and local review. Prepare the control lesson and invite volunteers.

- [ ] Export learner evidence and compare it with the source, predictions, actual results and corrected statement.
- [ ] Reload the app. Test review before and after the due time on a separate profile. Test blocked storage.
- [ ] Prepare fictional examples and seek willing volunteers under the applicable participation process.

**Finish line** — A saved note reopens. A fresh task hides answers. Record the pilot version.

Evidence or blocker —

### 22 December • 3 hours

Watch one practice session. Fix blockers, then freeze the lesson.

- [ ] Use a clean browser profile for a practice session. Record friction without using the practice score in the comparison.
- [ ] Finalize the pilot version, print or separate the participant sheets and prepare a private log.
- [ ] Set an agreed deletion date and schedule the two sessions. Keep participant details outside the repository.

**Finish line** — The observer records where help was needed. Practice data stays out of the pilot.

Evidence or blocker —

### 23 December • 4 hours

Run the baseline, study period and immediate test for both groups.

- [ ] Confirm voluntary participation. Administer the baseline, then draw balanced random group slips.
- [ ] A reads worked examples. B uses only the SQL lab. Stop after eight minutes.
- [ ] Close materials before administering Form 1 for four minutes. Record help, absences and first responses.

**Finish line** — Keep first attempts, assistance, anonymous IDs and actual group sizes.

Evidence or blocker —

### 24 December • 3 hours

Audit accessibility and delivery. Keep the participant version unchanged.

- [ ] Check keyboard use, screen reader output, mobile readability, focus, touch controls and contrast.
- [ ] Verify behavior when the database asset fails to load. Restore the connection and rerun the exercise.
- [ ] Keep the pilot version unchanged. Defer PDF and AI work if any core issue remains.

**Finish line** — Document gaps and fixes. Only explore extensions on a separate branch.

Evidence or blocker —

### 25 December • 2 hours

Run the delayed task before showing a recap. Aim for the same local time.

- [ ] Give Form 2 before the recap. Record elapsed hours and intervening practice.
- [ ] Debrief participants and offer the lesson and answer key to both groups.
- [ ] Review coded responses and remove any withdrawn work before aggregation.

**Finish line** — Record each actual delay and missing response. Never simulate pilot returns.

Evidence or blocker —

### 26 December • 4 hours

Score the pilot, resolve release blockers and rerun the production checks.

- [ ] Score each form out of four before revealing group assignments. Report unaided results and missing visits.
- [ ] Run the acceptance checks below against the final build. Save a working backup and version identifier.
- [ ] Record access restrictions. Share the prototype outside the team only with authorization.

**Finish line** — Save the final build ID and test report. Preserve a known working copy.

Evidence or blocker —

### 27 December • 4 hours

Prepare the Devpost text, setup guide, backup files and captioned walkthrough.

- [ ] Prepare the write-up and state actual AI usage, implementation limits and any missing results.
- [ ] Record the 90-second demo and add captions. Check that the release package contains no secrets or participant data.
- [ ] Ask a fresh reviewer to reproduce the sample. Correct setup instructions and check external links.

**Finish line** — A fresh reviewer can reproduce the core demo. All claims have supporting evidence.

Evidence or blocker —

### 28 December • 2 hours

Check sharing permissions. Submit the write-up by 6 PM IST.

- [ ] Check the Devpost requirements, team details and any optional link permissions.
- [ ] Submit the required write-up by 6 PM IST and retain confirmation.
- [ ] Reopen the entry, confirm its contents and keep the final package intact.

**Finish line** — Reopen the entry. Record its URL and confirmation. Keep the backup intact.

Evidence or blocker —

## SQL reference cases

The result order is total rows, recorded marks and distinct recorded marks.

| Values | Rows | Recorded | Distinct | Interpretation |
|---|---|---|---|---|
| 82, 76, 91 | 3 | 3 | 3 | All interpretations agree. |
| 82, 82, 91 | 3 | 3 | 2 | Only uniqueness fails. |
| 82, NULL, 91 | 3 | 2 | 2 | Only completeness fails. |
| 82, 82, NULL | 3 | 2 | 1 | Both fail. Neither isolated task passes. |
| 0, 7 | 2 | 2 | 2 | Zero is a valid mark. |
| Empty table | 0 | 0 | 0 | No counterexample here. |

## Final acceptance checks

- [ ] **Input** — Reject an ambiguous passage and invalid numbers. An empty field must never become 0 or NULL by accident.
- [ ] **Attempt** — Capture the prediction before revealing the counts. Changing a row must preserve the previous outcome or discard the old result explicitly.
- [ ] **Isolation** — Require one duplicate-only table and one NULL-only table. Never award both conditions for the same mixed example.
- [ ] **Recovery** — Reload, export and clear work. With storage blocked, explain what will be lost. With SQLite unavailable, show a clear recovery action.
- [ ] **Transfer** — Verify the fresh and delayed tasks without leaking earlier answers. Simulate the due date only on a test profile.
- [ ] **Access** — Complete the flow by keyboard and at a width of 360 px. Check labels, focus, contrast and announced results. Test any public link while signed out.

## Pilot summary

Use a private copy of the blank CSV for coded scores. Keep participant materials and the answer key separate. Use aggregate numbers in the table below. Never commit completed logs.

| Group | Started | Baseline /2 | Form 1 unaided 4/4 over unaided completions | Form 2 unaided 4/4 over unaided completions | Assisted | Missing |
|---|---|---|---|---|---|---|
| A • Worked examples | | | | | | |
| B • SQL lab | | | | | | |

Mark unavailable comparisons explicitly. Record actual delays, extra practice and observed limitations. Report only usability findings if a comparison is infeasible.

## Demo plan

| Time | Show | Say |
|---|---|---|
| 0–12 s | Show 82, 76, 91 and the three matching counts. | “Which rule did this example actually test?” |
| 12–28 s | Repeat one mark. Predict, then run. | “A repeated value separates rows from distinct marks.” |
| 28–45 s | Keep the recorded marks distinct. Make one row NULL and predict again. | “Removing duplicates alone still leaves this case.” |
| 45–62 s | Compare both examples and save the corrected rule. | “Each edit shows why a different condition matters.” |
| 62–78 s | Open a fresh practice task and hide the previous answer. | “Can the student use the rule on an unfamiliar table?” |
| 78–90 s | Show review timing and actual evidence, or the proposed pilot. | “Here is what we checked and what we still need to learn.” |

## Write-up review

- [ ] Explain the problem and audience using the three identical counts.
- [ ] Credit [Invariant](https://github.com/lucid-nightmares/invariant) and [Counterexample Cards](https://devpost.com/software/counterexample-cards). Describe how this lesson differs.
- [ ] Describe the build process, supported inputs, challenges, AI assistance and what remains planned.
- [ ] Separate automated tests from observed learner results. Include actual group sizes or mark the pilot as planned.
- [ ] Remove any unapproved links and replace any inaccessible demo with an authorized alternative. Submit the write-up even if optional materials fall through.

## After the event

- [ ] Apply the agreed deletion schedule to participant data.
- [ ] Revise prompts where people struggled, rerun the relevant tests and reassess before expanding to PDF ingestion or AI assistance.
