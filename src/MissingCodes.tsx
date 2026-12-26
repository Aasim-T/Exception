import { ConfidencePicker, useConfidence, useIdeas, NextIdea } from "./Revisit";
import { useState } from "react";
import { Download, Lightbulb, ScanSearch } from "lucide-react";
import { runSQL, type Cell } from "./engine";
import { listing } from "./model";
import "./missing.css";

const codes = [0, 14, 23, 36, null];
const claims = ["Yes, exactly two", "No, it must be fewer", "We need more evidence"];
const measures = ["COUNT(*)", "COUNT(code)", "COUNT(DISTINCT code)"];

type Log = { rows: Cell[]; missing: number };

function makeCase() {
  const distinct = 4 + Math.floor(Math.random() * 3);
  const recorded = distinct + 1 + Math.floor(Math.random() * 3);
  return { total: recorded + Math.floor(Math.random() * 4), recorded, distinct };
}

function Investigation() {
  const [choice, choose] = useState("");
  const learning=useIdeas();
  const [certainty,rate,claimRating]=useConfidence();
  const [parcelConfidence,rateParcel,parcelRating]=useConfidence();
  const [rows, edit] = useState<Cell[]>([0, 14, 23, 36, null, null]);
  const [logs, save] = useState<Log[]>([]);
  const [feedback, explain] = useState("");
  const [busy, wait] = useState(false);
  const [hint, showHint] = useState(false);
  const [measure, select] = useState("");
  const [task, setTask] = useState(makeCase);
  const [result, setResult] = useState<number | null>(null);
  const solved = result === task.total - task.recorded;
  const proved = logs.length >= 2;
  const ready = measure === measures[1];

  async function check() {
    wait(true);
    try {
      const [total, recorded, distinct] = await runSQL(rows);
      const missing = total - recorded;
      if (distinct !== 4) {
        explain("SQLite found " + distinct + " distinct codes. Include all four codes. Zero counts as a code.");
      } else if (logs.some(log => log.missing === missing)) {
        explain("That log fits, but you already have that missing count. Try changing a repeat into NULL or the reverse.");
      } else {
        save([...logs, { rows, missing }]);
        explain(logs.length ? "Both logs fit. The number of missing codes can change." :
          "Now keep four distinct codes and change the number of missing entries.");
      }
    } catch {
      explain("SQLite could not run. Check your connection and retry. Your log is still here.");
    } finally {
      wait(false);
    }
  }

  const record = [
    "Exception | The Missing Codes | Practice record",
    "Six jobs, four distinct codes. Must exactly two codes be missing?",
    "First response: " + choice, "Confidence: " + (certainty || "Skipped"), "Parcel confidence: " + (parcelConfidence || "Skipped"),
    "Hint opened: " + (hint ? "yes" : "no"),
    ...logs.map(log => listing(log.rows) + " | missing: " + log.missing),
    "Measurement selected: " + measure,
    "Parcel check: " + task.total + " parcels, " + task.recorded + " recorded, " + task.distinct + " distinct.",
    "My answer: " + result + " | Missing: " + (task.total - task.recorded),
    "Practice only. This record does not establish unaided retention.",
  ].join("\n");

  return (
    <div className="mc-body">
      <h3>Can you trust the lab report?</h3>
      <p>A college lab logged six 3D print jobs with four distinct project codes. The assistant says exactly two jobs have no code. Does that follow?</p>
      {!choice ? (
        <>
          <ConfidencePicker forecast={claimRating} value={certainty} onChange={rate}/>
          <div className="mc-actions">
            {claims.map(c => <button key={c} className="secondary" onClick={() => {learning?.record("sql/missing-codes","Missing Codes",c===claims[2],claimRating);choose(c);}}>{c}</button>)}
          </div>
        </>
      ) : (
        <>
          <p>First response · <b>{choice}</b></p>
          <h3>Build two possible logs</h3>
          <p>Keep all four codes. Make the two logs disagree about the number of missing entries. A zero is a real code. NULL means missing.</p>
          {!proved && (
            <>
              <div className="mc-jobs">
                {rows.map((v, i) => (
                  <label key={i}>Job {i+1}
                    <select value={v ?? "NULL"} disabled={busy} onChange={e => {
                      const value = e.target.value;
                      edit(rows.map((n,j) => i === j ? (value === "NULL" ? null : Number(value)) : n));
                      explain("");
                    }}>
                      {codes.map(c => <option key={c ?? "NULL"}>{c ?? "NULL"}</option>)}
                    </select>
                  </label>
                ))}
              </div>
              <div className="mc-actions">
                <button className="primary" disabled={busy} onClick={check}>{busy ? "Checking…" : "Check log with SQLite"}</button>
                {!hint && <button onClick={() => showHint(true)}><Lightbulb /> Hint</button>}
              </div>
              {hint && <p>Keep the first four jobs as 0, 14, 23 and 36. Try replacing one of the last two entries with a repeated code.</p>}
            </>
          )}
          <div role="status">
            {logs.map(log => <div className="mc-log" key={log.missing}>
              <code>{listing(log.rows)}</code> <b>{log.missing} missing</b>
            </div>)}
            {feedback && <p>{feedback}</p>}
          </div>
        </>
      )}
      {proved && (
        <>
          <p>{choice === claims[2] ? "Your first answer holds up. " : "The two logs challenge your first answer. "}Six minus four counts both missing entries and extra copies of recorded codes. Zero, one or two codes could be missing.</p>
          <h3>Which extra measurement settles the question?</h3>
          <div className="mc-actions">
            {measures.map(m => <button key={m} className="secondary" aria-pressed={measure === m}
              disabled={ready} onClick={() => {if(!measure)learning?.record("sql/missing-codes","Missing Codes",m===measures[1],"",hint);select(m);}}>{m}</button>)}
          </div>
          <p role="status">{!measure ? "" : ready
            ? "COUNT(code) counts every recorded code, including repeats. Subtract it from the total number of jobs."
            : measure === measures[0] ? "You already know there are six jobs. Which count skips NULL?"
            : "Both logs have four distinct codes. Which count keeps repeats?"}</p>
        </>
      )}
      {ready && (
        <>
          <h3>Try it on a parcel register</h3>
          <p>Of {task.total} parcels, {task.recorded} have a recorded locker number. There are {task.distinct} distinct locker numbers. How many parcels lack a locker number?</p>
          {result===null && <ConfidencePicker forecast={parcelRating} value={parcelConfidence} onChange={rateParcel}/>}
          {result === null ? (
            <form className="mc-actions" onSubmit={event => {
              event.preventDefault();
              const value = Number(new FormData(event.currentTarget).get("missing"));
              learning?.record("sql/missing-codes","Missing Codes",value===task.total-task.recorded,parcelRating);
              setResult(value);
              if(!learning) window.dispatchEvent(new CustomEvent("practice", {detail: {
                topic: "sql", skill: "missing-codes", correct: value === task.total - task.recorded,
              }}));
            }}>
              <label>Missing numbers <input name="missing" inputMode="numeric" required pattern="[0-9]{1,2}" maxLength={2} /></label>
              <button className="primary">Check answer</button>
            </form>
          ) : (
            <>
              <p role="status">{solved ? "Correct." : "You entered " + result + "."} Subtract the recorded entries, including repeated numbers. {task.total} − {task.recorded} = {task.total - task.recorded} missing.</p>
              <NextIdea skill="sql/missing-codes" confidence={parcelConfidence} correct={solved}/>
              <div className="mc-actions">
                <button className="secondary" onClick={() => {
                  let next = makeCase();
                  if (next.total === task.total && next.recorded === task.recorded && next.distinct === task.distinct)
                    next = { ...next, total: next.total + 1 };
                  setTask(next);
                  rateParcel("");
                  setResult(null);
                }}>Try another case</button>
                <a download="exception-missing-codes.txt" href={"data:text/plain;charset=utf-8," + encodeURIComponent(record)}><Download size={17} /> Save practice record</a>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

export default function MissingCodes() {
  const [version, reset] = useState(0);
  return (
    <details className="mc-panel">
      <summary><ScanSearch /> The Missing Codes <span>Optional SQL investigation</span></summary>
      <Investigation key={version} />
      <button className="textBtn" onClick={() => reset(v => v+1)}>Restart investigation</button>
    </details>
  );
}
