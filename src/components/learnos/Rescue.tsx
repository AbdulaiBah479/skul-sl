"use client";
import Link from "next/link";
import { useState } from "react";
import { CONCEPTS, PATH, PREREQUISITES } from "@/content/learnos/rescue";
import type { ConceptId } from "@/content/learnos/types";
import * as M from "@/lib/learnos/model";
import { resetDemo, update, useLearn } from "@/lib/learnos/store";
import { toast } from "@/lib/toast";
import LessonBody, { lessonText } from "./LessonBody";
import TimeMachine from "./TimeMachine";
import { mistakeFor } from "@/content/learnos/mistakes";
import Quiz from "./Quiz";
import { Glyph, Pill, Sample, Skeleton, download, useMounted } from "./ui";

const STEPS = ["Detect", "Diagnose", "Find the gap", "Support", "Reinforce", "Verify", "Teacher"];
const AT: Record<M.Phase, number> = { detect: 0, diagnose: 1, report: 2, lesson: 3, practice: 4, verify: 5, mastered: 5, teacher: 6, complete: 6 };

function Stepper({ phase }: { phase: M.Phase }) {
  const at = AT[phase];
  return (
    <ol className="stepper" aria-label="Rescue steps">
      {STEPS.map((label, i) => {
        // The teacher step is only reached when it is needed, so finishing does not tick it.
        const done = i < at && !(phase === "complete" && i === 6);
        return (
          <li key={label} className={done || (phase === "complete" && i < 6) ? "done" : i === at && phase !== "complete" ? "now" : ""} aria-current={i === at ? "step" : undefined}>
            <i />
            <span>{i + 1}. {label}</span>
          </li>
        );
      })}
    </ol>
  );
}

export function supportSummary(s: M.State, c: ConceptId) {
  const x = CONCEPTS[c];
  const attempted = PATH.filter((id) => CONCEPTS[id].diagnostic.some((q) => s.answers[q.id]) || s.lessons.includes(id));
  return {
    attempted: attempted.map((id) => CONCEPTS[id].name),
    difficulties: PATH.filter((id) => s.answers[CONCEPTS[id].diagnostic[0].id] && M.finding(s, id as ConceptId) !== "secure").map((id) => CONCEPTS[id].name),
    activities: [
      M.diagnosed(s) ? "Completed the diagnostic (8 questions)" : "Diagnostic not finished",
      `Read ${s.lessons.length} lesson${s.lessons.length === 1 ? "" : "s"}`,
      ...s.results.filter((r) => r.id.startsWith("verify-")).map((r) => `${r.title}: ${r.score}/${r.total}`),
    ],
    remaining: M.queue(s).map((id) => CONCEPTS[id].name),
    suggestion: x.teacherTip,
  };
}

export default function Rescue() {
  const s = useLearn();
  const mounted = useMounted();
  const [checking, setChecking] = useState(false);
  if (!mounted) return <Skeleton />;

  const c = s.focus;
  const x = c ? CONCEPTS[c] : null;
  const go = (phase: M.Phase) => update((v) => ({ ...v, phase }));
  const fails = c ? (s.fails[c] ?? 0) : 0;

  let body: React.ReactNode = null;

  if (s.phase === "detect") {
    body = (
      <section className="card rise" aria-labelledby="detect-h">
        <div className="row" style={{ alignItems: "flex-start" }}>
          <span className="avatar" style={{ background: "#fdf1dd", color: "#85500a" }} aria-hidden="true"><Glyph name="alert" /></span>
          <div style={{ flex: 1, minWidth: 220 }}>
            <p className="eyebrow">Step 1 · Detect</p>
            <h2 id="detect-h" style={{ fontSize: "1.3rem", margin: "4px 0 8px" }}>We noticed that you are having difficulty with algebra.</h2>
            <p>Your recent assessment answers show a pattern of mistakes in algebra. This does not say why yet.</p>
          </div>
        </div>
        <div className="scroll" style={{ marginTop: 16 }}>
          <table>
            <thead><tr><th>Recent assessment (sample)</th><th>Algebra questions right</th></tr></thead>
            <tbody>
              <tr><td>Class test, three weeks ago</td><td>3 of 8</td></tr>
              <tr><td>Homework, two weeks ago</td><td>2 of 6</td></tr>
              <tr><td>Class quiz, last week</td><td>1 of 5</td></tr>
            </tbody>
          </table>
        </div>
        <p className="note" style={{ margin: "14px 0" }}><strong>The rule used:</strong> fewer than half right in three assessments in a row on the same topic.</p>
        <button className="btn" onClick={() => go("diagnose")}>Start Learning Rescue <Glyph name="arrow" /></button>
      </section>
    );
  } else if (s.phase === "diagnose") {
    body = (
      <>
        <p className="muted">Eight short questions on the four ideas algebra is built on. It is fine not to know: that is how we find what to teach.</p>
        <Quiz key="diagnose" questions={M.DIAGNOSTIC} answers={s.answers} doneLabel="See my learning gap report" onDone={() => go("report")} />
      </>
    );
  } else if (s.phase === "report") {
    const q = M.queue(s);
    const first = q[0];
    body = (
      <div className="stack">
        <section className="card navy rise">
          <p className="eyebrow">Step 3 · Learning gap report</p>
          <h2 style={{ fontSize: "1.35rem", margin: "6px 0 8px" }}>
            {first && first !== "algebra"
              ? `Your algebra progress may be affected by your understanding of ${CONCEPTS[first].short}.`
              : "We found no missing foundation. Let's work on algebra itself."}
          </h2>
          <p className="muted">This is a possible cause, based on a few answers. A teacher can confirm it.</p>
        </section>
        <TimeMachine s={s} />
        {PREREQUISITES.map((id) => {
          const f = M.finding(s, id);
          return (
            <section key={id} className="card">
              <div className="row between">
                <h3>Concept assessed: {CONCEPTS[id].name}</h3>
                <Pill status={f === "gap" ? "support" : f === "unsure" ? "developing" : "ontrack"} />
              </div>
              <p className="small muted" style={{ margin: "4px 0 10px" }}>
                <strong>Observed:</strong> {M.score(s, CONCEPTS[id].diagnostic)} of 2 right.{" "}
                <strong>Possible cause:</strong> {f === "secure" ? "unlikely to be holding algebra back." : f === "unsure" ? "uncertain; it may be a slip." : "may be holding algebra back."}
              </p>
              <ul className="stack" style={{ gap: 8 }}>
                {CONCEPTS[id].diagnostic.map((dq) => {
                  const a = s.answers[dq.id];
                  return (
                    <li key={dq.id} className={`note ${a.ok ? "good" : "bad"}`}>
                      <strong>{dq.prompt}</strong>
                      <p className="small">Your answer: {M.readable(dq, a.given)} · Correct answer: {M.rightAnswer(dq)}</p>
                      <p className="small">{dq.explain}</p>
                      {!a.ok && mistakeFor(dq.id, a.given) && <p className="hand slip">{mistakeFor(dq.id, a.given)}</p>}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
        <section className="card tint">
          <p className="eyebrow">Recommended next lesson</p>
          <h3 style={{ margin: "4px 0 10px" }}>{CONCEPTS[first].lesson.title}</h3>
          <button className="btn" onClick={() => update((v) => M.startLesson(v, first))}>Start the lesson <Glyph name="arrow" /></button>
        </section>
      </div>
    );
  } else if (s.phase === "lesson" && x && c) {
    body = (
      <div className="stack">
        <p className="eyebrow">Step 4 · Personalised support: {x.name}</p>
        <p className="note">{x.whyItMatters}</p>
        <LessonBody key={c} lesson={x.lesson} />
        <h2>Check your understanding</h2>
        <Quiz
          key={`check-${c}`}
          questions={x.lesson.checks}
          answers={s.answers}
          doneLabel="Start practice"
          onDone={() => update((v) => ({ ...v, phase: "practice", lessons: [...new Set([...v.lessons, c])] }))}
        />
        <button className="btn ghost" onClick={() => { download(`learnos-${c}-notes.txt`, lessonText(x.name, x.lesson)); toast("Lesson notes downloaded."); }}>
          <Glyph name="download" /> Download these notes
        </button>
      </div>
    );
  } else if (s.phase === "practice" && x && c) {
    body = (
      <div className="stack">
        <p className="eyebrow">Step 5 · Reinforce: {x.name}</p>
        {fails > 0 && (
          <p className="note warn" role="status">
            You scored {s.results.find((r) => r.id === `verify-${c}-${fails - 1}`)?.score} of 4. That is all right. A little more practice, then a check with different questions.
          </p>
        )}
        <p className="muted">Four questions, each a little harder. Use a hint if you need one.</p>
        <Quiz key={`practice-${c}-${fails}`} questions={x.practice} answers={s.answers} hints levels doneLabel="Take the mastery check" onDone={() => { setChecking(false); go("verify"); }} />
        <button className="btn ghost" onClick={() => go("lesson")}>Read the lesson again</button>
      </div>
    );
  } else if (s.phase === "verify" && x && c) {
    const set = M.verifySet(s, c);
    const started = checking || M.answered(s, set) > 0;
    body = (
      <div className="stack">
        <p className="eyebrow">Step 6 · Verify mastery: {x.name}</p>
        {!started ? (
          <section className="card rise">
            <h2>Now on your own</h2>
            <p style={{ margin: "8px 0 14px" }}>Four new questions you have not seen. No hints, and no answers until the end. {M.PASS} of 4 shows mastery.</p>
            <button className="btn" onClick={() => setChecking(true)}>Begin the mastery check</button>
          </section>
        ) : (
          <Quiz key={`verify-${c}-${fails}`} questions={set} answers={s.answers} silent doneLabel="Show my result" onDone={() => { setChecking(false); update(M.finishVerify); }} />
        )}
      </div>
    );
  } else if (s.phase === "mastered" && x && c) {
    const r = [...s.results].reverse().find((v) => v.id.startsWith(`verify-${c}-`));
    const set = x.verify[Math.min(fails, 1)];
    const next = M.nextFocus(s);
    body = (
      <div className="stack">
        <section className="card rise" style={{ textAlign: "center", padding: 28 }}>
          <span className="avatar pop" style={{ margin: "0 auto 12px", width: 64, height: 64, background: "#19a779", fontSize: "1.7rem" }} aria-hidden="true">✓</span>
          <h2 style={{ fontSize: "1.4rem" }} role="status">You can now do {x.short} on your own</h2>
          <p className="muted" style={{ margin: "6px 0 16px" }}>{r?.score} of {r?.total} right on new questions.</p>
          <button className="btn" onClick={() => update(M.advance)}>
            {next ? (next === "algebra" ? "Return to algebra" : `Next: ${CONCEPTS[next].name}`) : "Finish my rescue"} <Glyph name="arrow" />
          </button>
        </section>
        <Review set={set} s={s} />
      </div>
    );
  } else if (s.phase === "teacher" && x && c) {
    const sum = supportSummary(s, c);
    const blocks: [string, string[]][] = [
      ["Concepts attempted", sum.attempted],
      ["Identified difficulties", sum.difficulties],
      ["Activities completed", sum.activities],
      ["Remaining learning gaps", sum.remaining],
    ];
    body = (
      <div className="stack">
        <section className="card rise">
          <p className="eyebrow">Step 7 · Teacher support</p>
          <h2 style={{ fontSize: "1.3rem", margin: "4px 0 8px" }}>Some ideas are easier with a teacher beside you.</h2>
          <p>{x.name} is still difficult after two checks. This summary is ready for your teacher.</p>
        </section>
        <div className="grid g2">
          {blocks.map(([h, list]) => (
            <section key={h} className="card">
              <h3>{h}</h3>
              <ul className="small" style={{ marginTop: 6 }}>{list.map((v) => <li key={v}>• {v}</li>)}</ul>
            </section>
          ))}
        </div>
        <section className="card tint">
          <h3>Suggested teacher support</h3>
          <p style={{ marginTop: 6 }}>{sum.suggestion}</p>
        </section>
        <div className="row">
          <Link className="btn" href="/learnos/teacher">See it as the teacher</Link>
          <button className="btn ghost" onClick={() => update((v) => ({ ...v, fails: { ...v.fails, [c]: 0 }, answers: Object.fromEntries(Object.entries(v.answers).filter(([k]) => ![...x.practice, ...x.verify.flat(), ...x.lesson.checks].some((q) => q.id === k))), phase: "lesson" }))}>
            Try the lesson again
          </button>
        </div>
      </div>
    );
  } else {
    body = (
      <section className="card rise" style={{ textAlign: "center", padding: 30 }}>
        <span className="avatar pop" style={{ margin: "0 auto 12px", width: 64, height: 64, background: "#19a779" }} aria-hidden="true"><Glyph name="star" size={30} /></span>
        <h2 style={{ fontSize: "1.45rem" }}>Learning Rescue complete</h2>
        <p style={{ margin: "8px 0 4px" }}>You mastered: {s.mastered.map((id) => CONCEPTS[id].short).join(", ")}.</p>
        <p className="muted small" style={{ marginBottom: 16 }}>A real classroom would check again in a few weeks, to make sure it has stayed.</p>
        <div className="row" style={{ justifyContent: "center" }}>
          <Link className="btn" href="/learnos">Back to my dashboard</Link>
          <button className="btn ghost" onClick={() => { resetDemo(); toast("Demonstration reset to the start.", "info"); }}>Run the demonstration again</button>
        </div>
      </section>
    );
  }

  return (
    <div className="stack">
      <div className="row between">
        <div>
          <p className="eyebrow">Mathematics · JSS3</p>
          <h1>Learning Rescue Protocol</h1>
        </div>
        <Sample>Fixed rules, no AI</Sample>
      </div>
      <Stepper phase={s.phase} />
      {body}
    </div>
  );
}

function Review({ set, s }: { set: (typeof CONCEPTS)["fractions"]["practice"]; s: M.State }) {
  return (
    <details className="card">
      <summary style={{ cursor: "pointer", fontWeight: 650 }}>Review my answers</summary>
      <ul className="stack" style={{ gap: 8, marginTop: 10 }}>
        {set.map((q) => {
          const a = s.answers[q.id];
          return a ? (
            <li key={q.id} className={`note ${a.ok ? "good" : "bad"}`}>
              <strong>{q.prompt}</strong>
              <p className="small">Your answer: {M.readable(q, a.given)} · Correct answer: {M.rightAnswer(q)}. {q.explain}</p>
            </li>
          ) : null;
        })}
      </ul>
    </details>
  );
}
