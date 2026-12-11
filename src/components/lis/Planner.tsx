"use client";
import Link from "next/link";
import { useMemo } from "react";
import { getObjective, SUBJECTS } from "@/content/lis";
import type { CoreSubject, StageId } from "@/content/lis/types";
import { studyPlan } from "@/lib/lis/exam";
import { planStore } from "@/lib/lis/extras";
import { dayNum } from "@/lib/lis/engine";
import { useLis, useLisReady } from "@/lib/lis/store";

const STAGES: [StageId, string][] = [["upper", "Class 4 to 6"], ["jss", "JSS1 to JSS3"], ["sss", "SSS1 to SSS3"]];

/** A weekly revision plan built from the learner's own results by simple rules. Every item says why it is there. */
export default function Planner() {
  const p = useLis();
  const ready = useLisReady();
  const s = planStore.use();
  const plan = useMemo(() => studyPlan(p, s.subject, s.stage, s.perWeek), [p, s]);
  if (!ready) return <div className="skeleton h-48" aria-label="Loading" />;
  const days = s.examDay ? Math.ceil((new Date(s.examDay + "T00:00:00").getTime() - Date.now()) / 86400000) : null;
  const weeks = days !== null && days > 0 ? Math.max(1, Math.ceil(days / 7)) : null;
  const set = (patch: Partial<typeof s>) => planStore.set((x) => ({ ...x, ...patch }));
  return (
    <div className="grid gap-3">
      <div className="card grid gap-3 p-5">
        <h2 className="text-lg font-extrabold">My study plan</h2>
        <label className="grid gap-1 text-sm font-semibold">Subject
          <select className="rounded-xl border border-line bg-card p-3" value={s.subject} onChange={(e) => set({ subject: e.target.value as CoreSubject })}>{SUBJECTS.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select>
        </label>
        <label className="grid gap-1 text-sm font-semibold">Level
          <select className="rounded-xl border border-line bg-card p-3" value={s.stage} onChange={(e) => set({ stage: e.target.value as StageId })}>{STAGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
        <label className="grid gap-1 text-sm font-semibold">Skills I can work on each week
          <input type="number" min={1} max={10} className="rounded-xl border border-line bg-card p-3" value={s.perWeek} onChange={(e) => set({ perWeek: Math.min(10, Math.max(1, Number(e.target.value) || 1)) })} />
        </label>
        <label className="grid gap-1 text-sm font-semibold">My exam or test date (optional)
          <input type="date" className="rounded-xl border border-line bg-card p-3" value={s.examDay} onChange={(e) => set({ examDay: e.target.value })} />
        </label>
        {days !== null && <p className="text-sm">{days > 0 ? `${days} days to go (about ${weeks} weeks). Start early and review little and often.` : "That date has passed. Pick a new one."}</p>}
      </div>
      <div className="card p-5">
        <h3 className="font-bold">This week</h3>
        {plan.length === 0 ? (
          <p className="mt-1 text-sm text-muted">Nothing to add. Do the check-up first so the plan knows where you stand.</p>
        ) : (
          <ol className="mt-2 grid gap-2">{plan.map((it) => (
            <li key={it.obj} className="rounded-xl border border-line p-3">
              <Link href={`/lis/practice/${it.obj}`} className="font-semibold">{getObjective(it.obj)?.title}</Link>
              <p className="text-sm text-muted">Why: {it.why}</p>
            </li>
          ))}</ol>
        )}
        <p className="mt-3 text-xs text-muted">Plan made on day {dayNum()} from your own results, by plain rules. It is a guide, so ask your teacher if something looks wrong.</p>
        <div className="mt-3 flex flex-wrap gap-2"><Link href="/lis/mock" className="btn btn-ghost no-underline">Take a timed paper</Link><Link href="/lis/habits" className="btn btn-ghost no-underline">Study habits</Link></div>
      </div>
    </div>
  );
}
