"use client";
import Link from "next/link";
import { useState } from "react";
import { STAGES, SUBJECTS, getObjective, objectivesFor, unlocks, type CoreSubject } from "@/content/lis";
import { statusMap } from "@/lib/lis/engine";
import { useLis } from "@/lib/lis/store";
import { StatusPill } from "./Bits";

/** The draft curriculum map: every skill, what it builds on, what it unlocks, and (on this device) where the learner stands. */
export default function MapView() {
  const p = useLis();
  const st = statusMap(p);
  const [subject, setSubject] = useState<CoreSubject>("maths");
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Subject">
        {SUBJECTS.map((s) => <button key={s.id} className="chip" aria-pressed={subject === s.id} onClick={() => setSubject(s.id)}>{s.emoji} {s.title}</button>)}
      </div>
      {STAGES.map((g) => {
        const list = objectivesFor(subject, g.id);
        if (!list.length) return null;
        return (
          <section key={g.id} className="mt-5" aria-labelledby={`g-${g.id}`}>
            <h2 id={`g-${g.id}`} className="text-lg font-extrabold">{g.title} <span className="text-sm font-normal text-muted">· {g.classes}{g.exam ? ` · ${g.exam}` : ""}</span></h2>
            <ul className="mt-2 grid gap-2">
              {list.map((o) => (
                <li key={o.id} className="card p-3">
                  <details>
                    <summary className="flex cursor-pointer items-start justify-between gap-3">
                      <span className="min-w-0 font-semibold">{o.title}</span>
                      <span className="shrink-0"><StatusPill m={st[o.id]} /></span>
                    </summary>
                    <p className="mt-2 text-sm">You can: {o.can}</p>
                    {o.prereqs.length > 0 && (
                      <p className="mt-2 text-sm"><strong>Builds on:</strong> {o.prereqs.map((q, i) => <span key={q}>{i > 0 && ", "}{getObjective(q)!.title}</span>)}</p>
                    )}
                    {unlocks(o.id).length > 0 && (
                      <p className="mt-1 text-sm"><strong>Leads to:</strong> {unlocks(o.id).map((u, i) => <span key={u.id}>{i > 0 && ", "}{u.title}</span>)}</p>
                    )}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Link href={`/lis/practice/${o.id}`} className="btn btn-ghost no-underline text-sm">Practise</Link>
                      <Link href={`/lis/rescue/${o.id}`} className="btn btn-ghost no-underline text-sm">Rescue plan</Link>
                      {o.lesson && <Link href={`/learn/${o.lesson.join("/")}`} className="btn btn-ghost no-underline text-sm">Full lesson</Link>}
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
