# Confidence calibration

The notebook answers two questions. How often were your predictions correct at each confidence level? When you also chose a percentage, how close were your estimates to your results?

## Reading the results

For a fictional example, suppose you select Confident five times, each time with an 80% estimate. Three answers are correct. The observed accuracy is 60%, so the average estimate was 20 percentage points higher. This is a cue to test your rule on another example. It cannot establish why you missed a question.

- **Accuracy by confidence** groups rated answers without recorded help. Each row shows the number correct, the total and their ratio. No data is distinct from 0% accuracy.
- **Recent changes** appears after ten qualifying responses at the same level. It compares the five most recent with the five before them. If a skill is missed at least twice in the last five confident answers, a prompt suggests practising that skill. No new review, score or grade is created from this prompt.
- **Estimates and results** compares the average of explicit percentages with accuracy on exactly those answers. Directional feedback starts at five estimates. The percentage-point difference is calculated before rounding. Check the four ranges separately because opposing errors can cancel. A confidence label alone is never converted into a percentage.
- **With recorded help** is a separate count. Skipped and blank confidence choices are excluded entirely. The app cannot detect outside assistance. Early comparisons are descriptive and may reflect different question difficulties or repeated practice.

## Multi-part questions

One SQL submission has one identifier across its three count predictions and, for a notebook assessment, one rule choice. All skills counts the submission once and requires every graded part to be correct. The written explanation remains self-reviewed. If the student used help on any part, the entire submission is treated as assisted for calibration.

An individual skill shows the outcome of that part against the shared confidence label. It excludes the whole-answer percentage from its numerical comparison. This keeps an estimate about the full question separate from an estimate about one part. Older SQL records without a shared identifier and submissions missing a part after deletion or history rollover are omitted. Their remaining history stays accessible. Existing single-answer ratings are usable immediately.

## Privacy and testing

The view is calculated locally from the existing account-scoped attempt history, capped at 40 attempts per skill. The app sends no calibration data to Gemini. Clearing confidence removes labels and percentages, preserving answers, timestamps, practice days and follow-ups. Copies of previously downloaded files remain outside the app.

The five-answer threshold and repeated-miss prompt are product choices for this release. No validated mastery score is implied. The tests in `tests/calibration.test.ts` verify grouping, numeric boundaries, missing data, assistance and privacy. The mounted workflow test in `learning-ui.test.tsx` checks the optional percentage through a simulated 48-hour review and clearing confidence.
