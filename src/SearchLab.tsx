import { ConfidencePicker, useConfidence, useIdeas, NextIdea } from "./Revisit";
import { SaveTrace } from "./SearchEvidence";
import { useState } from "react";
import {
  Binary,
  ListOrdered,
  RotateCcw,
  CircleCheck,
  Lightbulb,
  Play,
  Circle,
  Search,
} from "lucide-react";
import { ascending, describeStep, readArray, trace } from "./searchLogic";
import type { SearchStep } from "./searchLogic";
import "./search.css";

const sample = "1, 9, 3, 5";
const reasons = [
  "The target is known to occur somewhere in the array.",
  "The values run in nondecreasing order, so comparisons rule out an entire side.",
  "An earlier search on this array succeeded.",
];

function TraceRow({
  values,
  steps,
  tick,
  target,
  binary,
}: {
  values: number[];
  steps: SearchStep[];
  tick: number;
  target: number;
  binary: boolean;
}) {
  const step = steps[Math.min(tick, steps.length) - 1];
  const finished = tick >= steps.length;
  const found = step?.action === "hit";
  const label = binary ? "Binary search" : "Linear search";
  const description = step
    ? describeStep(values, step, target)
    : binary
      ? "Start in the middle. For two middle cells, pick the left one."
      : "Start at index 0 and check each cell in order.";
  const status = !tick
    ? "Ready"
    : finished
      ? found
        ? "Found"
        : "Missed"
      : "Searching";
  return (
    <div className="searchlab-row">
      <div className="searchlab-line">
        <h3>
          {binary ? <Binary size={20} /> : <Search size={19} />} {label}
        </h3>
        <span
          className={
            "searchlab-label " +
            (finished ? (found ? "searchlab-green" : "searchlab-red") : "")
          }
        >
          {status}
        </span>
      </div>
      <div
        className="searchlab-cells"
        role="list"
        aria-label={label + " array"}
      >
        {values.map((v, i) => {
          const discarded =
            step &&
            (i < step.low ||
              i > step.high ||
              (step.action === "left"
                ? i > step.index
                : step.action !== "hit" && i < step.index));
          const current = i === step?.index;
          const state = current
            ? found
              ? "found"
              : "probe"
            : discarded
              ? "discarded"
              : "open";
          return (
            <span
              key={i}
              className={"searchlab-cell searchlab-" + state}
              role="listitem"
              aria-label={"Index " + i + ", value " + v + ", " + state}
            >
              <b>{v}</b>
              <small>{i}</small>
            </span>
          );
        })}
      </div>
      <p>
        {description}
        {finished && !found ? " Search ended without a match." : ""}
      </p>
    </div>
  );
}

function Experiment({ values,assisted,remember }: {
  values:number[]; assisted:Set<string>; remember:(problem:string)=>void;
}) {
  const learning=useIdeas();
  const [confidence,rate,forecast]=useConfidence();
  const [reasonConfidence,rateReason,reasonRating]=useConfidence();
  const targets = [...new Set(values)];
  const [target, setTarget] = useState(
    values[Math.floor((values.length - 1) / 2)],
  );
  const [prediction, predict] = useState<boolean | null>(null);
  const [tick, setTick] = useState(0);
  const [hint, showHint] = useState(false);
  const problem=values.join(",")+"|"+target;
  const usedHelp=assisted.has(problem);
  const [reason, chooseReason] = useState<number | null>(null);
  const [evidence, setEvidence] = useState<{ hit?: number; miss?: number }>({});
  const binary = trace(values, target, "binary");
  const linear = trace(values, target, "linear");
  const found = binary.at(-1)?.action === "hit";
  const total = Math.max(binary.length, linear.length);
  const done = tick === total;
  const both = evidence.hit !== undefined && evidence.miss !== undefined;
  const hasMiss = targets.some(
    (n) => trace(values, n, "binary").at(-1)?.action !== "hit",
  );
  const missedAt = !found
    ? binary.findIndex((step) => {
        const remaining =
          step.action === "left"
            ? values.slice(step.low, step.index)
            : values.slice(step.index + 1, step.high + 1);
        return !remaining.includes(target);
      })
    : -1;

  function startAgain(next: number) {
    setTick(0);
    setTarget(next);
    predict(null);
    rate("");
    showHint(false);
  }
  function advance(next: number) {
    setTick(next);
    if (next === total)
      setEvidence((prev) => ({ ...prev, [found ? "hit" : "miss"]: target }));
  }

  return (
    <>
      {tick===0 && <ConfidencePicker forecast={forecast} value={confidence} onChange={rate}/>}
      {usedHelp && !hint && tick===0 && <small>Hint used on this array and target. This attempt counts as supported practice.</small>}
      <div className="searchlab-setup">
        <div className="searchlab-inputs">
          <div
            className="searchlab-group"
            role="group"
            aria-label="Select a target"
          >
            <strong>Choose a target</strong>
            <div className="searchlab-choices">
              {targets.map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={target === n}
                  onClick={() => n !== target && startAgain(n)}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <div
            className="searchlab-group"
            role="group"
            aria-label="Predict the binary search result"
          >
            <strong>Will binary search find {target}?</strong>
            <div className="searchlab-choices">
              {[true, false].map((choice) => (
                <button
                  type="button"
                  key={String(choice)}
                  disabled={tick > 0}
                  aria-pressed={prediction === choice}
                  onClick={() => predict(choice)}
                >
                  {choice ? "Found" : "Missed"}
                </button>
              ))}
            </div>
          </div>
        </div>
        {tick === 0 ? (
          <button
            type="button"
            className="searchlab-primary"
            disabled={prediction === null}
            onClick={() => {
              learning?.record("search/binary","Binary search",prediction===found,forecast,usedHelp);
              advance(1);
            }}
          >
            <Play size={16} /> Start trace
          </button>
        ) : (
          <button type="button" onClick={() => startAgain(target)}>
            <RotateCcw size={16} /> New prediction
          </button>
        )}
      </div>
      <div className="searchlab-trace">
        <div className="searchlab-toolbar">
          <div role="status">
            {tick
              ? "Step " + tick + " of " + total + " · Target " + target
              : "Predict first to unlock the trace."}
          </div>
          {tick > 0 && (
            <div className="searchlab-tools">
              <button
                type="button"
                disabled={tick <= 1}
                onClick={() => advance(tick - 1)}
              >
                Back
              </button>
              {done ? (
                <button type="button" onClick={() => advance(1)}>
                  Replay
                </button>
              ) : (
                <button
                  type="button"
                  className="searchlab-primary"
                  onClick={() => advance(tick + 1)}
                >
                  Next step
                </button>
              )}
            </div>
          )}
        </div>
        <div className="searchlab-comparison" aria-live="polite">
          <TraceRow
            values={values}
            steps={binary}
            tick={tick}
            target={target}
            binary
          />
          <TraceRow
            values={values}
            steps={linear}
            tick={tick}
            target={target}
            binary={false}
          />
        </div>
        {done && (
          <div className="searchlab-verdict" role="status">
            <strong>
              {prediction === found
                ? "Your prediction matched."
                : "Your prediction differed."}
            </strong>{" "}
            {found
              ? "Binary search found " +
                target +
                " in " +
                binary.length +
                (binary.length === 1 ? " comparison." : " comparisons.")
              : "At step " +
                (missedAt + 1) +
                ", binary search discarded the side containing " +
                target +
                ". Linear search reached it at index " +
                values.indexOf(target) +
                "."}
          </div>
        )}
      </div>
      {done && <NextIdea skill="search/binary" confidence={confidence} correct={prediction===found} helped={usedHelp}/>}
      <div className="searchlab-mission">
        <div className="searchlab-line">
          <h3>Two outcomes, one array</h3>
          <div className="searchlab-evidence">
            {(["hit", "miss"] as const).map((type) => (
              <span key={type}>
                {evidence[type] !== undefined ? (
                  <CircleCheck size={17} />
                ) : (
                  <Circle size={17} />
                )}
                {type === "hit" ? "Found" : "Missed"} {evidence[type] ?? ""}
              </span>
            ))}
          </div>
        </div>
        {both ? (
          <>
            <p>
              Binary search found {evidence.hit} and missed {evidence.miss}.
              What makes it safe to discard one side in this version of binary
              search?
            </p>
            {reason===null && <ConfidencePicker forecast={reasonRating} value={reasonConfidence} onChange={rateReason}/>}
            <div
              className="searchlab-reasons"
              role="group"
              aria-label="Explain your evidence"
            >
              {reasons.map((r, i) => (
                <button
                  type="button"
                  key={r}
                  aria-pressed={reason === i}
                  onClick={() => {
                    if(reason===null) learning?.record("search/binary","Binary search",i===1,reasonRating);
                    chooseReason(i);
                    if(reason!==null || !learning) window.dispatchEvent(
                      new CustomEvent("practice", {
                        detail: { topic: "search", skill:"binary", correct: i === 1 },
                      }),
                    );
                  }}
                >
                  {r}
                </button>
              ))}
            </div>
            {reason === 1 && <SaveTrace values={values} hit={evidence.hit!} miss={evidence.miss!}
              explanation={reasons[reason]}/>}
            {reason !== null && (
              <p role="status" className="searchlab-feedback">
                {reason === 1
                  ? "Challenge complete. With ascending values, everything to the right of a midpoint above the target must also exceed the target. The reverse holds on the left."
                  : "Try again. The target was present in both trials, yet one search discarded it. What does the comparison tell us about its neighbors?"}
              </p>
            )}
          </>
        ) : (
          <>
            <p>
              {ascending(values)
                ? "This array is sorted. Move a large value toward the beginning to build a case where binary search can miss a value."
                : done && !hasMiss
                  ? "All distinct targets in this particular array can be found. Try three or more distinct values and move the largest one into the middle."
                  : "Keep this unsorted array and finish two traces. Choose a target that binary search finds and another that it misses."}
            </p>
            <button
              type="button"
              className="searchlab-hint"
              aria-expanded={hint}
              onClick={() => {remember(problem);showHint(!hint);}}
            >
              <Lightbulb size={16} />
              {hint ? "Hide hint" : "Show hint"}
            </button>
            {hint && (
              <p className="searchlab-feedback">
                The middle cell always works as a target. For a miss, put a
                smaller number to its right and try searching for that number.
                Avoid repeated values while testing.
              </p>
            )}
          </>
        )}
      </div>
    </>
  );
}

function loadHints(key:string) {
  try {
    const saved:unknown=JSON.parse(window.sessionStorage.getItem(key)??"[]");
    if(Array.isArray(saved)) return new Set<string>(saved.filter(v=>typeof v==="string"));
  } catch { /* Without session storage, retain help in the mounted lab. */ }
  return new Set<string>();
}
export default function SearchLab({hintKey="guest.exception3.searchHints"}:{hintKey?:string}) {
  const [assisted,setAssisted]=useState(()=>loadHints(hintKey));
  function remember(problem:string) {
    const next=new Set(assisted).add(problem);
    setAssisted(next);
    try {window.sessionStorage.setItem(hintKey,JSON.stringify([...next]));}
    catch { /* The in-memory record still applies until reload. */ }
  }
  const [draft, setDraft] = useState(sample);
  const [version, setVersion] = useState(0);
  const values = readArray(draft);
  return (
    <section className="searchlab-shell" aria-labelledby="search-title">
      <div className="searchlab-header">
        <div>
          <h1 id="search-title">Binary search</h1>
          <p>Can one successful search hide a broken assumption?</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setDraft(sample);
            setVersion((v) => v + 1);
          }}
        >
          <RotateCcw size={16} /> Reset lab
        </button>
      </div>
      <div className="searchlab-panel">
        <div className="searchlab-line">
          <label htmlFor="search-values">Array values</label>
          {values && (
            <span className="searchlab-label">
              {ascending(values) ? "Sorted" : "Unsorted"}
            </span>
          )}
        </div>
        <div className="searchlab-editor">
          <input
            id="search-values"
            aria-describedby="search-helper"
            aria-invalid={!values}
            value={draft}
            maxLength={64}
            onChange={(e) => setDraft(e.target.value)}
            autoComplete="off"
            spellCheck={false}
          />
          <button
            type="button"
            disabled={!values || ascending(values)}
            onClick={() =>
              values && setDraft([...values].sort((a, b) => a - b).join(", "))
            }
          >
            <ListOrdered size={17} /> Sort values
          </button>
        </div>
        <p className="searchlab-helper" id="search-helper" role="status">
          {values
            ? "Use 3–8 comma-separated integers from −99 to 99. Editing the array restarts this challenge."
            : "Enter 3–8 integers from −99 to 99, with commas between them."}
        </p>
        {values && (
          <Experiment key={version + ":" + values.join(",")} values={values} assisted={assisted} remember={remember} />
        )}
      </div>
    </section>
  );
}
