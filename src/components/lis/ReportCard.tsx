"use client";
import { OBJECTIVES, SUBJECTS } from "@/content/lis";
import { impactOf, statusMap, summarise } from "@/lib/lis/engine";
import { levelOf, xpOf } from "@/lib/lis/game";
import { useLis, useLisReady } from "@/lib/lis/store";
import PrintButton from "./PrintButton";

const WORD = { mastered: "Secure", developing: "Getting there", struggling: "Needs help", unknown: "Not checked" } as const;

/** A one-page learner report to print or save as PDF. It uses only this learner's own results. */
export default function ReportCard() {
  const p = useLis();
  const ready = useLisReady();
  if (!ready) return <div className="skeleton h-40" aria-label="Loading" />;
  const sum = summarise(p);
  const st = statusMap(p);
  const imp = impactOf(p);
  const lvl = levelOf(xpOf(p));
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  if (sum.tested === 0) return <p className="card p-5 text-sm">Nothing has been checked yet, so there is nothing to report. Take a check-up first.</p>;
  return (
    <article className="card p-6" aria-labelledby="rc-h">
      <header className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="rc-h" className="text-xl font-extrabold">Learning report: {p.nick || "Learner"}</h2>
        <p className="text-sm text-muted">{p.cls ? `Class ${p.cls} · ` : ""}{today}</p>
      </header>
      <dl className="mt-3 grid grid-cols-2 gap-2 text-center sm:grid-cols-4">
        {[
          [sum.tested, "skills checked"],
          [sum.mastered, "secure"],
          [sum.needs.length, "to work on"],
          [`Level ${lvl.level}`, lvl.title],
        ].map(([n, l]) => <div key={String(l)} className="rounded-xl bg-soft p-2"><dd className="text-lg font-extrabold">{n}</dd><dt className="text-xs text-muted">{l}</dt></div>)}
      </dl>
      {SUBJECTS.map((s) => {
        const rows = OBJECTIVES.filter((o) => o.subject === s.id && st[o.id] !== "unknown");
        if (!rows.length) return null;
        return (
          <section key={s.id} className="mt-4">
            <h3 className="font-bold">{s.emoji} {s.title}</h3>
            <table className="mt-1 w-full text-left text-sm">
              <thead className="sr-only"><tr><th>Skill</th><th>Status</th></tr></thead>
              <tbody>{rows.map((o) => <tr key={o.id} className="border-b border-line"><td className="p-1.5">{o.title}</td><td className="p-1.5 font-semibold">{WORD[st[o.id]]}</td></tr>)}</tbody>
            </table>
          </section>
        );
      })}
      <section className="mt-4 text-sm">
        <h3 className="font-bold">Habits and effort</h3>
        <p>{imp.activeDays} days used and {imp.habitDays} days with a study habit. {sum.open ? `${sum.open} rescue plan${sum.open === 1 ? " is" : "s are"} open.` : "No rescue plans are open."}</p>
        {imp.gain !== null && <p>Change between first and latest check-up on the same skills: {imp.gain >= 0 ? "+" : ""}{Math.round(imp.gain)} percentage points.</p>}
      </section>
      <section className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
        <div className="rounded-xl border border-line p-3"><p className="font-bold">Teacher comment</p><div className="h-16" /></div>
        <div className="rounded-xl border border-line p-3"><p className="font-bold">Parent or guardian signature</p><div className="h-16" /></div>
      </section>
      <p className="mt-3 text-xs text-muted">This report comes from the Skul SL Learning Intelligence System. It is a draft tool: the skills map has not been reviewed by a teacher yet, so use it alongside the teacher’s own judgement.</p>
      <div className="no-print mt-4"><PrintButton label="Print or save as PDF" /></div>
    </article>
  );
}
