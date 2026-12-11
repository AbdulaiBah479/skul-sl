"use client";
import Link from "next/link";
import { useState } from "react";
import { getObjective } from "@/content/lis";
import { dayNum, dayToDate } from "@/lib/lis/engine";
import { schoolStore } from "@/lib/lis/extras";
import { decodeAssignment, decodeSchool, progressOn } from "@/lib/lis/school";
import { useLis } from "@/lib/lis/store";

/** The learner's side: join a school with its code, add assignments from the teacher, and see what is due. */
export default function MyWork() {
  const st = schoolStore.use();
  const p = useLis();
  const [text, setText] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const today = dayNum();

  const add = () => {
    const t = text.trim();
    if (!t) return;
    if (t.startsWith("SCH1.")) {
      const d = decodeSchool(t);
      if (!d.ok) return setMsg({ ok: false, t: d.error });
      schoolStore.set((s) => ({ ...s, joined: d.school }));
      setMsg({ ok: true, t: `You joined ${d.school.name}.` });
    } else {
      const d = decodeAssignment(t);
      if (!d.ok) return setMsg({ ok: false, t: d.error });
      schoolStore.set((s) => ({ ...s, received: [d.assignment, ...s.received.filter((x) => x.id !== d.assignment.id)].slice(0, 30) }));
      setMsg({ ok: true, t: `Added “${d.assignment.title}”.` });
    }
    setText("");
  };

  return (
    <div className="grid gap-3">
      {st.joined && (
        <div className="rounded-2xl p-4 text-white" style={{ background: st.joined.colour }}>
          <p className="text-lg font-extrabold"><span aria-hidden>{st.joined.emoji}</span> {st.joined.name}</p>
          <button className="mt-1 text-sm underline" onClick={() => schoolStore.set((s) => ({ ...s, joined: null }))}>Leave this school</button>
        </div>
      )}
      <section className="card grid gap-2 p-5" aria-labelledby="add-h">
        <h2 id="add-h" className="text-lg font-extrabold">Add a code from your teacher</h2>
        <p className="text-sm text-muted">Paste your school code (starts with SCH1) or an assignment code (starts with ASG1).</p>
        <textarea className="rounded-xl border border-line bg-card p-3 font-mono text-xs" rows={3} value={text} onChange={(e) => setText(e.target.value)} aria-label="Code from your teacher" placeholder="SCH1… or ASG1…" />
        <button className="btn" disabled={!text.trim()} onClick={add}>Add</button>
        {msg && <p role="status" className={`rounded-xl p-3 text-sm ${msg.ok ? "bg-good" : "bg-bad"}`}>{msg.t}</p>}
      </section>
      <section aria-labelledby="work-h" className="grid gap-2">
        <h2 id="work-h" className="text-lg font-extrabold">My work</h2>
        {st.received.length === 0 && <p className="card p-4 text-sm text-muted">No assignments yet. When your teacher gives you an assignment code, add it above.</p>}
        {st.received.map((a) => {
          const pr = progressOn(p, a, today);
          return (
            <article key={a.id} className="card p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold">{a.title}</h3>
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${pr.done === pr.total ? "bg-good" : pr.overdue ? "bg-bad" : "bg-soft"}`}>{pr.done === pr.total ? "All done 🎉" : pr.overdue ? "Overdue" : `${pr.done} of ${pr.total}`}</span>
              </div>
              {a.due && <p className="text-xs text-muted">Due {dayToDate(a.due).toLocaleDateString()}</p>}
              <div className="progress mt-2" aria-hidden><span style={{ width: `${(pr.done / pr.total) * 100}%` }} /></div>
              <ul className="mt-2 grid gap-1">
                {pr.perObj.map((x) => (
                  <li key={x.id}><Link href={`/lis/practice/${x.id}`} className="flex min-h-[44px] items-center justify-between rounded-xl border border-line px-3 no-underline hover:border-brand">
                    <span className="text-sm">{getObjective(x.id)?.title}</span><span aria-label={x.secure ? "secure" : x.tried ? "in progress" : "not started"}>{x.secure ? "✅" : x.tried ? "◐" : "○"}</span>
                  </Link></li>
                ))}
              </ul>
              <button className="mt-2 text-xs underline" onClick={() => schoolStore.set((s) => ({ ...s, received: s.received.filter((x) => x.id !== a.id) }))}>Remove</button>
            </article>
          );
        })}
      </section>
    </div>
  );
}
