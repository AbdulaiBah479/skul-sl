"use client";
import Link from "next/link";
import { dayNum, recommend, summarise } from "@/lib/lis/engine";
import { useLis, useLisReady } from "@/lib/lis/store";
import { RecCard } from "./Bits";
import ProgressCard from "./ProgressCard";
import { schoolStore } from "@/lib/lis/extras";
import { progressOn } from "@/lib/lis/school";
import { OBJECTIVES } from "@/content/lis";

export default function LisHome() {
  const p = useLis();
  const ready = useLisReady();
  const school = schoolStore.use();
  if (!ready) return <div className="skeleton h-40" aria-label="Loading your plan" />;
  const sum = summarise(p);
  const recs = recommend(p, dayNum(), 4);
  return (
    <section aria-labelledby="plan-h" className="grid gap-3">
      <div className="card p-4">
        <h2 id="plan-h" className="text-lg font-extrabold">{p.nick ? `${p.nick}'s plan` : "Your plan"}</h2>
        {sum.tested === 0 ? (
          <p className="mt-1 text-sm text-muted">Nothing checked yet. Start with the short check-up so LIS knows where you are.</p>
        ) : (
          <dl className="mt-2 grid grid-cols-4 gap-2 text-center">
            {[
              [sum.tested, "checked"],
              [sum.mastered, "secure"],
              [sum.needs.length, "to work on"],
              [sum.open + sum.escalated, "rescue plans"],
            ].map(([n, l]) => (
              <div key={l as string} className="rounded-xl bg-soft p-2">
                <dd className="text-xl font-extrabold">{n}</dd>
                <dt className="text-xs text-muted">{l}</dt>
              </div>
            ))}
          </dl>
        )}
        <p className="mt-2 text-xs text-muted">{sum.tested} of {OBJECTIVES.length} skills in the draft map checked. Everything stays on this device unless you choose to share it.</p>
      </div>
      {school.joined && (
        <Link href="/lis/work" className="block rounded-2xl p-4 text-white no-underline" style={{ background: school.joined.colour }}>
          <span className="block text-lg font-extrabold"><span aria-hidden>{school.joined.emoji}</span> {school.joined.name}</span>
          <span className="block text-sm opacity-95">{(() => { const open = school.received.filter((a) => { const r = progressOn(p, a, dayNum()); return r.done < r.total; }).length; return open ? `${open} piece(s) of work to do. Tap to see.` : "You are up to date. Tap to see your work."; })()}</span>
        </Link>
      )}
      <ProgressCard />
      <h3 className="font-bold">Next steps for you</h3>
      <ul className="grid gap-2">{recs.map((r, i) => <RecCard key={i} r={r} />)}</ul>
      <div className="grid grid-cols-2 gap-2">
        <Link href="/lis/plan" className="btn btn-ghost no-underline">My study plan</Link>
        <Link href="/lis/mock" className="btn btn-ghost no-underline">Timed paper</Link>
        <Link href="/lis/visual" className="btn btn-ghost no-underline">Picture practice</Link>
        <Link href="/lis/work" className="btn btn-ghost no-underline">My school work</Link>
        <Link href="/lis/school" className="btn btn-ghost no-underline">For schools</Link>
      </div>
      <Link href="/lis/profile" className="btn btn-ghost no-underline">My profile and sharing</Link>
      <Link href="/lis/demo" className="text-center text-sm font-semibold">Try the demo with a sample class</Link>
    </section>
  );
}
