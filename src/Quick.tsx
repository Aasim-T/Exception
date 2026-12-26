import { ConfidencePicker, useConfidence, useIdeas, NextIdea } from "./Revisit";
import type { Skill } from "./followups";
import { Contrast } from "./Contrast";
import { useMemo, useState } from "react";
import {
  AlarmClock,
  BookOpen,
  Brain,
  CheckCircle2,
  ClipboardList,
  Files,
  FlaskConical,
  Lightbulb,
  RotateCcw,
  Timer,
} from "lucide-react";
import {
  makeDrill,
  makePlan,
  samplePapers,
  type Paper,
  type Topic,
} from "./quickLogic";
import "./quick.css";

type OpenLab = (topic: Topic) => void;
type Plan = ReturnType<typeof makePlan>;
function Questions({ plan, openLab }: { plan: Plan; openLab: OpenLab }) {
  const learning=useIdeas();
  const [confidence,rate,forecast]=useConfidence();
  const [round, setRound] = useState(() => Math.floor(Math.random() * 10000));
  const [guess, setGuess] = useState("");
  const [rotation, setRotation] = useState(() => Math.floor(Math.random() * 3));
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [hiddenAnswer,hideAnswer]=useState(false);
  const finished = index === plan.length;
  const drills = plan.map((unit) => makeDrill(unit.id, round));
  const item = drills[index];
  const selected = answers[index];
  const score = drills.filter((d, i) => d.answer === answers[i]).length;
  const revisit = plan.filter((_, i) => drills[i].answer !== answers[i]);
  function answer(choice: string) {
    if (selected !== undefined) return;
    hideAnswer(confidence==="Confident" && item.answer!==choice);
    learning?.record((item.topic+"/"+item.id) as Skill,"Quick Exam",item.answer===choice,forecast);
    setAnswers([...answers, choice]);
    window.dispatchEvent(
      new CustomEvent("practice", {
        detail: {
          topic: item.topic,
          skill: item.id,
          correct: item.answer === choice,
        },
      }),
    );
  }
  if (finished)
    return (
      <section className="quick-card quick-quiz">
        <div className="quick-score" role="status">
          <CheckCircle2 size={28} /> {score} / {plan.length} correct
        </div>
        <h2>
          {revisit.length ? "Worth revisiting" : "Ready for a variation?"}
        </h2>
        <p>
          {revisit.length
            ? revisit.map((r) => r.name).join(" · ")
            : "Try a fresh set of inputs to see whether your reasoning holds."}
        </p>
        <div className="quick-controls">
          <button
            className="quick-action"
            type="button"
            onClick={() => {
              rate("");
              setAnswers([]);
              setIndex(0);
              setRound((r) => r + 1);
              setGuess("");
              setRotation(Math.floor(Math.random() * 3));
            }}
          >
            <RotateCcw /> New questions
          </button>
          <button
            type="button"
            onClick={() => openLab((revisit[0] || plan[0]).topic)}
          >
            <FlaskConical /> Open{" "}
            {(revisit[0] || plan[0]).topic === "sql" ? "SQL" : "search"} lab
          </button>
        </div>
      </section>
    );
  return (
    <section className="quick-card quick-quiz" aria-label="Quick test">
      <div className="quick-top">
        <h2>
          <Brain /> Quick test
        </h2>
        <span>
          {index + 1} of {plan.length}
        </span>
      </div>
      <div className="quick-track" aria-hidden="true">
        {drills.map((d, i) => (
          <span
            key={d.id}
            className={
              i < answers.length
                ? answers[i] === d.answer
                  ? "quick-good"
                  : "quick-retry"
                : i === index
                  ? "quick-active"
                  : ""
            }
          />
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <small>{plan[index].name} · Generated practice</small>
        <h3>{item.prompt}</h3>
        <div className="quick-array">
          {item.cells.map((v, i) => (
            <code key={i} className={v === null ? "quick-null" : ""}>
              {v ?? "NULL"}
            </code>
          ))}
        </div>
      </div>
      {selected===undefined && <ConfidencePicker forecast={forecast} value={confidence} onChange={rate}/>}
      {item.topic === "sql" ? (
        <form
          className="quick-written"
          onSubmit={(event) => {
            event.preventDefault();
            if (/^\d{1,3}$/.test(guess)) answer(String(Number(guess)));
          }}
        >
          <label>
            Your predicted count
            <input
              inputMode="numeric"
              type="text"
              maxLength={3}
              pattern="[0-9]{1,3}"
              required
              value={guess}
              onChange={(event) => setGuess(event.target.value)}
              disabled={selected !== undefined}
            />
          </label>
          {selected === undefined && (
            <button className="quick-action" type="submit">
              Check prediction
            </button>
          )}
        </form>
      ) : (
        <div
          className="quick-options"
          role="group"
          aria-label="Choose your answer"
        >
          {item.choices
            .slice(rotation)
            .concat(item.choices.slice(0, rotation))
            .map((c) => (
              <button
                type="button"
                key={c}
                aria-pressed={selected === c}
                disabled={selected !== undefined}
                className={
                  selected === undefined || hiddenAnswer
                    ? ""
                    : c === item.answer
                      ? "quick-correct"
                      : c === selected
                        ? "quick-wrong"
                        : ""
                }
                onClick={() => answer(c)}
              >
                {c}
              </button>
            ))}
        </div>
      )}
      {selected !== undefined && (
        <>
          {selected!==item.answer && confidence==="Confident" &&
            <Contrast key={index} skill={(item.topic+"/"+item.id) as Skill} onDistinguish={()=>hideAnswer(false)}/>}
          {hiddenAnswer ? <div className="quick-feedback" role="status">
            <p>That prediction didn’t match. Find an example where the rules disagree or reveal the answer when you’re ready.</p>
            <button type="button" className="secondary" onClick={()=>hideAnswer(false)}>Reveal answer</button>
          </div> : <div className="quick-feedback" role="status">
            <b>
              {selected === item.answer
                ? "Correct."
                : "You chose " +
                  selected +
                  ". Correct answer: " +
                  item.answer +
                  "."}
            </b>{" "}
            {item.feedback}
          </div>}
          <NextIdea compare={false} skill={(item.topic+"/"+item.id) as Skill} correct={selected===item.answer} confidence={confidence}/>
          <button
            type="button"
            className="quick-action"
            onClick={() => {
              rate("");
              hideAnswer(false);
              setGuess("");
              setIndex((i) => i + 1);
            }}
          >
            {index === plan.length - 1 ? "See results" : "Next question"}
          </button>
        </>
      )}
      {selected === undefined && (
        <p className="quick-tip">
          <Lightbulb size={17} /> Make a prediction for instant feedback.
        </p>
      )}
    </section>
  );
}

export default function Quick({
  papers,
  openLab,
}: {
  papers: Paper[];
  openLab: OpenLab;
}) {
  const [minutes, setMinutes] = useState(15);
  const demo = papers.length === 0;
  const selected = demo ? samplePapers : papers;
  const plan = useMemo(() => makePlan(selected, minutes), [selected, minutes]);
  const paperIds = [...new Set(selected.map((p) => p.id))].sort();
  const n = paperIds.length;
  // New evidence starts a new quiz, even when it covers the same topics.
  // Changing only the time budget or paper order preserves the first answers.
  const quizKey = JSON.stringify([paperIds, plan.map((unit) => unit.id)]);
  const coverage = new Set(plan.flatMap((u) => u.hits.map((h) => h.id))).size;
  function sources() {
    window.dispatchEvent(new Event("sources"));
  }
  return (
    <div className="quick-shell">
      <div className="quick-intro">
        <div className="quick-logo" aria-hidden="true">
          <AlarmClock size={34} />
        </div>
        <div>
          <h1>Quick Exam</h1>
          <p>
            Find recurring topics and check your understanding before the exam.
          </p>
        </div>
        <button type="button" className="quick-action" onClick={sources}>
          <Files />
          {demo ? "Add papers" : "Manage papers"}
        </button>
      </div>
      <div className="quick-meta">
        <p>
          {demo ? (
            <>
              <strong>Fictional examples.</strong> Using three sample papers
              because no past papers are selected.
            </>
          ) : (
            <>
              <strong>
                {coverage} of {n} {n === 1 ? "paper has" : "papers have"}{" "}
                matches.
              </strong>{" "}
              Analysis covers SQL counts, missing values, duplicates and binary
              search.
            </>
          )}
        </p>
        <div className="quick-times" role="group" aria-label="Time available">
          <Timer size={19} aria-hidden="true" />
          {[5, 15, 30, 60].map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={t === minutes}
              onClick={() => setMinutes(t)}
            >
              {t} min
            </button>
          ))}
        </div>
      </div>
      {plan.length === 0 ? (
        <section className="quick-card">
          <h2>
            <BookOpen /> No matching questions found
          </h2>
          <p>
            Check that your paper includes readable question text about SQL
            COUNT, NULLs, distinct values or binary search. The labs are still
            available.
          </p>
          <div className="quick-controls">
            <button type="button" className="quick-action" onClick={sources}>
              <Files /> Manage papers
            </button>
            <button type="button" onClick={() => openLab("sql")}>
              SQL lab
            </button>
            <button type="button" onClick={() => openLab("search")}>
              Binary search lab
            </button>
          </div>
        </section>
      ) : (
        <div className="quick-grid">
          <section className="quick-card">
            <div className="quick-top">
              <h2>
                <ClipboardList /> Revision plan
              </h2>
              <span aria-live="polite">{minutes} min</span>
            </div>
            <p className="quick-note">
              Ranked by papers with a keyword match. Each paper counts once per
              topic. Past frequency cannot predict future questions.
            </p>
            {plan.map((unit) => (
              <article className="quick-item" key={unit.id}>
                <div className="quick-top">
                  <h3>{unit.name}</h3>
                  <strong>{unit.minutes} min</strong>
                </div>
                <p>{unit.activity}</p>
                <div className="quick-meter" aria-hidden="true">
                  <span style={{ width: (100 * unit.hits.length) / n + "%" }} />
                </div>
                <div className="quick-bottom">
                  <details>
                    <summary>
                      {unit.hits.length} / {n} {n === 1 ? "paper" : "papers"} ·
                      View excerpts
                    </summary>
                    {unit.hits.map((h) => (
                      <div key={h.id} className="quick-quote">
                        <b>{h.title}</b>
                        <p>“{h.quote}”</p>
                      </div>
                    ))}
                  </details>
                  <button type="button" onClick={() => openLab(unit.topic)}>
                    <FlaskConical /> {unit.topic === "sql" ? "SQL" : "Search"}{" "}
                    lab
                  </button>
                </div>
              </article>
            ))}
          </section>
          <Questions
            key={quizKey}
            plan={plan}
            openLab={openLab}
          />
        </div>
      )}
    </div>
  );
}
