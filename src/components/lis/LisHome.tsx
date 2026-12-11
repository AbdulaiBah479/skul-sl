"use client";
import Link from "next/link";
import { dayNum, recommend, summarise } from "@/lib/lis/engine";
import { useLis, useLisReady } from "@/lib/lis/store";
import { RecCard } from "./Bits";
import { OBJECTIVES } from "@/content/lis";

export default function LisHome() {
  const p = useLis();
  const ready = useLisReady();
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
      <h3 className="font-bold">Next steps for you</h3>
      <ul className="grid gap-2">{recs.map((r, i) => <RecCard key={i} r={r} />)}</ul>
      <div className="grid grid-cols-2 gap-2">
        <Link href="/lis/plan" className="btn btn-ghost no-underline">My study plan</Link>
        <Link href="/lis/mock" className="btn btn-ghost no-underline">Timed paper</Link>
      </div>
      <Link href="/lis/profile" className="btn btn-ghost no-underline">My profile and sharing</Link>
    </section>
  );
}
