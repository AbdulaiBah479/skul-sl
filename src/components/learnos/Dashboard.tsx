"use client";
import Link from "next/link";
import { useCurrent } from "@/lib/account";
import { ASSESSMENTS, TOPICS } from "@/content/learnos/curriculum";
import { CONCEPTS, PATH } from "@/content/learnos/rescue";
import * as M from "@/lib/learnos/model";
import { resetDemo, useLearn } from "@/lib/learnos/store";
import { toast } from "@/lib/toast";
import { Bar, Glyph, Pill, Ring, Sample, Skeleton, initials, useMounted } from "./ui";

export default function Dashboard() {
  const s = useLearn();
  const me = useCurrent();
  const mounted = useMounted();
  if (!mounted) return <Skeleton />;

  const name = me?.role === "learner" ? me.nick : "Aminata Kamara";
  const returning = Object.keys(s.answers).length > 0 || s.lessons.length > 0;
  const step = M.nextStep(s);
  const all = M.progress(s);
  const status = (id: string) => M.topicStatus(s, TOPICS.find((t) => t.id === id)!);
  const learned = TOPICS.filter((t) => ["mastered", "ontrack"].includes(M.topicStatus(s, t)));
  const weak = TOPICS.filter((t) => M.topicStatus(s, t) === "support");
  const now = s.focus ? CONCEPTS[s.focus].name : "Algebraic expressions and equations";
  const goals = M.goals(s);
  const badges = [
    { name: "4-day streak", got: true, note: "sample" },
    { name: "Gap finder", got: M.diagnosed(s), note: "finish a diagnostic" },
    { name: "Bounce back", got: Object.values(s.fails).some((n) => n) && s.mastered.length > 0, note: "pass after a retry" },
    { name: "Mastery", got: s.mastered.length > 0, note: "pass a mastery check" },
  ];
  const diagnosedFractions = M.diagnosed(s) && M.finding(s, "fractions") !== "secure";
  const gapName = M.queue(s).find((c) => c !== "algebra");
  const message = !M.diagnosed(s)
    ? "We noticed that you are having difficulty with algebra. A weak foundation, such as fractions, may be part of the reason. Let's check."
    : s.mastered.includes("algebra")
      ? "You strengthened your foundations and then mastered algebra. Wonderful work."
      : diagnosedFractions && !s.mastered.includes("fractions")
        ? "We noticed that fractions may be affecting your progress in algebra. Let's strengthen that foundation."
        : gapName
          ? `We noticed that ${CONCEPTS[gapName].short} may be affecting your progress in algebra. Let's strengthen that foundation.`
          : "Your foundations look sound. Let's work on algebra itself.";

  return (
    <div className="stack">
      <div className="row between rise">
        <div className="row">
          <span className="avatar" aria-hidden="true">{initials(name)}</span>
          <div>
            <h1>{returning ? "Welcome back" : "Welcome"}, {name.split(" ")[0]}</h1>
            <p className="muted small">JSS3 · No learner left behind. No learning gap left undiscovered.</p>
          </div>
        </div>
        <Sample />
      </div>

      <nav className="row no-print" aria-label="Quick links">
        <Link className="btn ghost" href="/learnos/school">Upload notes · Library</Link>
        <Link className="btn ghost" href="/learnos/tools">AI tutor and all tools</Link>
        <Link className="btn ghost" href="/">Skul SL home</Link>
      </nav>

      <section className="card navy rise" aria-labelledby="rescue-h" style={{ padding: 24 }}>
        <p className="eyebrow">Learning Rescue · your next step</p>
        <h2 id="rescue-h" style={{ fontSize: "1.5rem", margin: "6px 0 8px" }}>Your Learning Rescue</h2>
        <p style={{ maxWidth: 560, color: "#dbe3f7" }}>{message}</p>
        <div className="row" style={{ marginTop: 16, gap: 16 }}>
          <Link className="btn light" href="/learnos/rescue">{step.action} <Glyph name="arrow" /></Link>
          <span className="small muted">{step.detail}</span>
        </div>
      </section>

      <section className="card" aria-labelledby="journey-h">
        <div className="row between">
          <h2 id="journey-h">Your Learning Journey</h2>
          <Link href="/learnos/curriculum" className="small">Open the curriculum</Link>
        </div>
        <p className="muted small" style={{ marginBottom: 10 }}>Mathematics: each idea builds on the ones before it.</p>
        <ol className="journey" tabIndex={0} aria-label="Mathematics pathway">
          {PATH.map((c, i) => {
            const st = M.conceptStatus(s, c);
            return (
              <li key={c} className={st}>
                <span className="node" aria-hidden="true">{st === "mastered" || st === "ontrack" ? "✓" : i + 1}</span>
                <p className="small" style={{ fontWeight: 650 }}>{c === "algebra" ? "Algebra" : CONCEPTS[c].name}</p>
                <p className="small muted">{M.STATUS_LABEL[st]}</p>
              </li>
            );
          })}
        </ol>
        <p className="muted small" style={{ margin: "14px 0 8px" }}>English Language</p>
        <div className="row">
          {TOPICS.filter((t) => t.subject === "english").map((t) => (
            <Link key={t.id} href={`/learnos/topic/${t.id}`} className={`pill ${M.topicStatus(s, t)}`}>{t.name}</Link>
          ))}
        </div>
      </section>

      <div className="grid g4">
        {[
          { h: "What you have learned", v: `${learned.length} topics`, d: learned.slice(0, 2).map((t) => t.name).join(", ") },
          { h: "Learning now", v: now, d: M.STATUS_LABEL[s.focus ? M.conceptStatus(s, s.focus) : status("algebra")] },
          { h: "Needs improvement", v: weak.length ? `${weak.length} topic${weak.length > 1 ? "s" : ""}` : "Nothing urgent", d: weak.slice(0, 2).map((t) => t.name).join(", ") },
          { h: "Do next", v: step.title, d: step.detail },
        ].map((x) => (
          <div key={x.h} className="card">
            <p className="eyebrow">{x.h}</p>
            <p style={{ fontWeight: 650, marginTop: 6 }}>{x.v}</p>
            <p className="small muted">{x.d}</p>
          </div>
        ))}
      </div>

      <div className="grid split">
        <div className="stack">
          <h2>Continue learning</h2>
          <div className="grid g2">
            {(["maths", "english"] as const).map((subject) => {
              const p = M.progress(s, subject);
              return (
                <Link key={subject} className="card" href={subject === "maths" ? "/learnos/rescue" : "/learnos/topic/comprehension"}>
                  <p className="eyebrow">{subject === "maths" ? "Mathematics" : "English Language"}</p>
                  <h3 style={{ margin: "6px 0 12px" }}>{subject === "maths" ? now : "Reading comprehension"}</h3>
                  <Bar value={p.pct} label={`${subject} topics on track`} />
                  <p className="small muted" style={{ marginTop: 8 }}>{p.done} of {p.total} topics on track</p>
                </Link>
              );
            })}
          </div>

          <h2>Recommended lessons</h2>
          <div className="stack" style={{ gap: 8 }}>
            {[...new Set([...M.queue(s).slice(0, 2), "comprehension", "agreement"])].slice(0, 3).map((id) => {
              const t = TOPICS.find((x) => x.id === id)!;
              return (
                <Link key={id} href={`/learnos/topic/${id}`} className="card" style={{ padding: 14 }}>
                  <span className="row between">
                    <span>
                      <strong>{t.name}</strong>
                      <span className="small muted" style={{ display: "block" }}>{t.objective}</span>
                    </span>
                    <Pill status={M.topicStatus(s, t)} />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        <div className="stack">
          <section className="card">
            <h2>Learning progress</h2>
            <div className="row" style={{ marginTop: 10, gap: 16 }}>
              <Ring value={all.pct} label="Topics on track" />
              <div>
                <p style={{ fontWeight: 650 }}>{all.done} of {all.total} topics</p>
                <p className="small muted">mastered or on track</p>
                <p className="small row" style={{ marginTop: 6, gap: 6, color: "#85500a", fontWeight: 650 }}><Glyph name="flame" size={16} /> 4-day streak (sample)</p>
              </div>
            </div>
          </section>

          <section className="card">
            <h2>Today's goals</h2>
            <ul className="stack" style={{ gap: 12, marginTop: 12 }}>
              {goals.map((g) => (
                <li key={g.label}>
                  <div className="row between small"><span>{g.label}</span><strong>{g.have}/{g.want}</strong></div>
                  <Bar value={Math.round((g.have / g.want) * 100)} label={g.label} tone={g.have >= g.want ? "green" : undefined} />
                </li>
              ))}
            </ul>
          </section>

          <section className="card">
            <h2>Upcoming assessments</h2>
            <ul className="stack" style={{ gap: 10, marginTop: 10 }}>
              {ASSESSMENTS.map((a) => {
                const r = s.results.find((x) => x.id === a.id);
                return (
                  <li key={a.id} className="row between">
                    <span>
                      <Link href={`/learnos/assess/${a.id}`} style={{ fontWeight: 650 }}>{a.title}</Link>
                      <span className="small muted" style={{ display: "block" }}>{a.when} · {a.minutes} min</span>
                    </span>
                    {r && <span className="pill mastered">{r.score}/{r.total}</span>}
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="card">
            <h2>Achievements</h2>
            <ul className="grid g2" style={{ marginTop: 10, gap: 8, gridTemplateColumns: "1fr 1fr" }}>
              {badges.map((b) => (
                <li key={b.name} className={`note ${b.got ? "good" : ""}`}>
                  <Glyph name="star" size={16} />
                  <p className="small" style={{ fontWeight: 700 }}>{b.name}</p>
                  <p className="small">{b.got ? (b.note === "sample" ? "Sample" : "Earned") : `Locked: ${b.note}`}</p>
                </li>
              ))}
            </ul>
          </section>

          <button className="btn ghost no-print" onClick={() => { resetDemo(); toast("Demonstration reset to the start.", "info"); }}>Reset the demonstration</button>
        </div>
      </div>
    </div>
  );
}
