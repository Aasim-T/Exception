# Exception 3.0 · Logic corrections

The updated build retains the existing storage keys. Reload any open tabs before testing so they all run the same version. A tab running the previous code can still overwrite data. Previously lost attempts cannot be recovered from the browser if no copy remains.

| Audit item | Corrected behavior | Regression coverage |
| --- | --- | --- |
| 1. Conflicting saves | Each edit applies to the latest stored data. Web Locks serialize changes per key, and storage events refresh other tabs. Clearing confidence or deleting a follow-up survives an unrelated write from a stale tab. | tests/device-state.test.tsx |
| 2. SQL constants | The source preview rejects COUNT(NULL) and COUNT(DISTINCT NULL). Real column names and missing values still work. | tests/null-constant.test.ts |
| 3. Snoozed assessment | Opening relevant evidence after a deadline returns a skill to practice even during a snooze. An independent success starts a new 48-hour period. | tests/followups.test.ts |
| 4. SQL consultation | Opening or exporting a due note records evidence access for that note. It survives navigation, a reload of saved notes and submission of the review. Other notes stay independent. | audit-ui.test.tsx, tests/device-state.test.tsx |
| 5. Binary search hints | The tab remembers the array and target that received help. Returning to the same problem after switching, resetting or reloading still counts as supported practice. | audit-ui.test.tsx |
| 8. Confident misses | Quick Exam hides the answer, solution and choice highlight until the student makes two rules disagree or chooses Reveal answer. A reveal leaves the original grade unchanged. | tests/quick-session.test.tsx |
| 6. Daily practice | Scored predictions, including mistakes, count toward the local practice day. Submitting more answers that day adds no extra days. Viewing a page or hint alone earns no credit. | audit-ui.test.tsx, tests/study.test.ts |
| 7. Passage boundaries | Excerpts end at whole-token boundaries and preserve the original page and offset. A word crossing position 620 stays searchable. | tests/study.test.ts |

## Verify locally

Run the commands from the extracted project folder in PowerShell with Node 24 installed. The independent reference check uses Python 3.

~~~powershell
npm ci
npm test -- --maxWorkers=3
npm run build
node worker/check-build.mjs
node worker/check-demo.mjs
python docs/verify_examples.py
~~~

For a manual check, use two tabs in one browser profile. Submit a wrong Quick Exam answer with Confident in one tab. In the other, try a binary search prediction after opening a hint and switching away from the target and back. Check that both ideas remain in Notebook after a reload. Clear confidence and submit another answer from the other tab. The prior choice should stay cleared.

## Boundaries

- The two-tab browser test used Chromium on loopback. Browsers lacking Web Locks still read the latest state before every write, but cannot guarantee isolation for overlapping writes. Use one tab there.
- Search hint flags use tab-scoped session storage. When that storage is blocked, the active lab remembers hints until reload. A new browsing session starts fresh.
- Existing saved SQL notes retain consultation metadata. With saving off, newly created notes stay in the current tab until the learner opts in. Clearing SQL notes leaves follow-ups and search traces separate.
- Reviews use the device clock. The automated delayed-review checks simulate the deadline. External help is outside the app's observation. No hosted deployment or live model call was part of this release.
