import { useState, type FormEvent } from "react";
import {
  BookOpenCheck,
  CalendarDays,
  Check,
  CirclePlay,
  Clock3,
  Coffee,
  ExternalLink,
  FlaskConical,
  Leaf,
  Lightbulb,
  MessageCircle,
  Play,
} from "lucide-react";
import {
  inRange,
  limits,
  makeSchedule,
  subjects,
  type Topic,
} from "./schedule";
import "./plan.css";

type Props = {
  openLab: (topic: Topic) => void;
  initialDays: number;
  initialMinutes: number;
  weak: string[];
  done: string[];
  onPlan: (days: number, minutes: number) => void;
};

const resources = {
  sql: {
    title: "CS50 SQL · Querying",
    time: "Watch 1:13:00–1:17:30",
    url: "https://cs50.harvard.edu/sql/weeks/0/",
    prompt: "For [8, 8, NULL], what does COUNT(DISTINCT marks) return?",
    answers: ["1", "2", "3"],
    correct: 0,
    hint: "Set aside NULL, then cross out every repeated copy. How many values remain?",
    why: "Only 8 remains. NULL contributes no value, and the second 8 is a repeat.",
  },
  search: {
    title: "CS50 · Binary search",
    time: "Watch the short lesson",
    url: "https://cs50.harvard.edu/x/shorts/binary_search/",
    prompt:
      "The middle value is 7 in an ascending list. Your target is 4. Where do you look next?",
    answers: ["Right half", "Left half", "Both halves"],
    correct: 1,
    hint: "Which side can contain values below 7 when the list runs from smallest to largest?",
    why: "The values to the right are at least 7. Only the left half can contain 4.",
  },
};

function TutorCheck({ topic }: { topic: Topic }) {
  const clip = resources[topic];
  const [choice, choose] = useState<number | null>(null);
  const solved = choice === clip.correct;
  return (
    <section className="plan-panel plan-resources">
      <h2>
        <CirclePlay aria-hidden="true" /> Optional video
      </h2>
      <a href={clip.url} target="_blank" rel="noopener noreferrer">
        <span className="plan-square">
          <Play size={18} fill="currentColor" />
        </span>
        <span>
          {clip.title}
          <small>{clip.time}</small>
        </span>
        <ExternalLink size={17} aria-label="Opens in a new tab" />
      </a>
      <strong>After watching</strong>
      <p>{clip.prompt}</p>
      <div
        className="plan-options"
        role="group"
        aria-label="Check your understanding"
      >
        {clip.answers.map((answer, i) => (
          <button
            key={answer}
            aria-pressed={choice === i}
            disabled={solved}
            onClick={() => {
              choose(i);
              window.dispatchEvent(
                new CustomEvent("practice", {
                  detail: { topic, correct: i === clip.correct, video: true },
                }),
              );
            }}
          >
            {answer}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {choice !== null && (
          <p className={solved ? "plan-success" : "plan-hint"}>
            {solved ? <Check size={18} /> : <Lightbulb size={18} />}
            {solved ? clip.why : clip.hint}
          </p>
        )}
      </div>
      {solved && (
        <button className="plan-link" onClick={() => choose(null)}>
          Try again
        </button>
      )}
    </section>
  );
}

function tutorText(
  topic: Topic,
  weak: string[],
  done: string[],
  light: boolean,
  index: number,
) {
  if (light)
    return "Start with one prediction. After your break, name one thing you noticed. That’s enough for this short session.";
  if (index)
    return topic === "sql"
      ? "Before running a query, say which rows you would count by hand. Keep one change in view at a time."
      : "Draw a line through the half you plan to ignore. Check whether your target was hiding there.";
  if (done.includes("sql") && done.includes("search")) {
    return "You’ve answered a question on each topic correctly today. Take a breather. When you want a stretch, try one case from memory.";
  }
  if (weak.includes(topic))
    return topic === "sql"
      ? "Let’s revisit SQL. Change only a repeated mark first. Once you see what moves, try one missing mark. Each small test gives you a clue."
      : "Let’s revisit binary search. Predict just the first split. Trace where the target goes before you worry about the final answer.";
  if (done.length)
    return "You got a question right today. Take a moment to reset, then see what one fresh example can teach you.";
  return "Try one prediction before you run the lab. If the answer surprises you, change just one value and see which result moves.";
}

function dateLabel(day: number) {
  const d = new Date();
  d.setDate(d.getDate() + day);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export default function Plan({
  openLab,
  initialDays,
  initialMinutes,
  weak,
  done,
  onPlan,
}: Props) {
  const [days, setDays] = useState(() => inRange(initialDays, limits.days));
  const [budget, setBudget] = useState(() =>
    inRange(initialMinutes, limits.minutes),
  );
  const [selected, select] = useState(0);
  const [light, setLight] = useState(false);
  const [updated, setUpdated] = useState(false);
  const schedule = makeSchedule(days, budget, weak, done);
  const day = schedule[selected];
  const short = light && !selected;
  const blocks = short ? makeSchedule(1, 5, weak, done)[0].blocks : day.blocks;
  const rest = blocks.reduce((total, b) => total + (b.rest ? b.minutes : 0), 0);
  const total = short ? 5 : day.minutes;
  function update(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const nextDays = inRange(Number(form.get("days")), limits.days);
    const mins = inRange(Number(form.get("minutes")), limits.minutes);
    setDays(nextDays);
    setBudget(mins);
    onPlan(nextDays, mins);
    select(0);
    setLight(false);
    setUpdated(true);
  }
  return (
    <div className="plan-main">
      <section className="plan-hero">
        <div>
          <h1>Effective Learner</h1>
          <p>
            Set your pace. Each day includes practice, time to relax and a quick
            recall.
          </p>
        </div>
        <form
          className="plan-settings"
          onSubmit={update}
          onChange={() => setUpdated(false)}
        >
          <label>
            Days
            <input
              type="number"
              name="days"
              min={limits.days[0]}
              max={limits.days[1]}
              required
              defaultValue={days}
            />
          </label>
          <label>
            Minutes per day
            <input
              type="number"
              name="minutes"
              min={limits.minutes[0]}
              max={limits.minutes[1]}
              required
              defaultValue={budget}
            />
          </label>
          <button className="plan-action" type="submit">
            {updated ? <Check /> : <CalendarDays />}
            {updated ? "Plan updated" : "Update plan"}
          </button>
        </form>
      </section>
      <div className="plan-layout">
        <div>
          <section className="plan-panel">
            <div className="plan-split">
              <h2>
                <CalendarDays aria-hidden="true" /> Your schedule
              </h2>
              <small role="status">
                {days} {days === 1 ? "day" : "days"} · {budget} min per day
              </small>
            </div>
            <div
              className="plan-tabs"
              role="group"
              aria-label="Select a study day"
            >
              {schedule.map((d, i) => (
                <button
                  key={i}
                  aria-pressed={selected === i}
                  aria-label={`${i ? "Day " + (i + 1) : "Today"}, ${dateLabel(i)}, ${subjects[d.topic]}`}
                  onClick={() => select(i)}
                >
                  {i === 0 ? "Today" : dateLabel(i)}
                  <small>{d.topic === "sql" ? "SQL" : "Search"}</small>
                </button>
              ))}
            </div>
            <div className="plan-split">
              <div>
                <span className="plan-tag">{subjects[day.topic]}</span>
                <h3>{day.title}</h3>
              </div>
              {!selected && budget > 5 && (
                <button
                  className="plan-light"
                  aria-pressed={short}
                  onClick={() => setLight(!light)}
                >
                  <Leaf />
                  {short ? "Full session" : "Low energy? Try 5 min"}
                </button>
              )}
            </div>
            <div className="plan-meter" aria-live="polite">
              <Clock3 size={17} />
              {total - rest} min learning <span>·</span> <Coffee size={17} />
              {rest} min rest
            </div>
            <ol className="plan-steps">
              {blocks.map((b, i) => (
                <li key={i} className={b.rest ? "plan-pause" : ""}>
                  <span className="plan-square">
                    {b.rest ? (
                      <Coffee />
                    ) : i === blocks.length - 1 ? (
                      <BookOpenCheck />
                    ) : (
                      <FlaskConical />
                    )}
                  </span>
                  <div>
                    <div className="plan-split">
                      <strong>{b.title}</strong>
                      <small>{b.minutes} min</small>
                    </div>
                    <p>{b.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
            <button
              className="plan-action plan-go"
              onClick={() => openLab(day.topic)}
            >
              <FlaskConical />
              Open {day.topic === "sql" ? "SQL" : "binary search"} lab
            </button>
            <small className="plan-foot">
              This rolling plan starts today and adapts when your practice
              changes.
            </small>
          </section>
        </div>
        <aside>
          <section className="plan-panel plan-tutor">
            <h2>
              <MessageCircle aria-hidden="true" />
              {selected ? "Practice tip" : "Today’s tutor"}
            </h2>
            <p>
              {tutorText(day.topic, weak, done, short || total === 5, selected)}
            </p>
          </section>
          <TutorCheck key={day.topic} topic={day.topic} />
        </aside>
      </div>
    </div>
  );
}
