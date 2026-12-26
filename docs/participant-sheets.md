# Exception 3.0 participant sheets

Facilitators should distribute **one section at a time**. Give each participant only their assigned study sheet. Keep both assessment forms separate from the lesson and from each other.

---

## Baseline · 2 minutes

Use your anonymous code only. Work independently without running SQL.

A shelf has three books. Their category codes are **8, 8, 5**.

| Expression | Your prediction |
| --- | --- |
| `COUNT(*)` | |
| `COUNT(DISTINCT category)` | |

Hand in the sheet before beginning the lesson.

---

## Study sheet A · 8 minutes

A marks table has one row per student. Each mark is an integer or NULL. NULL represents a missing value. A mark of 0 is a recorded value.

- `COUNT(*)` counts every row.
- `COUNT(marks)` counts recorded marks, including repeats.
- `COUNT(DISTINCT marks)` counts each different recorded mark once.

Read the following examples. Cover the output columns and predict the counts, then reveal each row.

| Marks | All rows | Recorded marks | Different recorded marks |
| --- | ---: | ---: | ---: |
| 82, 76, 91 | 3 | 3 | 3 |
| 82, 82, 91 | 3 | 3 | 2 |
| 82, NULL, 91 | 3 | 2 | 2 |
| 82, 82, NULL | 3 | 2 | 1 |

In the first row all interpretations fit the answer 3. In the second, the repeated mark counts only once in the last column. In the third, the missing mark still occupies a row but adds no recorded value. The final row changes both things at once.

**When do the first and last counts agree?** Every student must have a recorded mark and all marks must differ. A repeated mark or a missing mark makes the distinct count smaller.

Review the worked tables and explain the last two columns in your own words. Stay on this sheet until the study period ends.

---

## Study sheet B · 8 minutes

Open the sample SQL lesson in Exception. Each row represents a student's integer mark. NULL means missing, and 0 is a recorded value.

- `COUNT(*)` counts every row.
- `COUNT(marks)` counts recorded marks, including repeats.
- `COUNT(DISTINCT marks)` counts each different recorded mark once.

Start with **82, 76, 91**. Explain why three different queries can return the same number. Try editing the marks. Predict the outputs before running each experiment.

Create two examples that each change one condition. Use one with a repeated mark and no missing marks. Use another with a missing mark and no repeated recorded marks. Compare what happened.

Write a short rule for when the first and last counts agree. Explain why each example matters. Stop before the next practice task. Close the lesson when asked.

---

## Form 1 · 4 minutes

Write your code only. Work independently without notes, hints or SQL tools.

A delivery depot records one row per parcel. Each row has an integer locker code or NULL. The depot compares `COUNT(*)` with `COUNT(DISTINCT locker)` over the entire table.

**When are these counts guaranteed to be equal?** Write the full rule in your own words.

Give two small tables where the counts differ for separate reasons. Each table must show just one reason. Predict both results for each table.

| Example | Locker values | COUNT(*) | COUNT(DISTINCT locker) | Why they differ |
| --- | --- | --- | --- | --- |
| A | | | | |
| B | | | | |

---

## Form 2 · 4 minutes

Write your code only. Work independently without notes, hints or SQL tools.

A car park records one row per visit. The badge column contains an integer badge code or NULL. A manager compares the number of visits with the number of different recorded badge codes across all visits.

**Under what conditions must these numbers match?** Explain your rule in words.

Make two small visit lists where the numbers differ. Show one independent reason in each list and predict both numbers.

| Example | Badge values | Visits | Different recorded badge codes | Why they differ |
| --- | --- | --- | --- | --- |
| A | | | | |
| B | | | | |
