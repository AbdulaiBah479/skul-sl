"use client";
import { useState } from "react";
import { feedbackStore } from "@/lib/lis/extras";

const Q: [keyof { gaps: 1; action: 1; time: 1 }, string][] = [
  ["gaps", "This view helped me see which learners have gaps"],
  ["action", "It helped me decide what to do next with them"],
  ["time", "It was quick enough to use in a busy week"],
];

/** Teacher usefulness: three quick ratings and a note, kept on this device and exportable for the pilot team. */
export default function Feedback() {
  const list = feedbackStore.use();
  const [v, setV] = useState({ gaps: 0, action: 0, time: 0 });
  const [note, setNote] = useState("");
  const ok = v.gaps && v.action && v.time;
  const avg = (k: "gaps" | "action" | "time") => (list.length ? (list.reduce((a, f) => a + f[k], 0) / list.length).toFixed(1) : "–");
  const exportCsv = () => {
    const esc = (s: string) => `"${s.replace(/"/g, '""').replace(/^([=+\-@])/, "'$1")}"`;
    const csv = ["date,gaps,action,time,note", ...list.map((f) => [f.date, f.gaps, f.action, f.time, esc(f.note)].join(","))].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "lis-teacher-feedback.csv";
    a.click();
  };
  return (
    <section className="card p-5" aria-labelledby="fb-h">
      <h2 id="fb-h" className="text-lg font-extrabold">Is this useful to you? (teacher usefulness)</h2>
      <p className="text-sm text-muted">Rate from 1 (not at all) to 5 (very). It is stored on this device only. Export it to share with the pilot team.</p>
      {Q.map(([k, label]) => (
        <fieldset key={k} className="mt-3">
          <legend className="text-sm font-semibold">{label}</legend>
          <div className="mt-1 flex gap-2">{[1, 2, 3, 4, 5].map((n) => (
            <label key={n} className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border ${v[k] === n ? "border-brand bg-good" : "border-line"}`}>
              <input type="radio" className="sr-only" name={k} checked={v[k] === n} onChange={() => setV({ ...v, [k]: n })} />{n}
            </label>
          ))}</div>
        </fieldset>
      ))}
      <label className="mt-3 grid gap-1 text-sm font-semibold">What would make it more useful? (no learner names please)
        <textarea className="rounded-xl border border-line bg-card p-3" rows={2} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn" disabled={!ok} onClick={() => { feedbackStore.set((l) => [...l, { id: String(Date.now()), date: new Date().toISOString().slice(0, 10), gaps: v.gaps as 1, action: v.action as 1, time: v.time as 1, note: note.slice(0, 300) }].slice(-200)); setV({ gaps: 0, action: 0, time: 0 }); setNote(""); }}>Save my answer</button>
        {list.length > 0 && <button className="btn btn-ghost" onClick={exportCsv}>Export {list.length} answer(s)</button>}
      </div>
      {list.length > 0 && <p className="mt-2 text-sm">Average so far: gaps {avg("gaps")}, next steps {avg("action")}, time {avg("time")} (from {list.length}).</p>}
    </section>
  );
}
