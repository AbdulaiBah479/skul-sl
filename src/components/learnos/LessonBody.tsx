"use client";
import { useState } from "react";
import type { Lesson, Visual } from "@/content/learnos/types";

function Picture({ v }: { v: Visual }) {
  if (v.type === "bars")
    return (
      <div className="stack" style={{ gap: 10 }}>
        {v.rows.map((r) => (
          <div key={r.label}>
            <p className="small muted">{r.label}</p>
            <div aria-hidden="true" style={{ display: "flex", gap: 3 }}>
              {Array.from({ length: r.parts }, (_, i) => (
                <span key={i} style={{ flex: 1, height: 30, borderRadius: 7, background: i < r.filled ? "#315EDE" : "#e3e9f8" }} />
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  if (v.type === "line") {
    const span = v.to - v.from;
    const x = (n: number) => 20 + ((n - v.from) / span) * 520;
    return (
      <svg viewBox="0 0 560 108" width="100%" role="img" aria-label={`Number line: ${v.label}`}>
        <line x1="20" y1="70" x2="540" y2="70" stroke="#94a3c4" strokeWidth="2" />
        {Array.from({ length: span + 1 }, (_, i) => v.from + i).map((n) => (
          <g key={n}>
            <line x1={x(n)} y1="64" x2={x(n)} y2="76" stroke="#94a3c4" strokeWidth="2" />
            <text x={x(n)} y="96" textAnchor="middle" fontSize="15" fill="#17243b">{n}</text>
          </g>
        ))}
        <path d={`M${x(v.start)} 62 Q ${x(v.start + v.jump / 2)} 2 ${x(v.start + v.jump)} 62`} fill="none" stroke="#315EDE" strokeWidth="3" />
        <circle cx={x(v.start)} cy="70" r="6" fill="#101b35" />
        <circle cx={x(v.start + v.jump)} cy="70" r="7" fill="#19a779" />
      </svg>
    );
  }
  if (v.type === "ladder")
    return (
      <ol className="stack" style={{ gap: 6 }}>
        {v.steps.map((s, i) => (
          <li key={s} className="note" style={{ marginLeft: i * 18 }}><strong>{i + 1}.</strong> {s}</li>
        ))}
      </ol>
    );
  return (
    <div>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 28 }}>
        {[v.left, v.right].map((side, i) => (
          <div key={i} style={{ textAlign: "center", minWidth: 110 }}>
            <div style={{ background: "#315EDE", color: "#fff", borderRadius: 10, padding: "12px 16px", fontWeight: 750, fontSize: "1.2rem" }}>{side}</div>
            <div aria-hidden="true" style={{ height: 6, background: "#101b35", borderRadius: 4, marginTop: 4 }} />
          </div>
        ))}
      </div>
      <div aria-hidden="true" style={{ width: 0, height: 0, margin: "0 auto", borderLeft: "16px solid transparent", borderRight: "16px solid transparent", borderBottom: "22px solid #101b35" }} />
      <p className="small muted" style={{ textAlign: "center", marginTop: 8 }}>{v.note}</p>
    </div>
  );
}

export default function LessonBody({ lesson }: { lesson: Lesson }) {
  const [shown, setShown] = useState(1);
  return (
    <div className="stack">
      <section className="card">
        <p className="eyebrow">Simple explanation · about {lesson.minutes} minutes</p>
        <h2 style={{ margin: "6px 0 10px" }}>{lesson.title}</h2>
        {lesson.idea.map((p) => <p key={p} style={{ marginBottom: 8 }}>{p}</p>)}
      </section>
      <section className="card">
        <p className="eyebrow" style={{ marginBottom: 12 }}>See it</p>
        <Picture v={lesson.visual} />
      </section>
      <section className="card">
        <p className="eyebrow" style={{ marginBottom: 10 }}>Step by step</p>
        <ol className="stack" style={{ gap: 8 }} aria-live="polite">
          {lesson.steps.slice(0, shown).map((s, i) => (
            <li key={s.do} className="note rise">
              <strong>{i + 1}. {s.do}</strong>
              <p className="small muted">{s.because}</p>
            </li>
          ))}
        </ol>
        {shown < lesson.steps.length && (
          <button className="btn ghost" style={{ marginTop: 10 }} onClick={() => setShown(shown + 1)}>Show the next step</button>
        )}
      </section>
    </div>
  );
}

export function lessonText(name: string, lesson: Lesson) {
  return [`LearnOS lesson notes: ${name}`, lesson.title, "", ...lesson.idea, "", "Step by step:", ...lesson.steps.map((s, i) => `${i + 1}. ${s.do} (${s.because})`), "", "These notes have not yet been reviewed by a teacher."].join("\n");
}
