"use client";
import { impactOf, type Impact } from "@/lib/lis/engine";
import { useLis, useLisReady } from "@/lib/lis/store";
import { pct, pts } from "./Bits";
import { mockStore } from "@/lib/lis/extras";

export function ImpactTable({ i, who }: { i: Impact; who: string }) {
  const rows: [string, string, string][] = [
    ["Learning gains", i.gain === null ? "Needs a baseline and a later check-up on the same skill" : `${pts(i.gain)} on ${i.baselineN} skill(s)`, "Change between first and latest check-up"],
    ["Mastery", i.masteryShare === null ? "No skills checked yet" : `${pct(i.masteryShare)} of checked skills are secure`, "Share of checked skills at 2 out of 3 or better"],
    ["Retention", i.retention === null ? "No delayed reviews done yet" : `${pct(i.retention)} on ${i.reviewN} delayed review(s)`, "Score on reviews 1, 3 and 7 days after teaching"],
    ["Learning habits", i.habitDays === 0 ? "No habits ticked yet" : `${i.habitTicks} tick(s) over ${i.habitDays} day(s)`, "Self-reported use of recall, planning and reflection"],
    ["Access & engagement", `${i.activeDays} active day(s)${i.offlineShare === null ? "" : `, ${pct(i.offlineShare)} of attempts offline`}`, "Days used and use without internet"],
  ];
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">Measured indicators for {who}</caption>
        <thead><tr className="border-b border-line"><th className="p-2">Indicator</th><th className="p-2">What the data show</th><th className="hidden p-2 sm:table-cell">How it is measured</th></tr></thead>
        <tbody>
          {rows.map(([a, b, c]) => (
            <tr key={a} className="border-b border-line align-top"><th scope="row" className="p-2 font-semibold">{a}</th><td className="p-2">{b}</td><td className="hidden p-2 text-muted sm:table-cell">{c}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function Impact() {
  const p = useLis();
  const ready = useLisReady();
  const mocks = mockStore.use();
  if (!ready) return <div className="skeleton h-48" aria-label="Loading" />;
  const first = mocks[0], last = mocks[mocks.length - 1];
  return (
    <div className="grid gap-3">
      <div className="card p-5">
        <h2 className="text-lg font-extrabold">My measured progress</h2>
        <p className="mt-1 text-sm text-muted">These numbers come only from what you have done in Skul SL. They show change in your own skills; they do not predict exam results.</p>
        <div className="mt-3"><ImpactTable i={impactOf(p)} who="me" /></div>
      </div>
      <div className="card p-5" aria-labelledby="exam-h">
        <h2 id="exam-h" className="text-lg font-extrabold">Exam readiness (timed papers)</h2>
        {mocks.length === 0 ? <p className="mt-1 text-sm text-muted">No timed papers yet. <a href="/lis/mock">Try one</a>.</p> : (
          <p className="mt-1 text-sm">{mocks.length} paper(s). First: {first.score}/{first.n}. Latest: {last.score}/{last.n} in {Math.floor(last.secs / 60)} min {last.secs % 60} s. {mocks.length > 1 ? `Change: ${Math.round((last.score / last.n - first.score / first.n) * 100)} percentage points (papers differ, so this is only a rough guide).` : "Take another to see a change."}</p>
        )}
      </div>
    </div>
  );
}
