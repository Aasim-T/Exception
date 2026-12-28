import { useState as use } from "react";
import { FileUp, Trash2, Files } from "lucide-react";
import type { Material, MaterialEdit } from "./study";
import type { Citation } from "./model";
import EvidenceSearch from "./EvidenceSearch";
import Tutor from "./Tutor";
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
  testExample,
  save,
  ai,
  exam,
  edit,
}: {
  list: Material[];
  testExample:(passage:Citation)=>void;
  save: (action: MaterialEdit) => void;
  ai: boolean;
  exam: () => void;
  edit: () => void;
}) {
  const [title, name] = use(""),
    [draft, fill] = use(""),
    [kind, type] = use<Material["kind"]>("Paper"),
    [busy, wait] = use(false),
    [msg, say] = use("");
  // Uploaded documents are immutable by ID. A profile can change in place.
  // Remount only evidence consumers so old results and late replies cannot
  // reappear after selection changes. Keep the import draft in this component.
  const selection = JSON.stringify(list.filter(m => m.active).map(m =>
    m.id === "profile" ? [m.id, m.title, m.text] : m.id
  ));
  return (
    <div className="study">
      <h1>Sources</h1>
      <p>
        Choose what to study. Only selected past papers feed Quick Exam.
        Uploaded documents stay in this browser.
      </p>
      <Tutor key={selection} list={list} ai={ai}/>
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
                  onChange={() => save({ type: "select", id: m.id, active: !m.active })}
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
                      save({ type: "remove", id: m.id });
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
              save({
                type: "add",
                material: {
                  id: crypto.randomUUID(),
                  title: title.trim() || kind + " " + (list.length + 1),
                  kind,
                  active: true,
                  text: draft,
                },
              });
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
        <EvidenceSearch
          key={selection}
          list={list}
          ai={ai}
          reading={busy}
          testExample={testExample}
          exam={exam}
        />
      </div>
    </div>
  );
}
