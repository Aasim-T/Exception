# Exception 3.0 pilot guide

**Question.** With equal study time, can students who build their own SQL examples identify both conditions for equality on a new task more often than students who read worked examples?

This is a plan for a small exploratory comparison. No participants or outcomes are implied. The software can check SQL outputs. Only a separate assessment can tell us what a learner can do independently.

## Prepare

- Aim for 8–12 volunteers who are new to SQL. Use the same lesson version, device setup, time limits and accessibility accommodations across groups. Follow the school's participation and permission process.
- Save the build ID in a separate session note. Test the SQL sample, keyboard controls, reset and export using fictional data. Prepare a clean browser session for each volunteer.
- Copy the sections of [the participant sheets](participant-sheets.md) into separate handouts. Keep future forms, the answer key and other learners' responses out of sight. Use fresh tasks if anyone has seen these forms in the repository.
- Keep a **private copy** of [the blank log](pilot-log.csv) outside the repository. Give each participant a random code to keep for the return visit. Do not put names, email addresses, student IDs, IP addresses, full timestamps or raw explanations in the log.
- Prepare a shuffled set of equally many A and B slips for an even group. Draw after baseline. With an odd number, choose the extra group by coin flip. Never allocate by apparent ability.

## Run the session

Read this aloud before handing out any work.

> We are testing a lesson, and participation is optional. This has no effect on grades. You may skip a question or stop at any time. We will record a random code, the activity you tried, scores, time spent and whether help was needed. We will report group totals only. Please use the fictional data provided. Keep your code if you want to return or have your record removed before we combine the results. Would you like to take part?

Proceed only with willing participants. Give everyone the same neutral instruction to ask for help with navigation if needed.

| Stage | Time | Action |
| --- | --- | --- |
| Baseline | 2 min | Give the baseline only. Provide no feedback. Draw a group slip. |
| Study | 8 min | A reads the worked lesson. B uses the sample SQL lab and creates two examples. Stop before the app's additional practice. Allow early finishers to revisit their assigned lesson only. |
| Immediate | 4 min | Close the lesson. Give Form 1 to both groups without notes, tools or hints. Take the first response. |
| Return | 4 min | Around 48 hours later, give Form 2 before opening any review. Record elapsed hours and any intervening practice. |
| Debrief | 1 min | Ask what was confusing. After the return task, offer both groups the lesson, worked examples and answer key. |

Use the same timing adjustment for a participant's two assessments where needed. During study record any hints or coaching. During assessment provide access support only. If conceptual help is given, mark the form as assisted. Do not run the built-in review between assessments. If someone already used it, record extra practice.

## Score independently

Score coded responses before viewing group assignments. If a second scorer is available, compare independent marks and resolve differences against the rubric. Score each form separately. Baseline is a separate 0–2 check, never part of the transfer score.

**Baseline key.** The answers are 3 rows and 2 distinct values, one point each. Do not reveal these answers before the study period.

| Point | Award once per form when the response does this |
| --- | --- |
| U | States that no recorded integer may occur twice. “All recorded values are different” is sufficient. |
| M | States that every row must carry a recorded value. Accept “no NULLs” or equivalent. |
| D | Supplies a table with a repeated integer and no NULL, and predicts both counts correctly. |
| N | Supplies a table with at least one NULL, no repeated recorded integer, and predicts both counts correctly. |

The score is U + M + D + N, up to 4. Accept the two tables in either order. Ignore spelling, order of rows and SQL syntax if the meaning is clear. Do not infer U or M from a table alone. Do not infer D or N from a verbal rule without the table and predictions.

**Scorer calibration.** For either form, [12, 12, 16] gives 3 and 2 for D. [12, NULL, 16] gives 3 and 2 for N. [12, 12, NULL] gives 3 and 1, but mixes both conditions and earns neither example point. [0, 1] gives 2 and 2. Zero is a recorded value. Accept any valid alternative, including a single NULL for N.

## Record and report

Use one log row per code per assessment. Repeat the group and baseline for both rows.

- Use A or B for group, immediate or delayed for round, and complete, assisted, skipped or absent for status. Record 0 or 1 for each rubric point on scored forms. Use the sum for total. Leave unavailable scores blank. Remove withdrawn records entirely.
- Use yes or no for the three flag fields. Study help includes hints during the lesson. Access support alone does not count as conceptual help. Leave elapsed hours blank for the immediate round.
- **Primary comparison.** For each group, report the count scoring 4/4 unaided on Form 1 over the number who completed Form 1 unaided. Also show how many started, received help, skipped or left. A zero denominator means unavailable.
- **Secondary comparison.** Repeat for Form 2. Give actual return intervals, missing follow-ups, exposure to extra practice, baseline scores and per-point misses. Never turn absences into zero scores.
- Report the two groups side by side as counts. Small samples, prior knowledge, different task difficulty, attrition and extra practice can all change the result. This compares two lesson packages, so it cannot isolate a single feature's effect.

If learners miss D or N despite stating both conditions, improve the isolation prompt. If the app group fares no better, report that result and investigate before claiming improvement. If only a few volunteers attend, report usability observations and leave the comparison pending.

Agree on a deletion date before recruiting. After scoring and any requested withdrawals, discard raw sheets, clear local sessions and remove the private log on that date. Keep only aggregate results. Do not commit completed logs or publish student work.
