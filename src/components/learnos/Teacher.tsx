"use client";
import Link from "next/link";
import { useState } from "react";
import { CONCEPTS } from "@/content/learnos/rescue";
import type { ConceptId } from "@/content/learnos/types";
import * as M from "@/lib/learnos/model";
import { useLearn } from "@/lib/learnos/store";
import { toast } from "@/lib/toast";
import { useCurrent } from "@/lib/account";
import { supportSummary } from "./Rescue";
import { MISTAKES, mistakeFor } from "@/content/learnos/mistakes";
import { Bar, Glyph, Pill, Sample, Skeleton, download, initials, useMounted } from "./ui";

export function TeacherHome() {
  const s = useLearn();
  const me = useCurrent();
  const liveName = me?.role === "learner" ? me.nick : undefined;
  const mounted = useMounted();
  const [filter, setFilter] = useState<ConceptId | "all" | "support">("support");
  if (!mounted) return <Skeleton />;
  const x = M.classSummary(s);
  const list = M.classList(s, liveName).filter((l) => (filter === "all" ? true : filter === "support" ? l.gaps.length : l.gaps.includes(filter)));
  const gaps = [...x.gaps].sort((a, b) => b.count - a.count);
  const top = gaps.slice(0, 3).filter((g) => g.count);
  const missed = [
    { q: "What is 3/4 + 1/2?", wrong: "4/6", pct: 44, why: "Adds tops and bottoms separately." },
    { q: "What is (−2) × (−5)?", wrong: "−10", pct: 34, why: "Unsure of the sign rule." },
    { q: "Solve: 2x + 3 = 11", wrong: "x = 7", pct: 28, why: "Undoes the operations in the wrong order." },
  ];

  return (
    <div className="stack">
      <div className="row between">
        <div>
          <h1>Teacher dashboard</h1>
          <p className="muted">{M.SCHOOL} · JSS3A · Mathematics and English</p>
        </div>
        <Sample />
      </div>

      {s.escalated.length > 0 && (
        <section className="card rise" role="alert" style={{ borderColor: "#d95757", background: "#fcebeb" }}>
          <h2 style={{ color: "#a83434" }}>{liveName ?? "Aminata"} needs your help with {s.escalated.map((c) => CONCEPTS[c].short).join(", ")}</h2>
          <p className="small" style={{ margin: "4px 0 10px" }}>Two mastery checks were not passed on this device.</p>
          <Link className="btn" href="/learnos/teacher/aminata-kamara">Open the support summary</Link>
        </section>
      )}

      <section className="card navy rise">
        <p className="eyebrow">Class alert</p>
        <h2 style={{ margin: "6px 0 6px" }}>Several learners are struggling with prerequisite concepts affecting algebra performance.</h2>
        <p className="muted small">Suggested this week: a 20-minute small group on {top[0] ? CONCEPTS[top[0].concept].short : "algebra"} before the next algebra lesson.</p>
      </section>

      <Link className="btn" href="/learnos/school">Upload notes and open the school library</Link>

      <div className="grid g4">
        {[
          { k: "Learners enrolled", v: x.total },
          { k: "Need support", v: x.needSupport },
          { k: "Maths, topics on track", v: `${x.maths}%` },
          { k: "English, topics on track", v: `${x.english}%` },
        ].map((m) => (
          <div key={m.k} className="card">
            <p className="eyebrow">{m.k}</p>
            <p style={{ fontSize: "1.9rem", fontWeight: 750, marginTop: 4 }}>{m.v}</p>
          </div>
        ))}
      </div>

      <div className="grid split">
        <section className="card" aria-labelledby="gaps-h">
          <h2 id="gaps-h">Learning Gaps Across Your Classroom</h2>
          <p className="muted small" style={{ marginBottom: 12 }}>Choose a gap to list the learners. One learner can have more than one.</p>
          <ul className="stack" style={{ gap: 6 }}>
            {gaps.map((g) => (
              <li key={g.concept}>
                <button className="opt" aria-pressed={filter === g.concept} onClick={() => setFilter(filter === g.concept ? "support" : g.concept)} style={{ display: "block" }}>
                  <span className="row between small"><span style={{ fontWeight: 650 }}>{CONCEPTS[g.concept].name}</span><span>{g.count} learners</span></span>
                  <span className="bar amber" style={{ display: "block", marginTop: 6 }}><i style={{ display: "block", width: `${(g.count / x.total) * 100 * 2.5}%`, maxWidth: "100%" }} /></span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <div className="stack">
          <section className="card">
            <h2>Recommended interventions</h2>
            <ul className="stack" style={{ gap: 10, marginTop: 10 }}>
              {top.map((g) => (
                <li key={g.concept} className="note">
                  <strong className="small">{CONCEPTS[g.concept].name} · {g.count} learners</strong>
                  <p className="small">{CONCEPTS[g.concept].teacherTip}</p>
                </li>
              ))}
            </ul>
          </section>
          <section className="card">
            <h2>Frequently missed (sample)</h2>
            <ul className="stack" style={{ gap: 12, marginTop: 10 }}>
              {missed.map((m) => (
                <li key={m.q}>
                  <p className="small" style={{ fontWeight: 650 }}>{m.q}</p>
                  <p className="small muted">{m.pct}% answered {m.wrong}. {m.why}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <section className="card">
        <div className="row between" style={{ marginBottom: 10 }}>
          <h2>Learners</h2>
          <div className="seg" role="group" aria-label="Filter learners">
            <button aria-pressed={filter === "support"} onClick={() => setFilter("support")}>Need support</button>
            <button aria-pressed={filter === "all"} onClick={() => setFilter("all")}>All {x.total}</button>
          </div>
        </div>
        <p className="small muted" aria-live="polite">{list.length} shown{filter !== "all" && filter !== "support" ? ` with a gap in ${CONCEPTS[filter].short}` : ""}</p>
        <div className="scroll">
          <table>
            <thead><tr><th>Learner</th><th>Gaps</th><th>Maths</th><th>English</th></tr></thead>
            <tbody>
              {list.map((l) => (
                <tr key={l.id}>
                  <td>
                    <Link href={`/learnos/teacher/${l.id}`} style={{ fontWeight: 650 }}>{l.name}</Link>
                    {l.live && <span className="pill plain" style={{ marginLeft: 8 }}>This device</span>}
                  </td>
                  <td>{l.gaps.length ? l.gaps.map((c) => CONCEPTS[c].short).join(", ") : <span className="pill mastered">On track</span>}</td>
                  <td>{l.maths}%</td>
                  <td>{l.english}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function LearnerProfile({ id }: { id: string }) {
  const s = useLearn();
  const me = useCurrent();
  const mounted = useMounted();
  if (!mounted) return <Skeleton />;
  const l = M.classList(s, me?.role === "learner" ? me.nick : undefined).find((v) => v.id === id)!;
  const focus = s.escalated[0] ?? l.gaps[0];
  const sum = l.live && focus ? supportSummary(s, focus) : null;
  const report = [`LearnOS learner summary (sample demonstration data): ${l.name}`, `Gaps: ${l.gaps.map((c) => CONCEPTS[c].name).join(", ") || "none"}`, `Maths ${l.maths}% · English ${l.english}% · Lessons ${l.lessons}`, ...(sum ? ["", "Activities:", ...sum.activities] : []), "", focus ? `Suggested support: ${CONCEPTS[focus].teacherTip}` : "Keep stretching with harder questions."].join("\n");

  return (
    <div className="stack">
      <Link href="/learnos/teacher" className="small">← Teacher dashboard</Link>
      <div className="row between">
        <div className="row">
          <span className="avatar" aria-hidden="true">{initials(l.name)}</span>
          <div><h1>{l.name}</h1><p className="muted small">JSS3A · {l.live ? "follows activity on this device" : "sample learner"}</p></div>
        </div>
        <Sample />
      </div>
      <div className="grid g3">
        <div className="card"><p className="eyebrow">Mathematics</p><p style={{ fontSize: "1.6rem", fontWeight: 750 }}>{l.maths}%</p><Bar value={l.maths} label="Mathematics topics on track" /></div>
        <div className="card"><p className="eyebrow">English</p><p style={{ fontSize: "1.6rem", fontWeight: 750 }}>{l.english}%</p><Bar value={l.english} label="English topics on track" /></div>
        <div className="card"><p className="eyebrow">Lessons completed</p><p style={{ fontSize: "1.6rem", fontWeight: 750 }}>{l.lessons}</p></div>
      </div>
      <section className="card">
        <h2>Learning gaps</h2>
        {l.gaps.length === 0 ? (
          <p className="muted" style={{ marginTop: 6 }}>No current gaps. Offer harder questions to keep this learner stretched.</p>
        ) : (
          <ul className="stack" style={{ gap: 10, marginTop: 10 }}>
            {l.gaps.map((c) => (
              <li key={c} className="note">
                <div className="row between"><strong>{CONCEPTS[c].name}</strong><Pill status={l.live ? M.conceptStatus(s, c) : "support"} /></div>
                <p className="small" style={{ marginTop: 4 }}><strong>Suggested support:</strong> {CONCEPTS[c].teacherTip}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
      {l.live && Object.entries(s.answers).some(([id, a]) => !a.ok && MISTAKES[id]?.[Number(a.given)]) && (
        <section className="card">
          <h2>Mistakes noticed</h2>
          <p className="small muted">Likely slips, read from the wrong answers chosen on this device.</p>
          <ul className="stack" style={{ gap: 6, marginTop: 8 }}>
            {[...new Set(Object.entries(s.answers).filter(([, a]) => !a.ok).map(([id, a]) => mistakeFor(id, a.given)).filter(Boolean))].map((m) => <li key={m} className="hand slip">{m}</li>)}
          </ul>
        </section>
      )}
      {sum && (
        <section className="card">
          <h2>Activities completed</h2>
          <ul className="small" style={{ marginTop: 8 }}>{sum.activities.map((a) => <li key={a}>• {a}</li>)}</ul>
        </section>
      )}
      <button className="btn ghost" onClick={() => { download(`learnos-${l.id}.txt`, report); toast("Summary downloaded."); }}><Glyph name="download" /> Download summary</button>
    </div>
  );
}
