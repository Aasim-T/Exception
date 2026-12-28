import { useState as use, useRef } from "react";
import { Search } from "lucide-react";
import { matches, request, type Material } from "./study";
import { guidance, verifiedPassages, type Passage } from "./sourceGuide";
import type { Citation } from "./model";
import { parseSource } from "./engine";

type Props = {
  list: Material[];
  ai: boolean;
  reading: boolean;
  testExample: (passage: Citation) => void;
  exam: () => void;
};

export default function EvidenceSearch({ list, ai, reading, testExample, exam }: Props) {
  const [ranking, wait] = use(false);
  const busy = reading || ranking;
  const [q, ask] = use(""),
    [hits, set] = use<ReturnType<typeof matches>>([]),
    [pos, jump] = use(-1),
    [hint, tell] = use("");
  const [pending,review]=use<Passage[]>([]);
  const [steps,guide]=use(0);
  const [remote, allow] = use(false),
    panel = useRef<HTMLDivElement>(null);
  function reset() {
    review([]);
    guide(0);
    allow(false);
    set([]);
    jump(-1);
    tell("");
  }
  const hit = hits[pos],
    page =
      hit && list.find((m) => m.id === hit.id)?.text.split("\f")[hit.page - 1];
  async function search(approved?:Passage[], send = false) {
    const local = approved ?? matches(list, q);
    reset();
    if (!local.length) {
      tell(
        "No matching passage in the selected sources. Try a term from your notes.",
      );
      return;
    }
    if (remote && ai && !approved) {
      review(local);
      tell("Check the passages below before sending them. Remove anything private.");
      return;
    }
    if (send && approved && ai && approved.length) {
      wait(true);
      try {
        const { ids } = await request("rank","POST",{q,excerpts:approved.map(x=>x.text)});
        set(verifiedPassages(approved,ids));
        tell(
          ids.length
            ? "Gemini selected these excerpts. Check each reference."
            : "No relevant excerpts found.",
        );
        return;
      } catch {
        tell("AI ranking unavailable. Showing local keyword matches.");
      } finally {
        wait(false);
      }
    } else tell("Matching passages from selected sources");
    set(local.slice(0, 4));
  }
  return (
    <div className="pane">
      <h2>
        <Search /> Find evidence
      </h2>
      <form
        className="fields"
        onSubmit={(e) => {
          e.preventDefault();
          search();
        }}
      >
        <label>
          Question or keywords
          <input
            disabled={busy}
            maxLength={300}
            required
            value={q}
            placeholder="How does COUNT handle NULL?"
            onChange={(e) => {
              ask(e.target.value);
              reset();
            }}
          />
        </label>
        {ai ? (
          <label>
            <input
              type="checkbox"
              disabled={busy}
              checked={remote}
              onChange={() => allow(!remote)}
            />{" "}
            Preview up to eight excerpts for Gemini ranking. You choose what to send to Google after searching.
          </label>
        ) : (
          <small>
            Local keyword search. Open a reference to see the exact text.
          </small>
        )}
        <button className="primary" disabled={busy}>
          Search selected sources
        </button>
      </form>
      <p role="status">{hint}</p>
      {!!pending.length && <div className="idea-panel">
        <h3>Review before sharing</h3>
        <p>Question · {q}</p>
        {pending.map((x,i)=><div key={i} className="excerpt"><p>{x.text}</p>
          <button onClick={()=>{review(pending.filter(y=>y!==x));if(pending.length===1)tell("No excerpts selected. Nothing was sent.");}}>Remove excerpt {i+1}</button></div>)}
        <div className="idea-actions">
          <button className="primary" onClick={()=>search(pending, true)}>Send question and {pending.length} {pending.length===1?"excerpt":"excerpts"} to Google</button>
          <button onClick={()=>search(pending)}>Keep this search local</button>
        </div>
      </div>}
      {hits.map((x, i) => (
        <div className="excerpt" key={i}>
          <p>{x.text}</p>
          <button
            onClick={() => {
              guide(0);
              jump(i);
              requestAnimationFrame(() =>
                panel.current?.scrollIntoView({ block: "center" }),
              );
            }}
          >
            [{i + 1}] {x.title} · p. {x.page}
          </button>
        </div>
      ))}
      {page && hit && (
        <div ref={panel} className="passage">
          <b>
            [{pos+1}] {hit.title} · p. {hit.page}
          </b>
          <p>
            {page.slice(Math.max(0, hit.offset - 350), hit.offset)}
            <mark>{hit.text}</mark>
            {page.slice(
              hit.offset + hit.text.length,
              hit.offset + hit.text.length + 350,
            )}
          </p>
          <div className="source-guide">
            <h3>Study this passage</h3>
            <p>Try answering in your own words. Check the highlighted evidence in [{pos+1}].</p>
            {guidance(hit.text).slice(0,steps).map((s,i)=><p key={i}>{i+1}. {s}</p>)}
            <div className="idea-actions">
              {steps<3 && <button className="secondary" onClick={()=>guide(steps+1)}>{steps?"Next hint":"Give me a hint"}</button>}
              {!("error" in parseSource(hit.text)) && <button className="primary" onClick={()=>{
                const {id,title,page,offset,text}=hit;
                testExample({id,title,page,offset,text});
              }}>Test this example in SQL</button>}
              <button onClick={()=>{set(hits.filter(x=>x!==hit));jump(-1);tell("Reference removed from these results. Try a more specific question if needed.");}}>This passage doesn’t help</button>
            </div>
          </div>
        </div>
      )}
      <button onClick={exam} className="secondary">
        Review in Quick Exam
      </button>
    </div>
  );
}
