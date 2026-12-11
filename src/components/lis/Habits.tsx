"use client";
import { HABITS, dayNum, dayToDate } from "@/lib/lis/engine";
import { toggleHabit, useLis, useLisReady } from "@/lib/lis/store";

export default function Habits() {
  const p = useLis();
  const ready = useLisReady();
  if (!ready) return <div className="skeleton h-48" aria-label="Loading" />;
  const today = dayNum();
  const ticked = p.habits[String(today)] ?? [];
  const week = Array.from({ length: 7 }, (_, i) => today - 6 + i);
  const weekTicks = week.reduce((a, d) => a + (p.habits[String(d)]?.length ?? 0), 0);
  return (
    <div className="grid gap-4">
      <section className="card p-5" aria-labelledby="today-h">
        <h2 id="today-h" className="text-lg font-extrabold">Today I…</h2>
        <p className="text-sm text-muted">Tick what you really did today. It is for you: be honest.</p>
        <ul className="mt-3 grid gap-2">
          {HABITS.map((h) => (
            <li key={h.id}>
              <label className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border border-line p-3 has-[:checked]:border-brand has-[:checked]:bg-good">
                <input type="checkbox" className="h-5 w-5" checked={ticked.includes(h.id)} onChange={() => toggleHabit(h.id)} />
                <span><span className="block font-semibold">{h.short}</span><span className="block text-sm">{h.label}</span></span>
              </label>
            </li>
          ))}
        </ul>
      </section>
      <section className="card p-5" aria-labelledby="week-h">
        <h2 id="week-h" className="text-lg font-extrabold">My week</h2>
        <p className="text-sm text-muted">{weekTicks} habit tick(s) in the last 7 days.</p>
        <div className="mt-3 grid grid-cols-7 gap-1 text-center" role="list" aria-label="Habits ticked each day this week">
          {week.map((d) => {
            const n = p.habits[String(d)]?.length ?? 0;
            return (
              <div key={d} role="listitem" aria-label={`${dayToDate(d).toLocaleDateString("en-GB", { weekday: "long" })}: ${n} of ${HABITS.length}`}>
                <div className="mx-auto flex h-20 w-8 items-end overflow-hidden rounded-lg bg-soft"><div className="w-full bg-brand" style={{ height: `${(n / HABITS.length) * 100}%` }} /></div>
                <div className="mt-1 text-xs text-muted">{dayToDate(d).toLocaleDateString("en-GB", { weekday: "short" })}</div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
