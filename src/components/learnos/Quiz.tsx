"use client";
import { useEffect, useRef, useState } from "react";
import type { Question } from "@/content/learnos/types";
import { isCorrect, rightAnswer, type Attempt } from "@/lib/learnos/model";
import { answer } from "@/lib/learnos/store";
import { mistakeFor } from "@/content/learnos/mistakes";

/**
 * One question at a time. `silent` is for mastery checks: nothing is revealed until the end,
 * so the result shows what the learner can do alone.
 */
export default function Quiz({ questions, answers, hints, silent, levels, doneLabel, onDone }: {
  questions: Question[];
  answers: Record<string, Attempt>;
  hints?: boolean;
  silent?: boolean;
  levels?: boolean;
  doneLabel: string;
  onDone: () => void;
}) {
  const [index, setIndex] = useState(() => {
    const i = questions.findIndex((q) => !answers[q.id]);
    return i === -1 ? questions.length : i;
  });
  const [pick, setPick] = useState("");
  const [hint, setHint] = useState(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  useEffect(() => { if (moved.current) heading.current?.focus(); }, [index]);

  if (index >= questions.length) {
    return (
      <div className="card rise">
        <p style={{ marginBottom: 12 }}>All {questions.length} questions answered.</p>
        <button className="btn" onClick={onDone}>{doneLabel}</button>
      </div>
    );
  }

  const q = questions[index];
  const saved = answers[q.id];
  const given = saved?.given ?? pick;
  const reveal = !!saved && !silent;
  const choices = q.kind === "mc" ? q.options.map((o, i) => ({ value: String(i), text: o })) : q.kind === "tf" ? [{ value: "true", text: "True" }, { value: "false", text: "False" }] : null;
  const last = index === questions.length - 1;
  const slip = reveal && !saved.ok && q.kind === "mc" ? mistakeFor(q.id, saved.given) : null;
  const next = () => {
    moved.current = true;
    setPick("");
    setHint(false);
    if (last) { setIndex(questions.length); onDone(); } else setIndex(index + 1);
  };

  return (
    <form className="card rise" key={q.id} onSubmit={(e) => { e.preventDefault(); if (saved) next(); else if (given.trim()) { answer(q, given); if (silent) next(); } }}>
      <div className="row between" style={{ marginBottom: 8 }}>
        <span className="eyebrow">Question {index + 1} of {questions.length}</span>
        {levels && <span className="pill plain">Level {index + 1}</span>}
      </div>
      <h2 ref={heading} tabIndex={-1} id={`q-${q.id}`} style={{ fontSize: "1.12rem", marginBottom: 14 }}>{q.prompt}</h2>

      {choices ? (
        <div className="stack" role="group" aria-labelledby={`q-${q.id}`} style={{ gap: 8 }}>
          {choices.map((c, i) => {
            const tone = reveal && isCorrect(q, c.value) ? "right" : reveal && c.value === given ? "wrong" : "";
            return (
              <button type="button" key={c.value} className={`opt ${tone}`} aria-pressed={given === c.value} disabled={!!saved} onClick={() => setPick(c.value)}>
                <span className="key" aria-hidden="true">{String.fromCharCode(65 + i)}</span>
                {c.text}
              </button>
            );
          })}
        </div>
      ) : (
        <input className="input" aria-labelledby={`q-${q.id}`} value={given} disabled={!!saved} onChange={(e) => setPick(e.target.value)} placeholder="Type your answer" autoComplete="off" />
      )}

      {hints && q.hint && !saved && hint && <p className="note warn rise" style={{ marginTop: 12 }}>Hint: {q.hint}</p>}

      <div aria-live="polite">
        {reveal && (
          <div className={`note rise ${saved.ok ? "good" : "bad"}`} style={{ marginTop: 12 }}>
            <strong>{saved.ok ? "Correct." : `Not yet. The answer is ${rightAnswer(q)}.`}</strong> {q.explain}
          </div>
        )}
        {slip && (
          <p className="redpen rise">
            <strong>Mistake detective:</strong> <span className="hand">{slip}</span>
          </p>
        )}
      </div>

      <div className="row between" style={{ marginTop: 14 }}>
        {hints && q.hint && !saved ? <button type="button" className="btn ghost" onClick={() => setHint(true)}>Show a hint</button> : <span />}
        <button className="btn" type="submit" disabled={!saved && !given.trim()}>
          {saved ? (last ? doneLabel : "Next question") : silent ? (last ? doneLabel : "Save and continue") : "Check answer"}
        </button>
      </div>
    </form>
  );
}
