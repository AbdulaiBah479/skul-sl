"use client";
import Link from "next/link";
import { CONCEPTS } from "@/content/learnos/rescue";
import { TOPICS } from "@/content/learnos/curriculum";
import * as M from "@/lib/learnos/model";
import { useLearn } from "@/lib/learnos/store";
import { useCurrent } from "@/lib/account";
import { Bar, Pill, Sample, Skeleton, useMounted } from "./ui";

export function Parent() {
  const s = useLearn();
  const me = useCurrent();
  const first = me?.role === "learner" ? me.nick : "Aminata";
  const mounted = useMounted();
  if (!mounted) return <Skeleton />;
  const maths = M.progress(s, "maths");
  const english = M.progress(s, "english");
  const focus = M.queue(s)[0];
  const attention = TOPICS.filter((t) => M.topicStatus(s, t) === "support");
  return (
    <div className="stack" style={{ maxWidth: 720, margin: "0 auto" }}>
      <div className="row between">
        <div><h1>{first}'s learning</h1><p className="muted">A simple summary for parents and guardians.</p></div>
        <Sample>Preview · sample data</Sample>
      </div>
      <section className="card tint">
        <h2>This week</h2>
        <p style={{ marginTop: 6 }}>
          {first} answered {Object.keys(s.answers).length} questions, completed {s.lessons.length + s.notesRead.length} lesson{s.lessons.length + s.notesRead.length === 1 ? "" : "s"} and mastered {s.mastered.length} idea{s.mastered.length === 1 ? "" : "s"}.
          {focus ? ` Next focus: ${CONCEPTS[focus].short}.` : " The current rescue is finished."}
        </p>
      </section>
      <section className="card">
        <h2>Progress</h2>
        <div className="stack" style={{ marginTop: 10 }}>
          <div><div className="row between small"><span>Mathematics</span><strong>{maths.done} of {maths.total} topics on track</strong></div><Bar value={maths.pct} label="Mathematics progress" /></div>
          <div><div className="row between small"><span>English</span><strong>{english.done} of {english.total} topics on track</strong></div><Bar value={english.pct} label="English progress" /></div>
        </div>
      </section>
      <section className="card">
        <h2>Needs some attention</h2>
        {attention.length === 0 ? <p className="muted" style={{ marginTop: 6 }}>Nothing urgent right now.</p> : (
          <ul className="stack" style={{ gap: 8, marginTop: 10 }}>
            {attention.map((t) => <li key={t.id} className="row between"><span>{t.name}</span><Pill status="support" /></li>)}
          </ul>
        )}
      </section>
      <section className="card">
        <h2>Recent results</h2>
        <ul className="small stack" style={{ gap: 4, marginTop: 8 }}>
          {s.results.length ? s.results.slice(-4).map((r) => <li key={r.id}>{r.title}: {r.score} of {r.total}</li>) : <li>Class quiz, algebra: 1 of 5 (sample)</li>}
        </ul>
      </section>
      <section className="card">
        <h2>Teacher feedback (sample)</h2>
        <p style={{ marginTop: 6 }}>“{first} takes part well and asks good questions. A little practice at home with fractions will help.”</p>
      </section>
      <section className="card tint">
        <h2>How you can help at home</h2>
        <p style={{ marginTop: 6 }}>{CONCEPTS[focus ?? "algebra"].homeTip}</p>
        <p className="small muted" style={{ marginTop: 6 }}>Ten minutes is enough. Praise the effort, not only the right answer.</p>
      </section>
    </div>
  );
}

export function Admin() {
  const s = useLearn();
  const mounted = useMounted();
  if (!mounted) return <Skeleton />;
  const x = M.classSummary(s);
  const classes = [
    { name: "JSS3A", total: x.total, support: x.needSupport, on: x.maths },
    { name: "JSS3B (sample)", total: 34, support: 9, on: 66 },
    { name: "JSS3C (sample)", total: 29, support: 12, on: 57 },
  ];
  return (
    <div className="stack">
      <div className="row between">
        <div><h1>School overview</h1><p className="muted">{M.SCHOOL} · Freetown</p></div>
        <Sample>Preview · sample data</Sample>
      </div>
      <div className="grid g3">
        {[["Learners in JSS3", classes.reduce((n, c) => n + c.total, 0)], ["Need support", classes.reduce((n, c) => n + c.support, 0)], ["Classes", classes.length]].map(([k, v]) => (
          <div key={k} className="card"><p className="eyebrow">{k}</p><p style={{ fontSize: "1.9rem", fontWeight: 750 }}>{v}</p></div>
        ))}
      </div>
      <section className="card">
        <h2>Classes</h2>
        <div className="scroll">
          <table>
            <thead><tr><th>Class</th><th>Learners</th><th>Need support</th><th>Maths on track</th></tr></thead>
            <tbody>{classes.map((c) => <tr key={c.name}><td>{c.name}</td><td>{c.total}</td><td>{c.support}</td><td>{c.on}%</td></tr>)}</tbody>
          </table>
        </div>
      </section>
      <Link className="btn" href="/learnos/school">School notes and library</Link>
      <section className="card tint">
        <h2>For shared and low-data settings</h2>
        <ul className="small stack" style={{ gap: 4, marginTop: 8 }}>
          <li>• Pages you have opened keep working with no internet.</li>
          <li>• Lesson notes download as small text files.</li>
          <li>• One device can be shared: progress can be reset between demonstrations.</li>
          <li>• Planned, not yet built: school accounts, syncing between devices and printed packs for learners without phones.</li>
        </ul>
      </section>
    </div>
  );
}
