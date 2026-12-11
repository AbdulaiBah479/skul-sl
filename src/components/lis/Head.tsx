"use client";
import Link from "next/link";
import { useMemo } from "react";
import { classReport } from "@/lib/lis/classes";
import { useClass } from "@/lib/lis/store";
import type { LisProfile } from "@/lib/lis/engine";
import PrintButton from "./PrintButton";

const pct = (x: number | null) => (x === null ? "needs more data" : `${Math.round(x * 100)}%`);
const pp = (x: number | null) => (x === null ? "needs more data" : `${x >= 0 ? "+" : ""}${Math.round(x)} points`);

/** School-wide view built from the learner codes on this device: one row per class, then where the school should put its effort. */
export default function Head() {
  const all = useClass();
  const groups = useMemo(() => {
    const m = new Map<string, LisProfile[]>();
    for (const p of all) m.set(p.cls || "No class set", [...(m.get(p.cls || "No class set") ?? []), p]);
    return [...m.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([cls, ps]) => ({ cls, rep: classReport(ps) }));
  }, [all]);
  const whole = useMemo(() => classReport(all), [all]);
  if (all.length === 0) {
    return (
      <div className="card p-5 text-sm">
        <p>No learners yet. Add progress codes on the <Link href="/lis/teacher">teacher page</Link> (one class at a time, using each learner’s class code), or <Link href="/lis/demo">load the sample classes</Link> to see how this looks.</p>
      </div>
    );
  }
  const schoolWide = whole.objectives.filter((o) => o.reteach).slice(0, 5);
  const needHelp = whole.rows.filter((r) => r.escalated.length > 0).length;
  return (
    <div className="grid gap-4">
      <section className="card p-5" aria-labelledby="sw-h">
        <h2 id="sw-h" className="text-lg font-extrabold">School summary</h2>
        <dl className="mt-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
          {[
            [all.length, "learners"],
            [groups.length, "classes"],
            [needHelp, "need a teacher now"],
            [pct(whole.avgMastery), "skills secure (of those checked)"],
          ].map(([n, l]) => <div key={String(l)} className="rounded-xl bg-soft p-2"><dd className="text-lg font-extrabold">{n}</dd><dt className="text-xs text-muted">{l}</dt></div>)}
        </dl>
        <p className="mt-2 text-xs text-muted">These numbers describe the learners whose codes were added. They are not a measure of the whole school, and no comparison group has been used.</p>
      </section>
      <section className="card p-5" aria-labelledby="cls-h">
        <h2 id="cls-h" className="text-lg font-extrabold">Class by class</h2>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead><tr className="border-b border-line"><th className="p-2">Class</th><th className="p-2">Learners</th><th className="p-2">Skills secure</th><th className="p-2">Average gain</th><th className="p-2">Need a teacher</th><th className="p-2">Topics to reteach</th></tr></thead>
            <tbody>
              {groups.map(({ cls, rep }) => (
                <tr key={cls} className="border-b border-line align-top">
                  <th scope="row" className="p-2">{cls}</th>
                  <td className="p-2">{rep.learners}</td>
                  <td className="p-2">{pct(rep.avgMastery)}</td>
                  <td className="p-2">{pp(rep.avgGain)}</td>
                  <td className="p-2">{rep.rows.filter((r) => r.escalated.length).length}</td>
                  <td className="p-2">{rep.objectives.filter((o) => o.reteach).map((o) => o.title).join("; ") || "none flagged"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="card p-5" aria-labelledby="eff-h">
        <h2 id="eff-h" className="text-lg font-extrabold">Where to put effort first</h2>
        {schoolWide.length === 0 ? <p className="mt-1 text-sm">No topic is flagged across the school yet.</p> : (
          <ol className="mt-2 grid list-decimal gap-1 pl-5 text-sm">
            {schoolWide.map((o) => <li key={o.id}><strong>{o.title}</strong>: {o.notSecure} of {o.tested} checked learners are not secure.</li>)}
          </ol>
        )}
        <p className="mt-2 text-xs text-muted">A topic is flagged when at least 3 learners were checked and 40% or more are not secure.</p>
      </section>
      <div className="no-print"><PrintButton label="Print this overview" /></div>
    </div>
  );
}
