export type Topic = "sql" | "search";
type Block = { title: string; detail: string; minutes: number; rest: boolean };
export type StudyDay = {
  topic: Topic;
  title: string;
  task: string;
  blocks: Block[];
  minutes: number;
};

export const subjects = { sql: "SQL counts", search: "Binary search" };
export const limits = { days: [1, 30], minutes: [5, 180] } as const;

export function inRange(v: number, [min, max]: readonly [number, number]) {
  return Number.isFinite(v) ? Math.max(min, Math.min(max, Math.round(v))) : min;
}

const topics: Topic[] = ["sql", "search"];
const other = (topic: Topic) => (topic === "sql" ? "search" : "sql");

function topicOn(day: number, weak: string[], done: string[]) {
  const needs = topics.filter((t) => weak.includes(t) && !done.includes(t));
  const first = needs[0] ?? topics.find((t) => !done.includes(t)) ?? "sql";
  // New topics alternate. A single unresolved topic gets a second look two days later.
  if (needs.length === 1 && !done.includes(other(first))) {
    return day % 3 === 1 ? other(first) : first;
  }
  return day % 2 ? other(first) : first;
}

function exercise(topic: Topic, turn: number): [string, string] {
  const a = 12 + turn * 2,
    b = a + 1,
    c = b + 1;
  const set: [string, string][] =
    topic === "sql"
      ? [
          [
            "Find the repeat",
            `Predict all three counts for [${a}, ${a}, ${b}]. Which count changes if you replace the second ${a} with ${c}?`,
          ],
          [
            "Try a missing value",
            `Compare [${a}, NULL, ${b}] with [${a}, 0, ${b}]. Explain why zero and NULL behave differently.`,
          ],
          [
            "Separate two causes",
            `Start with [${a}, NULL, ${a}]. Change one entry to leave just a duplicate, then try leaving just a missing mark.`,
          ],
          [
            "Design a disagreement",
            `Start with [${a}, ${b}, ${c}]. Make all three counts different using the same three rows.`,
          ],
          [
            "Count from memory",
            `Write down the outputs for [NULL, ${a}, NULL]. Check which query counts every row.`,
          ],
          [
            "Defend a rule",
            `Edit [${a}, ${b}, ${c}] so that two counts agree but the third differs. Explain the change.`,
          ],
        ]
      : [
          [
            "Follow the first split",
            `Use [${a}, ${c}, ${b}, ${c + 1}]. Predict whether the search finds ${b}. Trace the first discarded half.`,
          ],
          [
            "Change just the target",
            `Keep [${a}, ${c}, ${b}, ${c + 1}] fixed. Try ${c}, then ${b}. Explain why the outcomes differ.`,
          ],
          [
            "Restore the order",
            `Look for ${b} in [${c}, ${a}, ${b}]. Sort the values and compare both traces.`,
          ],
          [
            "Look for a lucky hit",
            `In [${b}, ${a}, ${c}], pick one target that succeeds and another that fails. Check your predictions.`,
          ],
          [
            "Compare two searches",
            `Find ${a} in [${c}, ${b}, ${a}]. Which comparison rules out a position that still matters?`,
          ],
          [
            "Teach the rule",
            `Use [${b}, ${c}, ${a}] to explain to a classmate when discarding the right side is safe.`,
          ],
        ];
  return set[turn % set.length];
}

const pauses = [
  "Look away from the screen. Let your shoulders relax.",
  "Set the problem aside. Stretch or get a drink.",
  "Rest your eyes and take a few quiet breaths.",
  "Take a short walk or sit comfortably away from the screen.",
];
const followUps: [string, string][] = [
  [
    "Make one change",
    "Change one value. Predict the outcome and run the lab again.",
  ],
  [
    "Explain the difference",
    "Put the two runs side by side. Identify the first point where they differ.",
  ],
  [
    "Test your rule",
    "Make up a new input that could challenge your explanation.",
  ],
  [
    "Try a smaller case",
    "Remove as many values as you can while keeping the same behavior.",
  ],
  [
    "Practice without hints",
    "Close the notes and solve a fresh case on paper before checking it.",
  ],
  [
    "Teach it back",
    "Explain the lesson with your own example, then check it in the lab.",
  ],
  [
    "Revisit a mistake",
    "Choose a prediction that surprised you. Explain it with a fresh example.",
  ],
];

export function splitTime(minutes: number, task: string, turn: number): Block[] {
  const recap = Math.min(5, Math.ceil(minutes / 8));
  const pause = minutes < 12 ? 1 : minutes < 25 ? 2 : minutes < 45 ? 3 : 5;
  // Each cycle closes with a pause. The final recall has its own time allowance.
  const cycles = Math.ceil((minutes - recap) / (25 + pause));
  const active = minutes - recap - cycles * pause;
  const blocks: Block[] = [];
  for (let i = 0; i < cycles; i++) {
    const [title, detail] =
      i === 0 ? ["Predict and try", task] : followUps[i - 1];
    blocks.push({
      title,
      detail,
      rest: false,
      minutes: Math.floor(active / cycles) + Number(i < active % cycles),
    });
    blocks.push({
      title: "Take a break",
      detail: pauses[(i + turn) % pauses.length],
      rest: true,
      minutes: pause,
    });
  }
  blocks.push({
    title: "Recall",
    rest: false,
    minutes: recap,
    detail:
      "Without peeking, name the condition that mattered. One sentence is enough.",
  });
  return blocks;
}

export function makeSchedule(
  days: number,
  budget: number,
  weak: string[],
  done: string[],
): StudyDay[] {
  const minutes = inRange(budget, limits.minutes);
  const turns = { sql: 0, search: 0 };
  return Array.from({ length: inRange(days, limits.days) }, (_, day) => {
    const topic = topicOn(day, weak, done);
    const turn = turns[topic]++;
    const [title, task] = exercise(topic, turn);
    return {
      topic,
      title,
      task,
      minutes,
      blocks: splitTime(minutes, task, day),
    };
  });
}
