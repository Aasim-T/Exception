import { useState as use, useRef } from "react";
import { FileUp, Trash2, Search, Files } from "lucide-react";
import { matches, request, type Material } from "./study";
async function extract(f: File) {
  if (f.size > 10 * 1024 * 1024) throw Error("Use a file smaller than 10 MB.");
  if (/\.(md|txt)$/i.test(f.name)) return f.text();
  if (!/\.pdf$/i.test(f.name))
    throw Error("Choose a text PDF, TXT or Markdown document.");
  const pdf = await import("pdfjs-dist");
  pdf.GlobalWorkerOptions.workerSrc = (
    await import("pdfjs-dist/build/pdf.worker.min.mjs?url")
  ).default;
  const doc = await pdf.getDocument({ data: await f.arrayBuffer() }).promise;
  try {
    if (doc.numPages > 60)
      throw Error("Split the document into 60 pages or fewer.");
    const pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const data = await (await doc.getPage(i)).getTextContent();
      pages.push(
        data.items
          .map((x) => ("str" in x ? x.str + (x.hasEOL ? "\n" : " ") : ""))
          .join(""),
      );
    }
    return pages.join("\f");
  } finally {
    await doc.destroy();
  }
}
export default function Sources({
  list,
  save,
  ai,
  exam,
  edit,
}: {
  list: Material[];
  save: (a: Material[]) => void;
  ai: boolean;
  exam: () => void;
  edit: () => void;
}) {
  const [title, name] = use(""),
    [draft, fill] = use(""),
    [kind, type] = use<Material["kind"]>("Paper"),
    [busy, wait] = use(false),
    [msg, say] = use("");
  const [q, ask] = use(""),
    [hits, set] = use<ReturnType<typeof matches>>([]),
    [pos, jump] = use(-1),
    [hint, tell] = use("");
  const [remote, allow] = use(false),
    panel = useRef<HTMLDivElement>(null);
  function reset() {
    set([]);
    jump(-1);
    tell("");
  }
  function change(next: Material[]) {
    save(next);
    reset();
  }
  const hit = hits[pos],
    page =
      hit && list.find((m) => m.id === hit.id)?.text.split("\f")[hit.page - 1];
  async function search() {
    const local = matches(list, q);
    reset();
    if (!local.length) {
      tell(
        "No matching passage in the selected sources. Try a term from your notes.",
      );
      return;
    }
    if (remote && ai) {
      allow(false);
      wait(true);
      try {
        const { ids } = await requestRank();
        set(ids.map((i: number) => local[i]));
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
    async function requestRank() {
      return request("rank", "POST", { q, excerpts: local.map((x) => x.text) });
    }
  }
  return (
    <div className="study">
      <h1>Sources</h1>
      <p>
        Choose what to study. Only selected past papers feed Quick Exam.
        Uploaded documents stay in this browser.
      </p>
      <div className="sourceGrid">
        <div className="pane">
          <h2>
            <Files /> Your materials
          </h2>
          {list.map((m) => (
            <div className="refRow" key={m.id}>
              <label>
                <input
                  disabled={busy}
                  type="checkbox"
                  checked={m.active}
                  onChange={() =>
                    change(
                      list.map((x) =>
                        x === m ? { ...x, active: !x.active } : x,
                      ),
                    )
                  }
                />
                {m.title} <small>· {m.kind}</small>
              </label>
              {m.id === "profile" ? (
                <button disabled={busy} onClick={edit}>
                  Edit
                </button>
              ) : (
                <button
                  disabled={busy}
                  aria-label={"Remove " + m.title}
                  onClick={() => {
                    if (confirm("Remove this source from your browser?"))
                      change(list.filter((x) => x !== m));
                  }}
                >
                  <Trash2 />
                </button>
              )}
            </div>
          ))}
          <form
            className="fields"
            onSubmit={(e) => {
              e.preventDefault();
              if (!draft.trim()) {
                say(
                  "No text found. Paste a passage or use a PDF with selectable text.",
                );
                return;
              }
              if (draft.length > 300000) {
                say("Please use a section under 300,000 characters.");
                return;
              }
              if (list.some((m) => m.text.trim() === draft.trim())) {
                say("This text is already in your sources.");
                return;
              }
              change([
                ...list,
                {
                  id: crypto.randomUUID(),
                  title: title.trim() || kind + " " + (list.length + 1),
                  kind,
                  active: true,
                  text: draft,
                },
              ]);
              say("Source added.");
              fill("");
              name("");
            }}
          >
            <label>
              Source type
              <select
                value={kind}
                onChange={(e) => type(e.target.value as Material["kind"])}
              >
                <option value="Paper">Past paper</option>
                <option>Notes</option>
                <option>Syllabus</option>
              </select>
            </label>
            <label>
              Title
              <input
                maxLength={90}
                disabled={busy}
                value={title}
                placeholder="e.g. DBMS, May 2025"
                onChange={(e) => name(e.target.value)}
              />
            </label>
            <label>
              Paste text or choose a file
              <textarea
                rows={5}
                disabled={busy}
                value={draft}
                onChange={(e) => fill(e.target.value)}
                placeholder="Compare COUNT(*) with COUNT(mark)…"
              />
            </label>
            <label className="upload">
              <FileUp size={18} /> PDF, TXT or MD
              <input
                disabled={busy}
                type="file"
                accept=".pdf,.txt,.md"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  e.target.value = "";
                  if (!f) return;
                  wait(true);
                  say("Reading document…");
                  fill("");
                  try {
                    const value = await extract(f);
                    name(f.name.slice(0, 90));
                    fill(value);
                    say(
                      value.trim()
                        ? "Check the extracted text, then add your source."
                        : "No selectable text. Paste the text instead.",
                    );
                  } catch (err) {
                    say(
                      err instanceof Error
                        ? err.message
                        : "Could not read file.",
                    );
                  } finally {
                    wait(false);
                  }
                }}
              />
            </label>
            <small>
              Up to 10 MB, 60 pages or 300,000 characters per file. Use material
              you may share. Remove personal identifiers.
            </small>
            {msg && <p role="status">{msg}</p>}
            <button className="primary" disabled={busy}>
              Add source
            </button>
          </form>
        </div>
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
                Use Gemini to rank matches for this search. This sends your
                question and up to eight excerpts to Google. Avoid private
                material.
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
          {hits.map((x, i) => (
            <div className="excerpt" key={i}>
              <p>{x.text}</p>
              <button
                onClick={() => {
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
          {page && (
            <div ref={panel} className="passage">
              <b>
                {hit.title} · p. {hit.page}
              </b>
              <p>
                {page.slice(Math.max(0, hit.offset - 350), hit.offset)}
                <mark>{hit.text}</mark>
                {page.slice(
                  hit.offset + hit.text.length,
                  hit.offset + hit.text.length + 350,
                )}
              </p>
            </div>
          )}
          <button onClick={exam} className="secondary">
            Review in Quick Exam
          </button>
        </div>
      </div>
    </div>
  );
}
