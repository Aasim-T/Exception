import { useState as use } from "react";
import {
  AlarmClock,
  CalendarDays,
  Database,
  ListTree,
  BookOpen,
  FilePlus2,
  Check,
} from "lucide-react";
import { blank, type Profile, type Session } from "./study";
function Badge({ plan = false }) {
  return (
    <svg viewBox="0 0 190 180" className="mascot" aria-hidden="true">
      <ellipse
        cx="96"
        cy="158"
        rx="61"
        ry="8"
        fill={plan ? "#a1dcd1" : "#c1b4fb"}
      />
      <g
        stroke="#242141"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {plan ? (
          <g transform="rotate(9 95 92)">
            <path
              d="M92 65Q44 67 51 22Q94 19 92 65M93 58Q97 6 137 15Q140 59 93 58"
              fill="#5ed193"
            />
            <path d="M93 71V55L69 38M93 57L119 33" fill="none" />
            <rect
              x="35"
              y="69"
              width="123"
              height="72"
              rx="14"
              fill="#28b699"
            />
            <path
              d="M95 70Q71 46 32 59V128Q72 116 95 138Q117 118 156 128V59Q117 47 95 70Z"
              fill="#fffdf4"
            />
            <path d="M95 70V83M95 120V135" stroke="#a6b8b5" />
            <path d="M136 54V80L127 73L119 80V55Z" fill="#ff9d57" />
          </g>
        ) : (
          <g transform="rotate(-13 95 93)">
            <path
              d="M94 44V21M80 21H108M57 61L39 42M132 61L150 42"
              fill="none"
            />
            <path
              d="M21 54Q7 21 52 17Q67 17 69 28Z M121 28Q156 1 171 46L168 54Z"
              fill="#ffb164"
            />
            <path d="M62 129L48 150M124 129L139 150" strokeWidth="10" />
            <circle cx="95" cy="92" r="59" fill="#ff884f" />
            <circle cx="95" cy="92" r="47" fill="#fff5df" />
            <path d="M95 56V66L110 60" fill="none" />
          </g>
        )}
        <g
          className="smiley"
          transform={plan ? "rotate(9 95 100)" : "rotate(-13 95 93)"}
        >
          <path d="M73 87v8m44-8v8" strokeWidth="8" />
          <path d="M86 104Q95 117 104 104" fill="none" />
          <path d="M60 100h7m57 0h7" stroke="#ff987e" strokeWidth="6" />
        </g>
        <path
          d="M14 92l-8 -4m9 15l-9 3m161-37 9-8m-6 20 12-1"
          stroke={plan ? "#078272" : "#7856e6"}
        />
      </g>
    </svg>
  );
}
type Go = (page: number) => void;
export function Home({
  go,
  p,
  active,
  due,
  weak,
}: {
  go: Go;
  p: Profile;
  active: boolean;
  due: number;
  weak: string[];
}) {
  return (
    <div className="study front">
      <div className="intro">
        <h1>
          {p.name
            ? p.name + ", how do you want to study?"
            : "How do you want to study?"}
        </h1>
        <p>
          {active
            ? "Practice logged for today. Try a different example to see if your rule holds."
            : p.course || "Computer science"}
          {!active && " · SQL counts and binary search"}
        </p>
      </div>
      <div className="paths">
        <section>
          <Badge />
          <div className="kicker">
            <AlarmClock /> 5–60 minutes
          </div>
          <h2>Quick Exam</h2>
          <p>Find recurring topics in past papers and try a short test.</p>
          <button className="primary" onClick={() => go(4)}>
            Start revision
          </button>
        </section>
        <section>
          <Badge plan />
          <div className="kicker">
            <CalendarDays /> {p.days} {p.days === 1 ? "day" : "days"} ·{" "}
            {p.minutes} min/day
          </div>
          <h2>Effective Learner</h2>
          <p>Build a daily plan with guided practice, videos and breaks.</p>
          <button className="primary" onClick={() => go(5)}>
            Plan my study
          </button>
        </section>
      </div>
      <div className="between labHeading">
        <h2>Explore the labs</h2>
        <button onClick={() => go(6)}>
          <FilePlus2 /> Add sources
        </button>
      </div>
      <div className="labLinks">
        {(
          [
            [
              Database,
              "SQL counts",
              "Three counts agree. Can you make just one change?",
            ],
            [
              ListTree,
              "Binary search",
              "Can a search miss a number that’s right there?",
            ],
          ] as const
        ).map(([I, title, desc], i) => (
          <button key={i} onClick={() => go(i)}>
            <span>
              <I />
            </span>
            <div>
              {title}
              <p>{desc}</p>
              {weak.includes(i ? "search" : "sql") && (
                <small>Worth another try</small>
              )}
            </div>
          </button>
        ))}
      </div>
      {due > 0 && (
        <button className="secondary" onClick={() => go(2)}>
          <BookOpen /> {due} due for review
        </button>
      )}
    </div>
  );
}
export function ProfileForm({
  s,
  initial,
  save,
  erase,
}: {
  s: Session;
  initial: Profile | null;
  save: (p: Profile) => Promise<void>;
  erase: () => Promise<void>;
}) {
  const [error, say] = use(""),
    [busy, wait] = use(false);
  const p = initial || blank;
  async function run(action: () => Promise<void>) {
    wait(true);
    try {
      await action();
    } catch {
      say(
        "Could not update the profile. Check your connection or browser storage and try again.",
      );
    } finally {
      wait(false);
    }
  }
  return (
    <form
      className="fields"
      onSubmit={(e) => {
        e.preventDefault();
        const v = Object.fromEntries(
          new FormData(e.currentTarget).entries(),
        ) as Record<keyof Profile, string>;
        run(() =>
          save({ ...v, days: Number(v.days), minutes: Number(v.minutes) }),
        );
      }}
    >
      <p>
        {s.signedIn
          ? "Signed in with ChatGPT. Saving shares these fields with Exception for your own study profile."
          : "Local preview. This profile stays on this device."}{" "}
        Use a nickname. Personal fields are optional. Leave out IDs and private
        records.
      </p>
      <div className="pairs">
        {(
          [
            ["name", "Nickname", 36],
            ["course", "Course or semester", 60],
            ["college", "College", 90],
            ["score", "Latest score (%)", 5],
            ["slot", "Usual study time", 40],
            ["days", "Study days", 2],
            ["minutes", "Minutes per day", 3],
          ] as const
        ).map(([k, label, n]) => (
          <label key={k}>
            {label}
            <input
              name={k}
              maxLength={n}
              defaultValue={p[k]}
              {...(k === "days" || k === "minutes" || k === "score"
                ? {
                    type: "number",
                    required: k !== "score",
                    step: k === "score" ? 0.01 : 1,
                    min: k === "score" ? 0 : k === "days" ? 1 : 5,
                    max: k === "score" ? 100 : k === "days" ? 30 : 180,
                  }
                : {})}
            />
          </label>
        ))}
      </div>
      <label>
        College syllabus
        <textarea
          name="syllabus"
          maxLength={8000}
          rows={3}
          defaultValue={p.syllabus}
          placeholder="Paste a short outline here. Add PDFs in Sources."
        />
      </label>
      <small>
        The syllabus appears in Sources. The plan uses your availability and
        practice answers. Scores are for your reference. Papers, practice
        history and lab notes stay in this browser.
      </small>
      {error && <p role="alert">{error}</p>}
      <button className="primary" disabled={busy || s.error || s.login}>
        <Check /> Save profile
      </button>
      {initial && (
        <button
          type="button"
          disabled={busy}
          onClick={() => {
            if (
              confirm(
                "Delete your profile including syllabus and schedule? Lab notes, uploaded documents and activity will remain on this device.",
              )
            )
              run(erase);
          }}
        >
          Delete profile
        </button>
      )}
      {s.signedIn && (
        <a target="_top" href="/signout-with-chatgpt?return_to=/">
          Sign out
        </a>
      )}
      {s.login && (
        <a target="_top" href="/signin-with-chatgpt?return_to=/">
          Sign in with ChatGPT
        </a>
      )}
    </form>
  );
}
