"use client";
import { useMemo, useState } from "react";
import { getObjective } from "@/content/lis";
import { classCsv, classReport, RETEACH_MIN, RETEACH_SHARE } from "@/lib/lis/classes";
import { clearClass, importCodes, removeFromClass, useClass } from "@/lib/lis/store";
import { pct, pts } from "./Bits";

export default function Teacher() {
  const profiles = useClass();
  const [text, setText] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [filter, setFilter] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const rep = useMemo(() => classReport(profiles), [profiles]);

  const add = (t: string) => {
    const r = importCodes(t);
    setMsg(
      `${r.added} learner(s) added, ${r.updated} updated` + (r.failed ? `, ${r.failed} code(s) could not be read${r.firstError ? ` (${r.firstError})` : ""}` : "") + "."
    );
    if (r.added || r.updated) setText("");
  };
  const onFiles = async (files: FileList | null) => {
    if (!files) return;
    let all = "";
    for (const f of Array.from(files).slice(0, 100)) if (f.size < 200_000) all += (await f.text()) + "\n";
    add(all);
  };
  const csv = () => {
    const url = URL.createObjectURL(new Blob([classCsv(rep)], { type: "text/csv" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "skul-sl-class-report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const rows = rep.rows.filter((r) => !filter || r.cls.toLowerCase() === filter.toLowerCase());
  const classes = [...new Set(profiles.map((p) => p.cls).filter(Boolean))];

  return (
    <div className="grid gap-4">
      <section className="card p-5" aria-labelledby="imp-h">
        <h2 id="imp-h" className="text-lg font-extrabold">Add your learners</h2>
        <p className="mt-1 text-sm">Each learner makes a <strong>progress code</strong> in <em>My profile</em> and gives it to you (WhatsApp, paper, a shared file). Paste several codes, one per line, or choose the files they sent. Everything stays on <strong>this device</strong>.</p>
        <label htmlFor="codes" className="mt-3 block font-semibold">Progress codes</label>
        <textarea id="codes" className="input mt-1 h-28 font-mono text-xs" value={text} onChange={(e) => setText(e.target.value)} placeholder="LIS1.…" />
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button className="btn" disabled={!text.trim()} onClick={() => add(text)}>Add to class</button>
          <label className="btn btn-ghost cursor-pointer">
            Choose files
            <input type="file" accept=".txt,text/plain" multiple className="sr-only" onChange={(e) => { void onFiles(e.target.files); e.target.value = ""; }} />
          </label>
        </div>
        {msg && <p className="mt-2 text-sm" role="status">{msg}</p>}
        <p className="mt-3 rounded-xl bg-soft p-3 text-xs">Privacy: learners use nicknames, not full names. Only collect codes from learners who agreed to share, and follow your school&apos;s child-safeguarding rules. Learners aged under 18 should have their guardian&apos;s consent. Delete the class when the term ends.</p>
      </section>

      {rep.learners === 0 ? (
        <p className="card p-5 text-sm text-muted">No learners yet. Once you add progress codes, the class picture appears here.</p>
      ) : (
        <>
          <section className="card p-5" aria-labelledby="sum-h">
            <h2 id="sum-h" className="text-lg font-extrabold">Class summary</h2>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
              {[
                [String(rep.learners), "learners"],
                [pts(rep.avgGain), "average gain"],
                [pct(rep.avgMastery), "skills secure"],
                [pct(rep.avgRetention), "retention"],
              ].map(([n, l]) => <div key={l} className="rounded-xl bg-soft p-2"><dd className="text-lg font-extrabold">{n}</dd><dt className="text-xs text-muted">{l}</dt></div>)}
            </dl>
            <p className="mt-2 text-xs text-muted">Average gain = change between each learner&apos;s first and latest check-up on the same skills. It describes this group only and does not prove LIS caused it. Average habit days per learner: {rep.avgHabitDays === null ? "–" : rep.avgHabitDays.toFixed(1)}.</p>
          </section>

          <section className="card p-5" aria-labelledby="re-h">
            <h2 id="re-h" className="text-lg font-extrabold">Topics to reteach to the whole class</h2>
            <p className="text-sm text-muted">Flagged when at least {RETEACH_MIN} learners were checked and {Math.round(RETEACH_SHARE * 100)}% or more are not secure.</p>
            {rep.objectives.filter((o) => o.reteach).length === 0 ? (
              <p className="mt-2 text-sm">None flagged yet.</p>
            ) : (
              <ul className="mt-2 grid gap-2">
                {rep.objectives.filter((o) => o.reteach).map((o) => (
                  <li key={o.id} className="rounded-xl bg-bad p-3 text-sm"><strong>{o.title}</strong>: {o.notSecure} of {o.tested} not secure ({o.struggling} need support)</li>
                ))}
              </ul>
            )}
            <details className="mt-3">
              <summary className="cursor-pointer text-sm font-semibold">All checked topics</summary>
              <div className="mt-2 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead><tr className="border-b border-line"><th className="p-2">Topic</th><th className="p-2">Checked</th><th className="p-2">Not secure</th></tr></thead>
                  <tbody>{rep.objectives.map((o) => <tr key={o.id} className="border-b border-line"><td className="p-2">{o.title}</td><td className="p-2">{o.tested}</td><td className="p-2">{o.notSecure}</td></tr>)}</tbody>
                </table>
              </div>
            </details>
          </section>

          <section className="card p-5" aria-labelledby="l-h">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="l-h" className="text-lg font-extrabold">Learners</h2>
              {classes.length > 1 && (
                <select className="input !w-auto" aria-label="Filter by class code" value={filter} onChange={(e) => setFilter(e.target.value)}>
                  <option value="">All classes</option>
                  {classes.map((c) => <option key={c}>{c}</option>)}
                </select>
              )}
            </div>
            <p className="text-sm text-muted">Learners waiting for a teacher come first, then those who need the most support.</p>
            <ul className="mt-3 grid gap-2">
              {rows.map((r) => {
                const key = r.key;
                return (
                  <li key={key} className={`rounded-xl border p-3 text-sm ${r.escalated.length ? "border-red-500 bg-bad" : "border-line"}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <strong>{r.nick}{r.cls ? ` · ${r.cls}` : ""}</strong>
                      <span className="text-xs text-muted">{r.mastered}/{r.tested} skills secure</span>
                    </div>
                    {r.escalated.length > 0 && <p className="mt-1">🧑‍🏫 Needs you: {r.escalated.map((id) => getObjective(id)!.title).join("; ")}</p>}
                    {r.struggling.length > 0 && <p className="mt-1">Needs support: {r.struggling.map((id) => getObjective(id)!.title).join("; ")}</p>}
                    {r.top && <p className="mt-1 text-xs text-muted">Suggested next step: {r.top.text}. {r.top.why}</p>}
                    <button className="mt-2 text-xs underline" onClick={() => removeFromClass(key)}>Remove</button>
                  </li>
                );
              })}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <button className="btn btn-ghost" onClick={csv}>Download class report (CSV)</button>
              {!confirmClear ? (
                <button className="btn btn-ghost" onClick={() => setConfirmClear(true)}>Delete the whole class</button>
              ) : (
                <span className="flex items-center gap-2 text-sm" role="alert">
                  Delete all {rep.learners} learners from this device?
                  <button className="btn" onClick={() => { clearClass(); setConfirmClear(false); setMsg("Class deleted from this device."); }}>Yes, delete</button>
                  <button className="btn btn-ghost" onClick={() => setConfirmClear(false)}>Cancel</button>
                </span>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
