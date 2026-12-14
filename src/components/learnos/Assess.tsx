"use client";
import Link from "next/link";
import { useState } from "react";
import { ASSESSMENTS } from "@/content/learnos/curriculum";
import * as M from "@/lib/learnos/model";
import { update, useLearn } from "@/lib/learnos/store";
import Quiz from "./Quiz";
import { Bar, Sample, Skeleton, useMounted } from "./ui";

export function AssessList() {
  const s = useLearn();
  const mounted = useMounted();
  if (!mounted) return <Skeleton />;
  return (
    <div className="stack">
      <div>
        <h1>Assessments</h1>
        <p className="muted">Multiple choice, true or false and short answers, with feedback straight away.</p>
      </div>
      <div className="grid g2">
        {ASSESSMENTS.map((a) => {
          const r = s.results.find((x) => x.id === a.id);
          return (
            <Link key={a.id} href={`/learnos/assess/${a.id}`} className="card">
              <p className="eyebrow">{a.subject === "maths" ? "Mathematics" : "English Language"}</p>
              <h2 style={{ margin: "6px 0" }}>{a.title}</h2>
              <p className="small muted">{a.questions.length} questions · about {a.minutes} minutes · {a.when}</p>
              <p className="small" style={{ marginTop: 8, fontWeight: 650 }}>{r ? `Last score: ${r.score} of ${r.total}` : "Not taken yet"}</p>
            </Link>
          );
        })}
        <Link href="/learnos/rescue" className="card tint">
          <p className="eyebrow">Diagnostic</p>
          <h2 style={{ margin: "6px 0" }}>Algebra foundations</h2>
          <p className="small muted">8 questions · finds the idea that may be holding you back</p>
          <p className="small" style={{ marginTop: 8, fontWeight: 650 }}>{M.diagnosed(s) ? "Completed" : "Not taken yet"}</p>
        </Link>
      </div>
      <section className="card">
        <h2>My recent results</h2>
        {s.results.length === 0 ? (
          <p className="muted" style={{ marginTop: 8 }}>No results yet. Your scores will appear here after your first assessment.</p>
        ) : (
          <ul className="stack" style={{ gap: 12, marginTop: 12 }}>
            {[...s.results].reverse().map((r) => (
              <li key={r.id}>
                <div className="row between small"><span>{r.title}</span><strong>{r.score}/{r.total}</strong></div>
                <Bar value={Math.round((r.score / r.total) * 100)} label={r.title} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export function AssessRun({ id }: { id: string }) {
  const a = ASSESSMENTS.find((x) => x.id === id)!;
  const s = useLearn();
  const mounted = useMounted();
  const [round, setRound] = useState(0);
  const [done, setDone] = useState(false);
  if (!mounted) return <Skeleton />;
  const restart = () => {
    update((v) => ({ ...v, answers: Object.fromEntries(Object.entries(v.answers).filter(([k]) => !a.questions.some((q) => q.id === k))) }));
    setDone(false);
    setRound(round + 1);
  };
  const finished = done || M.answered(s, a.questions) === a.questions.length;
  const save = () => {
    setDone(true);
    update((v) => ({ ...v, results: [...v.results.filter((r) => r.id !== a.id), { id: a.id, title: a.title, score: M.score(v, a.questions), total: a.questions.length }] }));
  };
  return (
    <div className="stack" style={{ maxWidth: 680, margin: "0 auto" }}>
      <Link href="/learnos/assess" className="small">← Assessments</Link>
      <div className="row between"><h1>{a.title}</h1><Sample>Practice paper</Sample></div>
      <Bar value={Math.round((M.answered(s, a.questions) / a.questions.length) * 100)} label="Questions answered" />
      <Quiz key={round} questions={a.questions} answers={s.answers} doneLabel="See my score" onDone={save} />
      {finished && s.results.some((r) => r.id === a.id) && (
        <div className="card rise" role="status">
          <h2>Your score: {M.score(s, a.questions)} of {a.questions.length}</h2>
          <p className="muted" style={{ margin: "6px 0 12px" }}>It is saved to your progress.</p>
          <div className="row">
            <button className="btn ghost" onClick={restart}>Take it again</button>
            <Link className="btn" href="/learnos">Back to my dashboard</Link>
          </div>
        </div>
      )}
    </div>
  );
}
