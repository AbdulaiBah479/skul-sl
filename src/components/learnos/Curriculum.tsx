"use client";
import Link from "next/link";
import { useState } from "react";
import { LEVELS, PATHWAY, SUBJECTS, TOPICS, type SubjectId } from "@/content/learnos/curriculum";
import { CONCEPTS } from "@/content/learnos/rescue";
import * as M from "@/lib/learnos/model";
import { useLearn } from "@/lib/learnos/store";
import { Pill, Skeleton, useMounted } from "./ui";

export default function Curriculum() {
  const s = useLearn();
  const mounted = useMounted();
  const [level, setLevel] = useState("jss");
  const [cls, setCls] = useState("JSS3");
  const [subject, setSubject] = useState<SubjectId>("maths");
  if (!mounted) return <Skeleton />;
  const lv = LEVELS.find((l) => l.id === level)!;

  return (
    <div className="stack">
      <div>
        <h1>Curriculum explorer</h1>
        <p className="muted">From Nursery to SSS3. This demonstration fills JSS3 Mathematics and English.</p>
      </div>
      <p className="note warn">This is our draft curriculum mapping. It is not officially approved and will be validated against current MBSSE materials.</p>

      <div className="seg" role="group" aria-label="School stage">
        {LEVELS.map((l) => (
          <button key={l.id} aria-pressed={level === l.id} onClick={() => { setLevel(l.id); setCls(l.id === "jss" ? "JSS3" : l.classes[0]); }}>{l.name}</button>
        ))}
      </div>
      <div className="seg" role="group" aria-label="Class">
        {lv.classes.map((k) => <button key={k} aria-pressed={cls === k} onClick={() => setCls(k)}>{k}</button>)}
      </div>

      {cls !== "JSS3" ? (
        <div className="card" style={{ textAlign: "center", padding: 32 }}>
          <h2>{cls} is planned</h2>
          <p className="muted" style={{ margin: "8px 0 14px" }}>Its topics and prerequisites will be mapped with teachers, using the current materials.</p>
          <button className="btn" onClick={() => { setLevel("jss"); setCls("JSS3"); }}>Show JSS3</button>
        </div>
      ) : (
        <>
          <section className="card" aria-labelledby="path-h">
            <h2 id="path-h">How ideas build across school years</h2>
            <p className="muted small" style={{ marginBottom: 10 }}>A difficulty in algebra today can start with an idea taught years earlier. Class placement is indicative.</p>
            <ol className="journey" tabIndex={0} aria-label="Concept pathway">
              {PATHWAY.map((p, i) => {
                const st = p.concept ? M.conceptStatus(s, p.concept) : M.topicStatus(s, TOPICS.find((t) => t.id === p.topic)!);
                return (
                  <li key={p.name} className={st}>
                    <span className="node" aria-hidden="true">{st === "mastered" || st === "ontrack" ? "✓" : i + 1}</span>
                    <p className="small" style={{ fontWeight: 650 }}>{p.name}</p>
                    <p className="small muted">{p.year}</p>
                    <p className="small muted">{M.STATUS_LABEL[st]}</p>
                  </li>
                );
              })}
            </ol>
          </section>

          <div className="seg" role="group" aria-label="Subject">
            {SUBJECTS.map((x) => <button key={x.id} aria-pressed={subject === x.id} onClick={() => setSubject(x.id)}>{x.name}</button>)}
          </div>

          <div className="grid g2">
            {TOPICS.filter((t) => t.subject === subject).map((t) => {
              const lesson = !!(t.concept || t.notes);
              const tried = t.concept ? CONCEPTS[t.concept].diagnostic.some((q) => s.answers[q.id]) : !!t.notes?.try.some((q) => s.answers[q.id]);
              return (
                <article key={t.id} className="card rise">
                  <div className="row between">
                    <h3>{t.name}</h3>
                    <Pill status={M.topicStatus(s, t)} />
                  </div>
                  <p className="small" style={{ margin: "8px 0" }}><strong>Objective:</strong> {t.objective}</p>
                  <p className="small muted"><strong>Builds on:</strong> {t.needs.length ? t.needs.join(", ") : "A starting idea"}{t.earlier ? " · taught before JSS3" : ""}</p>
                  <p className="small muted"><strong>Lesson:</strong> {lesson ? "Available" : "Coming soon"} · <strong>Assessment:</strong> {tried ? "Taken" : "Not taken"}</p>
                  {lesson && <Link href={`/learnos/topic/${t.id}`} className="btn ghost" style={{ marginTop: 12 }}>Open {t.name.toLowerCase()}</Link>}
                </article>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
