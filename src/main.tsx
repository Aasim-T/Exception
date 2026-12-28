import { useState as use, useEffect, useMemo, useRef, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import {
  BookOpen,
  FlaskConical,
  Plus,
  RotateCcw,
  Play,
  Lightbulb,
  CircleHelp,
  Check,
  X,
  Table2,
  FileText,
  Download,
  Database,
  Trash2,
  CodeXml,
  Clock3,
  ListTree,
  SquarePen,
  History,
  ChevronDown,
  NotebookPen,
  Layers3,
} from "lucide-react";
import "@fontsource-variable/dm-sans/index.css";
import { runSQL, qualifies, parseSource, type Cell, type Goal } from "./engine";
import {
  inventory,
  attendance,
  rules,
  feedback,
  passed,
  sourceCheck,
  type Rule,
} from "./assessment";
import {
  isDue,
  type Entry,
  type Attempt,
  type Source,
  type Citation,
  type Test,
  labels,
  names,
  sample,
  delay,
  exportNote,
  listing,
} from "./model";
import { ConfidencePicker, useConfidence, useIdeas, useLearning, LearningContext, RevisitPanel, FollowupDialog, NextIdea } from "./Revisit";
import { stateOf, type Skill } from "./followups";
import {useDeviceState} from "./deviceState";
import {useNotebook} from "./notebook";
import Calibration from "./CalibrationPanel";
const countSkills: Skill[] = ["sql/count","sql/null","sql/distinct"];
import { SearchEvidenceContext, SearchEvidence, useSearchEvidence } from "./SearchEvidence";
import SearchLab from "./SearchLab";
import MissingCodes from "./MissingCodes";
import Art from "./Art";
import "./style.css";
const date = (n: number) =>
  new Date(n).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
const steps = ["Predict", "Challenge", "Explain", "Apply"];
const hints = [
  [
    "Which rows contain a value? Consider whether two different students might have the same mark.",
    "Count all rows first. Then skip NULL values. Finally count each remaining number just once.",
  ],
  [
    "Keep every mark present. Can you add a student without introducing a new mark?",
    "Use at least two rows. Give two students the same number and fill any missing marks.",
  ],
  [
    "How could a student be in the table without contributing a recorded mark?",
    "Turn on NULL for one row. Give every other row a different number. Zero is a recorded value.",
  ],
];
import Plan from "./Plan";
import Quick from "./Quick";
import Sources from "./Sources";
import { Home, ProfileForm } from "./Start";
import { House, Files, Flame, CircleUserRound } from "lucide-react";
import {
  blank,
  empty,
  planSignals,
  decodeMaterials,
  editMaterials,
  localDay,
  practice,
  read,
  request,
  session,
  streak,
  write,
  type Profile,
  type Material,
  type Session,
  type Activity,
} from "./study";
import "./start.css";

const choices = [
  "It counts all rows",
  "It counts rows with a mark",
  "It counts different recorded marks",
  "I’m not sure yet",
];
const avatar = ["Ari", "Mia", "Jay", "Lia", "Max", "Sam", "Leo", "Zoe"];
function ButtonClose({ close }: { close: () => void }) {
  return (
    <button className="icon" aria-label="Close" onClick={close}>
      <X />
    </button>
  );
}
function Dialog({
  close,
  title,
  children,
}: {
  close: () => void;
  title: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="dialogIn">
        <div className="between">
          <h2>{title}</h2>
          <ButtonClose close={close} />
        </div>
        {children}
      </div>
    </dialog>
  );
}
function SourceForm({
  citation,
  change,
  close,
}: {
  citation?: Citation;
  change: (s: Source) => void;
  close: () => void;
}) {
  const [text, set] = use(citation?.text??""),
    [tryIt, setTry] = use(!!citation);
  const parsed = parseSource(text);
  return (
    <Dialog title="Use a worked example" close={close}>
      {citation && <p>{citation.title} · p. {citation.page}{text!==citation.text && " · Edited text will be saved without the original citation."}</p>}
      <p>
        Paste one list of whole numbers or NULL values and one COUNT expression.
        Columns are renamed to marks. Your passage stays in this browser.
      </p>
      <label>
        SQL example
        <textarea
          value={text}
          maxLength={6000}
          rows={5}
          placeholder="A table contains 8, 8, NULL. COUNT(marks) returns 2."
          onChange={(e) => {
            set(e.target.value);
            setTry(false);
          }}
        />
      </label>
      {"error" in parsed ? (
        tryIt && (
          <p className="alert" role="alert">
            {parsed.error}
          </p>
        )
      ) : (
        <div className="info wrap">
          Confirm the source data <strong>{listing(parsed.rows)}</strong>
          <br />
          {labels[parsed.query]}
        </div>
      )}
      <p className="small">
        Starting a new example clears the current experiment. Saved notes stay
        in your notebook.
      </p>
      <div className="between">
        <button className="secondary" onClick={() => change(sample)}>
          Use sample
        </button>
        <button
          className="primary"
          onClick={() => {
            "error" in parsed ? setTry(true) : change({ text, ...parsed, citation:text===citation?.text?citation:undefined });
          }}
        >
          Start example
        </button>
      </div>
    </Dialog>
  );
}
function CountsForm({
  values,
  set,
  disabled = false,
  field = "marks",
}: {
  values: string[];
  set: (s: string[]) => void;
  disabled?: boolean;
  field?: string;
}) {
  return (
    <div className="preds">
      {labels.map((l, i) => (
        <label className="query" key={l}>
          <code>
            <b>COUNT</b>
            {l.slice(5).replace("marks", field)}
          </code>
          <input
            inputMode="numeric"
            type="text"
            placeholder="?"
            value={values[i]}
            disabled={disabled}
            aria-label={l.replace("marks", field) + " prediction"}
            onChange={(e) =>
              set(values.map((v, j) => (j === i ? e.target.value : v)))
            }
          />
        </label>
      ))}
    </div>
  );
}
const validPred = (vs: string[]) => vs.every((v) => /^\d{1,3}$/.test(v));
function Assessment({
  later,
  consulted=false,
  save,
}: {
  later: boolean;
  consulted?: boolean;
  save: (t: Test) => void;
}) {
  const learning = useIdeas();
  const [confidence,rate,forecast]=useConfidence();
  const values = later ? attendance : inventory;
  const options: Rule[] = later
    ? ["unique", "adjacent", "complete", "present"]
    : ["present", "complete", "unique", "adjacent"];
  const [v, set] = use(["", "", ""]),
    [rule, choose] = use<Rule | null>(null),
    [reason, setR] = use(""),
    [error, err] = use(""),
    [busy, wait] = use(false);
  async function submit() {
    if (!validPred(v) || !reason.trim() || !rule) {
      err(
        "Enter three whole-number predictions, explain your reasoning and choose a rule.",
      );
      return;
    }
    wait(true);
    try {
      const expected = await runSQL(values);
      const answers = v.map(Number);
      const group={id:crypto.randomUUID(),parts:4 as const,sharedHelp:consulted};
      countSkills.forEach((k,i)=>learning?.record(k,"SQL notebook",answers[i]===expected[i],forecast,consulted,undefined,group));
      learning?.record("sql/rule","SQL notebook",rule==="complete",forecast,consulted,undefined,group);
      save({ expected, answers, time: Date.now(), reason, rule, rows: values });
      window.dispatchEvent(
        new CustomEvent("practice", {
          detail: { topic: "sql", correct: passed(answers, expected, rule) },
        }),
      );
    } catch {
      err("Could not load SQLite. Please retry.");
    } finally {
      wait(false);
    }
  }
  return (
    <div className="card long">
      <h2>{later ? "Attendance review" : "Try a new context"}</h2>
      <p>
        {later
          ? "A class tracks a student ID for each visit. Some students visit more than once."
          : "A warehouse stores one item code per box. Some boxes share an item code."}{" "}
        Predict the counts without running the queries first.
      </p>
      <div className="info">
        {later ? "Student IDs" : "Item codes"} <b>{listing(values)}</b>
      </div>
      <CountsForm
        values={v}
        set={set}
        field={later ? "student_id" : "item_code"}
        disabled={busy}
      />
      <label>
        How did you work out your counts? (For self-review)
        <textarea
          value={reason}
          disabled={busy}
          rows={3}
          onChange={(e) => setR(e.target.value)}
        />
      </label>
      <fieldset disabled={busy}>
        <legend>
          Which rule describes exactly when all three counts agree?
        </legend>
        {options.map((option) => (
          <label key={option}>
            <input
              type="radio"
              name={later ? "attendance-rule" : "inventory-rule"}
              checked={rule === option}
              onChange={() => choose(option)}
            />{" "}
            {rules[option]}
          </label>
        ))}
      </fieldset>
      {error && (
        <p role="alert" className="alert">
          {error}
        </p>
      )}
      <ConfidencePicker forecast={forecast} value={confidence} onChange={rate} disabled={busy}/>
      <button disabled={busy} className="primary" onClick={submit}>
        Check first attempt
      </button>
    </div>
  );
}
function Outcome({ t }: { t: Test }) {
  return (
    <div className="info" role="status">
      <strong>
        {t.answers.filter((v, i) => v === t.expected[i]).length} of 3
        predictions correct
        {t.rule &&
          (t.rule === "complete" ? " · Rule correct" : " · Revisit the rule")}
      </strong>
      {t.rows && <p>Data {listing(t.rows)}</p>}
      <p>
        Your counts {t.answers.join(" / ")} · SQLite {t.expected.join(" / ")}
      </p>
      {t.rule && (
        <p>
          Your choice · {rules[t.rule]} {feedback[t.rule]}
        </p>
      )}
      {t.rule !== "complete" && (
        <p>
          For all three counts to match, every row needs a value and every value
          must be unique.
        </p>
      )}
      <p>My explanation · {t.reason}</p>
      <small>
        {t.rule
          ? "The checks cover the three counts and the selected rule."
          : "Only the three counts were scored."}{" "}
        Your written explanation is for self-review.
      </small>
    </div>
  );
}
function SourceAudit({ text, actual }: { text: string; actual?: number }) {
  const check = sourceCheck(text, actual);
  if (!check) return null;
  return (
    <p role="status" className={check.matches ? "small" : "alert"}>
      {check.message}
    </p>
  );
}
function Trail({ items }: { items: Attempt[] }) {
  return (
    <details className="trail">
      <summary>
        <History />
        Experiment history ({items.length})<ChevronDown />
      </summary>
      {[...items].reverse().map((a, i) => (
        <div className="trailItem" key={a.time}>
          <strong>
            Run {items.length - i} · {listing(a.rows)}
          </strong>{" "}
          {a.hint && " · Hint used"}
          <br />
          Predicted {a.predicted.join(" / ")} · SQLite {a.actual.join(" / ")}
        </div>
      ))}
    </details>
  );
}
function Notebook({
  notes,
  put,
  consultNote,
  clear,
  mode,
  toggle,
  home,
}: {
  notes: Entry[];
  put: (v: Entry) => void;
  consultNote: (id:number,at:number) => void;
  clear: () => void;
  mode: boolean;
  toggle: () => void;
  home: () => void;
}) {
  const learning=useIdeas();
  const [pending, resume] = use(0),
    [review, rev] = use(0),
    [confirm, ask] = use(false);
  const [now, time] = use(Date.now);
  useEffect(() => {
    const id = setInterval(() => time(Date.now()), 10000);
    return () => clearInterval(id);
  }, []);
  const due = notes.some((e) => !e.review && isDue(e.id, now));
  function markConsulted(entry:Entry) {
    learning?.consult("sql");
    const at=Date.now();
    if (!entry.review && !entry.consultedAt && isDue(entry.id,at)) consultNote(entry.id,at);
  }
  const unfinished = notes.find((e) => e.id === pending && !e.transfer);
  if (unfinished)
    return (
      <>
        <button className="textBtn" onClick={() => resume(0)}>
          Back to notes
        </button>
        <Assessment
          later={false}
          save={(t) => {
            put({ ...unfinished, transfer: t });
            resume(0);
          }}
        />
      </>
    );
  const active = notes.find((e) => e.id === review && !e.review);
  const consulted = !!active?.consultedAt;
  if (active)
    return (
      <>
        <button className="textBtn" onClick={() => rev(0)}>
          Cancel review
        </button>
        {consulted && <p className="info">You opened evidence for this note. This review counts as supported practice.</p>}
        <Assessment
          later
          consulted={consulted}
          save={(t) => {
            put({ ...active, review: { ...t, consulted } });
            rev(0);
          }}
        />
      </>
    );
  return (
    <div className="notes">
      <div className="between">
        <h1>My notebook</h1>
        <button className="secondary" onClick={home}>
          Open SQL lab
        </button>
      </div>
      <p>
        Saved experiments and practice reviews. Return here 48 hours after
        saving a rule.
      </p>
      {learning && <Calibration book={learning.book} now={learning.now} onPractice={learning.start}/>}
      <RevisitPanel full/>
      <SearchEvidence/>
      <div className="between settings">
        <label>
          <input type="checkbox" checked={mode} onChange={toggle} /> Save new SQL notes on this device
        </label>
        {!!notes.length && (
          <button className="textBtn" onClick={() => ask(true)}>
            <Trash2 />
            Clear SQL notes
          </button>
        )}
      </div>
      {confirm && (
        <Dialog title="Clear saved work?" close={() => ask(false)}>
          <p>
            This removes saved SQL notes and their reviews, including your current SQL session. Follow-ups and search experiments have separate controls.
          </p>
          <button
            className="primary"
            onClick={() => {
              clear();
              ask(false);
            }}
          >
            Clear SQL notes and reviews
          </button>
        </Dialog>
      )}
      {!notes.length && (
        <div className="card empty">
          <NotebookPen size={40} />
          <h2>No saved SQL experiments yet</h2>
          <p>
            Complete both SQL challenges and save your explanation to make your
            first note.
          </p>
        </div>
      )}
      {due && (
        <p className="info">
          Try the review before looking at older explanations or exporting
          notes. This is practice.{" "}
        </p>
      )}
      {notes.map((e) => (
        <article className="card entry" key={e.id}>
          <div className="between">
            <h2>Counting records · {date(e.id)}</h2>
            <button
              className="secondary"
              onClick={() => {
                markConsulted(e);
                exportNote(e);
              }}
            >
              <Download />
              Export
            </button>
          </div>
          {!e.review && (
            <div className="info between">
              <span>
                <Clock3 /> Review{" "}
                {!isDue(e.id, now) ? "opens " + date(e.id + delay) : "ready"}
                {e.consultedAt && " · Earlier evidence opened for this note. Supported practice."}
              </span>
              {isDue(e.id, now) && (
                <button className="primary" onClick={() => rev(e.id)}>
                  Start review
                </button>
              )}
            </div>
          )}
          {!e.transfer && (
            <button className="textBtn" onClick={() => resume(e.id)}>
              Try the inventory task
            </button>
          )}
          <details key={due ? "source-due" : "source-normal"}>
            <summary onClick={event=>{if(!event.currentTarget.closest("details")?.open)markConsulted(e);}}>
              Source and revised explanation
            </summary>
            {e.source.citation && <small>{e.source.citation.title} · p. {e.source.citation.page}</small>}
            <blockquote>{e.source.text}</blockquote>
            <SourceAudit text={e.source.text} actual={e.source.verifiedCount} />
            <p>First thought · {e.claim}</p>
            <h3>{e.rule}</h3>
            <p>{e.dup}</p>
            <p>{e.missing}</p>
            <Trail items={e.attempts} />
          </details>
          {e.transfer && (
            <details key={due ? "due" : "normal"}>
              <summary onClick={event=>{if(!event.currentTarget.closest("details")?.open)markConsulted(e);}}>
                Earlier inventory feedback
              </summary>
              <Outcome t={e.transfer} />
            </details>
          )}
          {e.review && (
            <>
              <details key={due ? "due" : "normal"}>
                <summary onClick={event=>{if(!event.currentTarget.closest("details")?.open)markConsulted(e);}}>
                  Delayed review feedback
                </summary>
                {e.review.consulted && (
                  <p>Earlier evidence was opened before this review.</p>
                )}
                <Outcome t={e.review} />
              </details>
            </>
          )}
        </article>
      ))}
    </div>
  );
}
function Lab({
  incoming, cancelImport,
  put,
  openNotes,
  mode,
  notes,
}: {
  incoming?: Citation;
  cancelImport:()=>void;
  notes: Entry[];
  put: (e: Entry) => void;
  openNotes: () => void;
  mode: boolean;
}) {
  const learning=useIdeas();
  const [confidence,rate,forecast]=useConfidence();
  const [source, setSource] = use<Source>(sample),
    [show, popup] = use(""),
    [phase, stage] = use(0);
  const [rows, edit] = use<(string | null)[]>(sample.rows.map(String)),
    [pred, guess] = use(["", "", ""]),
    [busy, wait] = use(false),
    [error, err] = use("");
  const [log, record] = use<Attempt[]>([]),
    [last, result] = use<Attempt | null>(null),
    [hint, tip] = use(0),
    [claim, say] = use(""),
    [thinking, explain] = use(""),
    [rule, revise] = use(""),
    [dup, dwrite] = use(""),
    [missing, mwrite] = use(""),
    [entry, save] = use<Entry | null>(null);
  useEffect(() => {
    if (entry) {
      const fresh = notes.find((x) => x.id === entry.id);
      if (fresh) save(fresh);
    }
  }, [notes]);
  const [initial, audit] = use<number[]>([]);
  const [kept, remember] = use<Record<number, string>>({});
  const goal: Goal = phase === 2 ? "missing" : "duplicates";
  const focusIndex = phase === 0 ? source.query : phase === 1 ? 2 : 1;
  const progress = Math.max(0, phase - (phase >= 2 ? 1 : 0));
  function reset(s: Source) {
    rate("");
    setSource(s);
    stage(0);
    say("");
    explain("");
    record([]);
    result(null);
    tip(0);
    err("");
    edit(s.rows.map((n) => (n === null ? null : String(n))));
    remember({});
    guess(["", "", ""]);
    popup("");
    revise("");
    dwrite("");
    mwrite("");
    save(null);
    audit([]);
    top();
  }
  function top() {
    window.scrollTo(0, 0);
  }
  function refresh() {
    rate("");
    result(null);
    guess(["", "", ""]);
    err("");
  }
  function change(list: (string | null)[]) {
    edit(list);
    refresh();
  }
  function next() {
    stage(phase + 1);
    tip(0);
    refresh();
    if (phase === 0 || phase === 1) {
      edit(source.rows.map((n) => (n === null ? null : String(n))));
      remember({});
    }
    top();
  }
  async function run() {
    if (busy) return;
    if (
      rows.some(
        (v) =>
          v !== null &&
          (!/^[+-]?\d+$/.test(v) || !Number.isSafeInteger(Number(v))),
      )
    ) {
      err("Enter a whole number in each row or choose NULL.");
      return;
    }
    if (!validPred(pred)) {
      err("Enter three predicted counts using whole numbers from 0 to 999.");
      return;
    }
    const data = rows.map((v) => (v === null ? null : Number(v)));
    wait(true);
    err("");
    try {
      const actual = await runSQL(data);
      if (phase === 0) audit(await runSQL(source.rows));
      const a: Attempt = {
        rows: data,
        actual,
        predicted: pred.map(Number),
        goal: phase === 0 ? "explore" : goal,
        hint: hint > 0,
        time: Date.now(),
      };
      // A repeated run of an unchanged table in the same challenge is a retry.
      if (!log.some(p=>p.goal===a.goal && listing(p.rows)===listing(data))) {
        const group={id:crypto.randomUUID(),parts:3 as const,sharedHelp:a.hint};
        countSkills.forEach((k,i)=>{
          const supported = a.hint && focusIndex===i;
          learning?.record(k,"SQL lab",a.predicted[i]===actual[i],forecast,supported,undefined,group);
        });
      }
      result(a);
      record([...log, a]);
    } catch {
      err(
        "SQLite did not load. Check your connection and retry. Your edits are still here.",
      );
    } finally {
      wait(false);
    }
  }
  const isolated = last && qualifies(last.rows, goal);
  const fits = initial
    .map((v, i) => (v === initial[source.query] ? names[i] : null))
    .filter(Boolean);
  const mixed =
    last && last.actual[0] > last.actual[1] && last.actual[1] > last.actual[2];
  const saveNote = () => {
    if ([dup, missing, rule].some((t) => !t.trim())) {
      err("Add both explanations and your revised rule before saving.");
      return;
    }
    const note = {
      id: Date.now(),
      source: { ...source, verifiedCount: initial[source.query] },
      claim: claim + (thinking.trim() ? " · " + thinking.trim() : ""),
      rule,
      dup,
      missing,
      attempts: log,
    };
    put(note);
    save(note);
    next();
  };
  const note = () =>
    entry && (
      <button className="secondary" onClick={() => exportNote(entry)}>
        <Download />
        Export note
      </button>
    );
  return (
    <>
      <section className="hero">
        <Art />
        <div className="heroCopy">
          <div className="eyebrow">
            <Database /> SQL · AGGREGATE FUNCTIONS
          </div>
          <h1>
            {
              [
                "When do counts agree?",
                "Break the rule with a repeat",
                "What if a mark is missing?",
                "Explain the difference",
                "Apply your rule",
              ][phase]
            }
          </h1>
          <p>
            {
              [
                "Edit the data, predict three query results and test your reasoning.",
                "Make two counts disagree without using any missing marks.",
                "Make two counts disagree while keeping recorded marks unique.",
                "Use your two experiments to refine the original claim.",
                "Check whether your explanation holds in a new setting.",
              ][phase]
            }
          </p>
        </div>
      </section>
      <div className="steps">
        {steps.map((s, i) => (
          <div
            key={s}
            className={i <= progress ? "active" : ""}
            aria-current={i === progress ? "step" : undefined}
          >
            <span>{i < progress || entry?.transfer ? <Check /> : i + 1}</span>
            {s}
          </div>
        ))}
      </div>
      {phase < 3 && (
        <div className="columns">
          <div className="card data">
            <div className="between">
              <h2>
                <Table2 />
                Marks table
              </h2>
              <button
                className="textBtn"
                disabled={busy}
                onClick={() => popup("source")}
              >
                <SquarePen />
                Change source
              </button>
            </div>
            <button className="source" onClick={() => popup("view")}>
              <FileText />
              <span>
                {source === sample ? "Worked example" : "Your example"}
                <strong>{source.text}</strong>
              </span>
            </button>
            <div className="spread">
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Marks</th>
                    <th>Missing</th>
                    <th aria-label="Remove row"></th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((v, i) => (
                    <tr key={i}>
                      <td>
                        <span
                          aria-hidden="true"
                          className={"avatar ava" + (i % 4)}
                        >
                          {(avatar[i] || "S")[0]}
                        </span>
                        {avatar[i] || "Row " + (i + 1)}
                      </td>
                      <td>
                        <input
                          disabled={busy || v === null}
                          aria-label={"Mark " + (i + 1)}
                          className={v === null ? "nullInput" : ""}
                          type="text"
                          inputMode="text"
                          value={v === null ? "NULL" : v}
                          onChange={(e) =>
                            change(
                              rows.map((n, j) =>
                                j === i ? e.target.value : n,
                              ),
                            )
                          }
                        />
                      </td>
                      <td>
                        <button
                          disabled={busy}
                          aria-label={"Toggle NULL row " + (i + 1)}
                          aria-pressed={v === null}
                          className="toggle"
                          onClick={() => {
                            if (v !== null) remember({ ...kept, [i]: v });
                            change(
                              rows.map((n, j) =>
                                j !== i
                                  ? n
                                  : n === null
                                    ? (kept[i] ?? "")
                                    : null,
                              ),
                            );
                          }}
                        >
                          <span />
                          NULL
                        </button>
                      </td>
                      <td>
                        <button
                          className="icon"
                          aria-label={"Remove row " + (i + 1)}
                          disabled={busy}
                          onClick={() => {
                            change(rows.filter((_, j) => i !== j));
                            remember(
                              Object.fromEntries(
                                rows
                                  .filter((_, j) => j !== i)
                                  .map((_, j) => [j, kept[j >= i ? j + 1 : j]]),
                              ),
                            );
                          }}
                        >
                          <Trash2 />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!rows.length && (
                <p className="small">
                  Empty table. Add a row or test all three counts.
                </p>
              )}
            </div>
            <div className="between rowControls">
              <button
                className="textBtn"
                disabled={rows.length >= 100 || busy}
                onClick={() => change([...rows, ""])}
              >
                <Plus />
                Add row
              </button>
              <button
                className="textBtn soft"
                disabled={busy}
                onClick={() => {
                  change(
                    source.rows.map((n) => (n === null ? null : String(n))),
                  );
                  remember({});
                }}
              >
                <RotateCcw />
                Reset table
              </button>
            </div>
          </div>
          <div className="card predict">
            <div className="between">
              <h2>
                <CodeXml />
                {last ? "Query results" : "Predict the output"}
              </h2>
              <button
                className="hintBtn"
                disabled={busy || hint === 2}
                onClick={() => tip(hint + 1)}
              >
                <Lightbulb />
                {["Hint", "Another hint", "Hints shown"][hint]}
              </button>
            </div>
            {hint > 0 && (
              <div className="info" role="status">
                {hints[phase][0]}
                {hint > 1 && <p>{hints[phase][1]}</p>}
              </div>
            )}
            {!last ? (
              <>
                <p>What will each query return for this table?</p>
                <CountsForm values={pred} set={guess} disabled={busy} />
                <ConfidencePicker forecast={forecast} value={confidence} onChange={rate} disabled={busy}/>
                {error && (
                  <p role="alert" className="alert">
                    {error}
                  </p>
                )}
                <button disabled={busy} className="primary run" onClick={run}>
                  <Play size={17} fill="currentColor" />
                  {busy ? "Running…" : "Run experiment"}
                </button>
                <div className="caption">
                  <Database />
                  Verified by SQLite in your browser
                </div>
              </>
            ) : (
              <>
                <div aria-live="polite">
                  <p>
                    {
                      last.predicted.filter((v, i) => v === last.actual[i])
                        .length
                    }{" "}
                    of 3 predictions correct
                  </p>
                  {labels.map((l, i) => (
                    <div className="computed" key={l}>
                      <code>{l}</code>
                      <small>Guess {last.predicted[i]}</small>
                      <strong
                        className={
                          last.actual[i] === last.predicted[i] ? "yes" : "no"
                        }
                      >
                        {last.actual[i]}
                      </strong>
                    </div>
                  ))}
                    {countSkills.map((k,i)=>{
                      const correct=last.actual[i]===last.predicted[i];
                      const helped=last.hint && i===focusIndex;
                      const tentative=confidence==="Guessing" || confidence==="Unsure";
                      if (correct && !helped && !(tentative && i===focusIndex)) return null;
                      return <div key={k}><small>{labels[i]}</small>
                        <NextIdea skill={k} correct={correct} confidence={confidence} helped={helped}/></div>;
                    })}
                  {phase === 0 ? (
                    <>
                      <div className="info">
                        <SourceAudit
                          text={source.text}
                          actual={initial[source.query]}
                        />
                        The original example gives {initial[source.query]} for{" "}
                        {labels[source.query]}. That result fits{" "}
                        {fits.join(", ")}.
                        {fits.length > 1
                          ? " This example alone leaves the rule ambiguous."
                          : ""}
                      </div>
                      <fieldset>
                        <legend>
                          What do you think {labels[source.query]} counts?
                        </legend>
                        {choices.map((v) => (
                          <label key={v}>
                            <input
                              type="radio"
                              name="choice"
                              checked={claim === v}
                              onChange={() => say(v)}
                            />
                            {v}
                          </label>
                        ))}
                      </fieldset>
                      <label className="thinking">
                        What led you to that answer? (Optional)
                        <textarea
                          rows={2}
                          value={thinking}
                          onChange={(e) => explain(e.target.value)}
                        />
                      </label>
                    </>
                  ) : (
                    <div className="info">
                      {isolated
                        ? phase === 1
                          ? "A repeated mark contributes two rows but only one distinct value."
                          : "A missing mark contributes a row but no recorded value."
                        : mixed
                          ? "Both a repeat and a missing mark changed the result. Isolate just one."
                          : phase === 1
                            ? "Try a repeated mark with no NULLs."
                            : "Use a NULL and keep every recorded mark distinct."}
                    </div>
                  )}
                </div>
                <div className="actions">
                  <button className="secondary" onClick={refresh}>
                    Try again
                  </button>
                  {(phase === 0 || isolated) && (
                    <button
                      className="primary"
                      disabled={phase === 0 && !claim}
                      onClick={next}
                    >
                      {phase === 0
                        ? "Start challenges"
                        : phase === 1
                          ? "Next challenge"
                          : "Explain results"}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
      {phase === 3 && (
        <div className="card long">
          <h2>When does COUNT(*) equal COUNT(DISTINCT marks)?</h2>
          <p>
            Original interpretation of {labels[source.query]} · {claim}{" "}
            {thinking}
          </p>
          {(["duplicates", "missing"] as const).map((g) => {
            const a = [...log]
              .reverse()
              .find((x) => x.goal === g && qualifies(x.rows, g))!;
            return (
              <div key={g}>
                <div className="info">
                  {listing(a.rows)} · Rows {a.actual[0]} · Distinct{" "}
                  {a.actual[2]}
                </div>
                <label>
                  {g === "duplicates"
                    ? "Why did the repeat matter?"
                    : "Why did NULL matter?"}
                  <textarea
                    rows={2}
                    value={g === "duplicates" ? dup : missing}
                    onChange={(e) =>
                      (g === "duplicates" ? dwrite : mwrite)(e.target.value)
                    }
                  />
                </label>
              </div>
            );
          })}
          <label>
            Write your corrected rule
            <textarea
              rows={2}
              value={rule}
              onChange={(e) => revise(e.target.value)}
            />
          </label>
          {error && (
            <p className="alert" role="alert">
              {error}
            </p>
          )}
          <p className="small">
            Your explanation is for self-review.{" "}
            {mode
              ? "The note stays on this device."
              : "Session only. Export before closing."}
          </p>
          <button className="primary" onClick={saveNote}>
            Save note and apply
          </button>
        </div>
      )}
      {phase === 4 &&
        entry &&
        (!entry.transfer ? (
          <Assessment
            later={false}
            save={(t) => {
              const n = { ...entry, transfer: t };
              put(n);
              save(n);
            }}
          />
        ) : (
          <div className="card long">
            <h2>Experiment complete</h2>
            <Outcome t={entry.transfer} />
            <p>
              Return to this notebook after {date(entry.id + delay)} for a fresh
              attendance problem.{" "}
              {mode
                ? ""
                : "Your note is session-only. Keep this tab open or export now."}
            </p>
            <div className="actions">
              {note()}
              <button className="primary" onClick={openNotes}>
                My notebook
              </button>
            </div>
          </div>
        ))}
      {log.length > 0 && phase !== 4 && <Trail items={log} />}
      <div className="under">
        <button
          className="textBtn soft"
          onClick={() => popup("restart")}
          disabled={busy}
        >
          <RotateCcw />
          Restart lab
        </button>
        {phase === 4 && !entry?.transfer && note()}
      </div>
      {show === "restart" && (
        <Dialog title="Restart this lab?" close={() => popup("")}>
          <p>
            Your current experiment will reset. Notes you saved will stay in the
            notebook.
          </p>
          <button className="primary" onClick={() => reset(source)}>
            Restart lab
          </button>
        </Dialog>
      )}
      {incoming && <SourceForm citation={incoming} close={cancelImport} change={s=>{cancelImport(); reset(s);}}/>}
      {show === "source" && (
        <SourceForm close={() => popup("")} change={reset} />
      )}
      {show === "view" && (
        <Dialog title="Original source" close={() => popup("")}>
          <blockquote>{source.text}</blockquote>
          <SourceAudit text={source.text} actual={initial[source.query]} />
          <p>
            {labels[source.query]} · {listing(source.rows)}
          </p>
          <p className="small">
            The original data stays unchanged while you edit your experiment.
          </p>
        </Dialog>
      )}
    </>
  );
}
function App() {
  const [account, init] = use<Session | null>(null);
  useEffect(() => {
    session().then(init);
  }, []);
  return account ? <Workspace s={account} /> : <main>Opening Exception…</main>;
}
function decodeActivity(raw:string|null):Activity {
  const data=JSON.parse(raw??"null");
  if(data===null) return empty;
  if(!Array.isArray(data.days) || !data.results) throw Error("Invalid activity");
  return data;
}
function Workspace({ s }: { s: Session }) {
  const base = s.scope + ".exception3.";
  const learning=useLearning(base);
  const searchNotes=useSearchEvidence(base+"search-notes");
  const key = s.signedIn ? base + "notes" : "exception.evidence.v2";
  const [page, go] = use(3),
    [help, show] = use(false),
    [version, bump] = use(0);
  const [mode, toggle] = use(() => {
    try {
      return localStorage.getItem(key + ".mode") !== "off";
    } catch {
      return false;
    }
  });
  const {notes,put,consultNote,clearNotes,persistTemporary,importNotes,failed:notesFailed}=useNotebook(key,mode);
  const [message, say] = use("");
  function clear() {
    clearNotes();
    bump((v) => v + 1);
  }
  const [profile, update] = use<Profile | null>(s.profile),
    [editing, edit] = use(false),
    [showStreak, showLog] = use(false);
  const [welcome, dismiss] = use(
    () => s.signedIn && !s.profile && !read(base + "seen", false),
  );
  function skip() {
    dismiss(false);
    write(base + "seen", true);
  }
  const [activity,log,activityFailed]=useDeviceState(base+"practice",decodeActivity,empty);
  const [materials, store, materialsFailed] = useDeviceState(
    base + "materials", decodeMaterials, [], {retryQuota: true},
  );
  const [plan, adjust] = use<{ days: number; minutes: number } | null>(() =>
    read(base + "schedule", null),
  );
  const activePapers = useMemo(
    () => materials.filter(m => m.active && m.kind === "Paper"),
    [materials],
  );
  const [syllabus, include] = use(true);
  const [planVersion, resetPlan] = use(0);
  // A profile change in another tab must also invalidate its old syllabus.
  useEffect(() => {
    if (s.scope !== "guest" || s.signedIn) return;
    function refreshProfile(e: StorageEvent) {
      if (e.key !== "guest.profile" && e.key !== null) return;
      update(read<Profile | null>("guest.profile", null));
      adjust(null);
      resetPlan(n => n + 1);
      include(true);
      edit(false);
    }
    window.addEventListener("storage", refreshProfile);
    return () => window.removeEventListener("storage", refreshProfile);
  }, [s.scope, s.signedIn]);
  const [prev, back] = use(3);
  const [incoming,importPassage]=use<Citation>();
  const p = { ...(profile || blank), ...plan };
  const sources: Material[] = profile?.syllabus
    ? [
        {
          id: "profile",
          kind: "Syllabus",
          title: profile.course || "My syllabus",
          text: profile.syllabus,
          active: syllabus,
        },
        ...materials,
      ]
    : materials;
  const today = localDay(),
    n = streak(activity);
  // A pending review is already scheduled. Reserve priority for practice and due checks.
  const signals = planSignals(activity,today,Object.keys(learning.book.items));
  const priority=learning.active.filter(x=>stateOf(x,learning.now)!=="scheduled");
  const weak = [...new Set([...priority.map(x=>x.skill.split("/")[0]),...signals.weak])];
  const done = signals.done.filter(k=>!weak.includes(k));
  function nav(i: number) {
    go(i);
    window.scrollTo(0, 0);
  }
  function openLab(t: "sql" | "search") {
    back(page);
    nav(t === "sql" ? 0 : 1);
  }
  useEffect(() => {
    function record(e: Event) {
      const { topic, correct, video, skill, at } = (e as CustomEvent).detail;
      const submitted=new Date(at??Date.now());
      log((a) =>
        practice(
          a,
          video ? "video-" + topic : skill ? topic + "/" + skill : topic,
          correct,
          submitted,
        ),
      );
    }
    const showSources = () => nav(6);
    window.addEventListener("practice", record);
    window.addEventListener("sources", showSources);
    return () => {
      window.removeEventListener("practice", record);
      window.removeEventListener("sources", showSources);
    };
  }, [log]);
  async function changeProfile(next: Profile | null) {
    if (s.signedIn) await request("me", next ? "PUT" : "DELETE", next);
    else if (!write("guest.profile", next)) throw Error();
    // Deleting a profile also deletes its exam date and rescheduled days.
    // Keep uploaded materials, practice history and notes as promised.
    try {
      localStorage.removeItem(base + "schedule");
      if (!next) localStorage.removeItem(base + "calendar");
    } catch {
      say("Could not clear the previous schedule in this browser.");
    }
    adjust(null);
    resetPlan(n => n + 1);
    update(next);
    include(true);
    skip();
    edit(false);
  }
  return (
    <LearningContext.Provider value={learning}>
    <SearchEvidenceContext.Provider value={searchNotes}>
      <header>
        <div className="bar">
          <button className="logo" onClick={() => nav(3)}>
            <span>
              <Layers3 />
            </span>{" "}
            Exception
          </button>
          <nav>
            {(
              [
                [3, House, "Study"],
                [6, Files, "Sources"],
                [2, BookOpen, "Notebook"],
              ] as const
            ).map(([i, I, label]) => (
              <button
                key={i}
                aria-current={
                  page === i || (i === 3 && ![2, 6].includes(page))
                    ? "page"
                    : undefined
                }
                onClick={() => nav(i)}
              >
                <I />
                {label}
                {i === 2 && notes.length > 0 && <b>{notes.length}</b>}
              </button>
            ))}
          </nav>
          <div className="tools">
            <button
              className="streak"
              title="Practice streak"
              onClick={() => showLog(true)}
            >
              <Flame />
              {n}
              <span>{n === 1 ? "day" : "days"}</span>
            </button>
            <button
              className="prof"
              onClick={() => edit(true)}
              aria-label="Student profile"
            >
              <CircleUserRound />
              <span>
                {profile?.name || (profile ? "Profile" : "Set up profile")}
              </span>
            </button>
            <button
              className="how"
              aria-label="How it works"
              onClick={() => show(true)}
            >
              <CircleHelp />
            </button>
          </div>
        </div>
      </header>
      <main>
        {s.error && (
          <p className="alert">
            Account unavailable. Study locally or refresh to reconnect. Profile
            saving is paused.
          </p>
        )}
        {message && <p className="alert">{message}</p>}
        {materialsFailed && <p role="alert" className="alert">Source storage unavailable. Changes are only in this tab. Keep a copy before leaving.</p>}
        {learning.warning && <p role="alert" className="alert">{learning.warning}</p>}
          {notesFailed && <p role="alert" className="alert">SQL note storage unavailable. Changes apply only in this tab. Export your work before leaving.</p>}
          {activityFailed && <p role="alert" className="alert">Practice is only available for this session.</p>}
        {page < 2 && (
          <button className="return" onClick={() => nav(prev)}>
            Back to{" "}
            {prev === 4
              ? "Quick Exam"
              : prev === 5
                ? "Effective Learner"
                : prev===6 ? "Sources" : "study home"}
          </button>
        )}
        {page === 3 && welcome && (
          <section className="welcome">
            <div>
              <b>Welcome to Exception</b>
              <p>
                Set your course, syllabus and study time, or start with a
                sample.
              </p>
            </div>
            <button className="primary" onClick={() => edit(true)}>
              Set up profile
            </button>
            <button onClick={skip}>Skip for now</button>
          </section>
        )}
        {page === 3 && (
          <Home
            p={p}
            go={(i)=>{back(3);nav(i);}}
            weak={weak}
            active={activity.days.includes(today)}
            due={
              notes.filter((e) => !e.review && isDue(e.id, Date.now())).length
            }
          />
        )}
        {(page === 3 || page === 5) && <RevisitPanel/>}
        <div hidden={page !== 4}>
          <Quick
            papers={activePapers}
            openLab={openLab}
          />
        </div>
        {page === 5 && (
          <>
            {profile?.slot && (
              <p className="slot">Usual study time · {profile.slot}</p>
            )}
            <Plan
              key={planVersion}
              calendarKey={base+"calendar"}
              initialDays={p.days}
              initialMinutes={p.minutes}
              done={done}
              weak={weak}
              openLab={openLab}
              onPlan={(days, minutes) => {
                adjust({ days, minutes });
                if (!write(base + "schedule", { days, minutes }))
                  say("This plan lasts until you close the tab.");
              }}
            />
          </>
        )}
        {page === 6 && (
          <Sources
            list={sources}
            testExample={passage=>{importPassage(passage);openLab("sql");}}
            ai={s.ai}
            exam={() => nav(4)}
            edit={() => edit(true)}
            save={(action) => {
              if (action.type === "select" && action.id === "profile") {
                include(action.active);
                return;
              }
              store(items => editMaterials(items, action));
            }}
          />
        )}
        <div hidden={page !== 0}>
          <Lab
            incoming={incoming}
            cancelImport={()=>importPassage(undefined)}
            notes={notes}
            key={version}
            put={put}
            openNotes={() => nav(2)}
            mode={mode}
          />
        </div>
        <div hidden={page !== 1}>
          <SearchLab hintKey={base+"searchHints"}/>
        </div>
        <div hidden={![3, 4, 5].includes(page)}>
          <MissingCodes />
        </div>
        {page === 2 &&
          s.signedIn &&
          !notes.length &&
          read<Entry[]>("exception.evidence.v2", []).length > 0 && (
            <p className="slot">
              Older notes exist in this browser. Only import them on your own
              device.{" "}
              <button
                onClick={() => {
                  const old = read<Entry[]>("exception.evidence.v2", []).filter(
                    (e) => e?.source && Array.isArray(e.attempts),
                  );
                  importNotes(old);
                }}
              >
                Import my 2.0 notes
              </button>
            </p>
          )}
        {page === 2 && (
          <Notebook
            notes={notes}
            put={put}
            consultNote={consultNote}
            clear={clear}
            mode={mode}
            toggle={() => {
              if (!mode) persistTemporary();
              try {
                localStorage.setItem(key + ".mode", mode ? "off" : "on");
              } catch {}
              toggle(!mode);
            }}
            home={() => nav(0)}
          />
        )}
      </main>
      {editing && (
        <Dialog title="Student profile" close={() => edit(false)}>
          <ProfileForm
            s={s}
            initial={profile || plan ? p : null}
            save={changeProfile}
            erase={() => changeProfile(null)}
          />
        </Dialog>
      )}
      {showStreak && (
        <Dialog title={n + " day practice streak"} close={() => showLog(false)}>
          <p>
            Submit a prediction, quiz answer, video check or follow-up to count a practice day.
            Mistakes count too. Each day counts once. Opening the app alone never adds a day.
          </p>
          <p>
            {activity.days.includes(today)
              ? "Today is complete. You can take a break."
              : "Try one question today."}{" "}
            You have practised on {activity.days.length} days on this device.
          </p>
          <button
            className="primary"
            onClick={() => {
              showLog(false);
              nav(4);
            }}
          >
            Open Quick Exam
          </button>
        </Dialog>
      )}
      {help && (
        <Dialog close={() => show(false)} title="How it works">
          <ol>
            {[
              "Start with the worked example or paste one of your own. The SQL lab supports one column of whole numbers and NULLs.",
              "Edit a mark, add a row or mark a value as missing. Predict all three counts, then run SQLite to compare.",
              "Build two tables. Break just one condition at a time and explain why the result changed.",
              "Save the note, apply your rule to a new problem and return in 48 hours for another check.",
              "In Binary search, compare two algorithms on the same list. Find a target that succeeds and another that gets missed.",
            ].map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ol>
          <p className="small">
            Lab notes stay in this browser. Session-only mode in Notebook
            applies to new SQL notes. Sources and practice days save separately.
            Use fictional examples.
          </p>
          <button className="primary" onClick={() => show(false)}>
            Got it
          </button>
        </Dialog>
      )}
      <FollowupDialog/>
    </SearchEvidenceContext.Provider>
    </LearningContext.Provider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
