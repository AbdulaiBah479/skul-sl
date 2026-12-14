"use client";
import { useState } from "react";
import Link from "next/link";
import { TOPICS } from "@/content/learnos/curriculum";
import { CONCEPTS, PATH, PREREQUISITES } from "@/content/learnos/rescue";
import type { ConceptId } from "@/content/learnos/types";
import * as M from "@/lib/learnos/model";
import { useLearn } from "@/lib/learnos/store";
import { Glyph, Pill, Skeleton, useMounted } from "./ui";

const FILL: Record<M.Status, string> = { mastered: "#19a779", ontrack: "#19a779", developing: "#f3a83b", support: "#d95757", new: "#9aa7c4" };

export default function Intelligence() {
  const s = useLearn();
  const mounted = useMounted();
  const [sel, setSel] = useState<ConceptId>("algebra");
  if (!mounted) return <Skeleton />;

  const stages = [
    { name: "Curriculum", icon: "map", now: `${TOPICS.length} JSS3 topics, linked by what they build on` },
    { name: "Learner profile", icon: "class", now: `${M.progress(s).done} topics on track` },
    { name: "Assessment", icon: "check", now: `${Object.keys(s.answers).length} answers recorded` },
    { name: "Intervention", icon: "rescue", now: M.nextStep(s).title },
    { name: "Mastery", icon: "star", now: `${s.mastered.length} idea${s.mastered.length === 1 ? "" : "s"} shown on new questions` },
  ];
  const x = CONCEPTS[sel];
  const tried = x.diagnostic.filter((q) => s.answers[q.id]);
  const why = s.mastered.includes(sel)
    ? "Passed a mastery check with new questions."
    : sel === "algebra"
      ? "Sample record: fewer than half right in three recent algebra assessments."
      : tried.length
        ? `${M.score(s, x.diagnostic)} of ${tried.length} diagnostic questions right.`
        : "No answers yet, so LearnOS makes no claim.";

  return (
    <div className="stack">
      <div>
        <h1>Learning intelligence</h1>
        <p className="muted">LearnOS does more than hold lessons. It knows how ideas connect, and uses assessment evidence to suggest what happens next.</p>
      </div>

      <ol className="grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }}>
        {stages.map((st, i) => (
          <li key={st.name} className="card rise" style={{ animationDelay: `${i * 0.07}s` }}>
            <span className="row between">
              <span className="avatar" style={{ background: "#eef2fc", color: "#315EDE" }} aria-hidden="true"><Glyph name={st.icon} /></span>
              {i < 4 && <span aria-hidden="true" style={{ color: "#557BFF" }}><Glyph name="arrow" /></span>}
            </span>
            <h2 style={{ fontSize: "0.8rem", letterSpacing: "0.06em", textTransform: "uppercase", margin: "10px 0 4px" }}>{st.name}</h2>
            <p className="small muted">{st.now}</p>
          </li>
        ))}
      </ol>

      <section className="card" aria-labelledby="graph-h">
        <h2 id="graph-h">What algebra depends on</h2>
        <p className="muted small">Choose an idea to see the evidence behind its status.</p>
        <svg viewBox="0 0 640 260" width="100%" aria-hidden="true" style={{ marginTop: 8, maxWidth: 680, display: "block", marginInline: "auto" }}>
          {PREREQUISITES.map((c, i) => (
            <path key={c} d={`M200 ${34 + i * 64} C 320 ${34 + i * 64}, 330 130, 440 130`} fill="none" stroke={M.conceptStatus(s, c) === "support" ? "#d95757" : "#c5d0ea"} strokeWidth={sel === c ? 4 : 2} />
          ))}
          {PATH.map((c) => {
            const i = PREREQUISITES.indexOf(c);
            const [bx, by] = c === "algebra" ? [440, 106] : [10, 10 + i * 64];
            return (
              <g key={c} onClick={() => setSel(c)} style={{ cursor: "pointer" }}>
                <rect x={bx} y={by} width="190" height="48" rx="13" fill="#fff" stroke={sel === c ? "#315EDE" : "#e4e9f3"} strokeWidth={sel === c ? 2.5 : 1.5} />
                <circle cx={bx + 20} cy={by + 24} r="7" fill={FILL[M.conceptStatus(s, c)]} />
                <text x={bx + 36} y={by + 29} fontSize="15" fontWeight="650" fill="#17243b">{c === "algebra" ? "Algebra" : CONCEPTS[c].name}</text>
              </g>
            );
          })}
        </svg>
        <div className="seg" role="group" aria-label="Choose an idea">
          {PATH.map((c) => <button key={c} aria-pressed={sel === c} onClick={() => setSel(c)}>{c === "algebra" ? "Algebra" : CONCEPTS[c].name}</button>)}
        </div>
        <div className="note" style={{ marginTop: 12 }} aria-live="polite">
          <div className="row between"><strong>{x.name}</strong><Pill status={M.conceptStatus(s, sel)} /></div>
          <p className="small" style={{ marginTop: 6 }}><strong>Evidence:</strong> {why}</p>
          <p className="small"><strong>Why it matters:</strong> {x.whyItMatters}</p>
          <p className="small"><strong>First taught:</strong> {x.firstTaught} (indicative)</p>
        </div>
      </section>

      <section className="card">
        <h2>The rules, in plain words</h2>
        <div className="scroll">
          <table>
            <thead><tr><th>When</th><th>LearnOS does</th></tr></thead>
            <tbody>
              <tr><td>Fewer than half right in three assessments on a topic</td><td>Offers a Learning Rescue</td></tr>
              <tr><td>0 of 2 diagnostic questions right on an earlier idea</td><td>Teaches that idea first</td></tr>
              <tr><td>1 of 2 right</td><td>Marks it uncertain and reviews it next</td></tr>
              <tr><td>{M.PASS} of 4 new questions right</td><td>Records mastery and moves on</td></tr>
              <tr><td>{M.MAX_FAILS} mastery checks not passed</td><td>Asks the teacher to help</td></tr>
            </tbody>
          </table>
        </div>
        <p className="small muted" style={{ marginTop: 10 }}>This prototype uses these fixed rules. There is no AI model and no live school connection.</p>
      </section>
      <Link href="/learnos/rescue" className="btn">See it happen in a Learning Rescue</Link>
    </div>
  );
}
