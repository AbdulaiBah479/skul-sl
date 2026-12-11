"use client";
import { dayNum } from "@/lib/lis/engine";
import { badgesOf, levelOf, nextBadge, weekOf, xpOf } from "@/lib/lis/game";
import { useLis } from "@/lib/lis/store";
import Mascot from "./Mascot";

const DAY = ["S", "M", "T", "W", "T", "F", "S"];

/** Level, XP, this week and badges. All of it is worked out from the learner's own results on this device. */
export default function ProgressCard() {
  const p = useLis();
  const today = dayNum();
  const xp = xpOf(p);
  const lv = levelOf(xp);
  const week = weekOf(p, today);
  const badges = badgesOf(p, today);
  const earned = badges.filter((b) => b.earned).length;
  const nb = nextBadge(p, today);
  return (
    <section className="card p-4" aria-labelledby="prog-h">
      <div className="flex items-center gap-3">
        <Mascot size={56} mood={earned ? "cheer" : "happy"} />
        <div className="min-w-0 flex-1">
          <h2 id="prog-h" className="font-extrabold">Level {lv.level} · {lv.title}</h2>
          <div className="progress mt-1" role="progressbar" aria-valuemin={0} aria-valuemax={lv.need} aria-valuenow={lv.into} aria-label="Progress to next level"><span style={{ width: `${(lv.into / lv.need) * 100}%` }} /></div>
          <p className="mt-1 text-xs text-muted">{xp} XP · {lv.need - lv.into} to the next level. Trying counts, so every attempt earns XP.</p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between" aria-label="Days you used LIS this week">
        {week.map((d, i) => (
          <div key={d.day} className="flex flex-col items-center gap-1 text-xs text-muted">
            <span className={`flex h-8 w-8 items-center justify-center rounded-full border ${d.active ? "border-brand bg-brand font-bold text-brand-ink" : "border-line"}`}>{d.active ? "✓" : ""}</span>
            {DAY[(new Date(Date.UTC(1970, 0, 1 + d.day)).getUTCDay())]}
          </div>
        ))}
      </div>
      <p className="mt-1 text-center text-xs text-muted">{week.filter((d) => d.active).length} of the last 7 days. A missed day never resets your progress.</p>
      <h3 className="mt-3 text-sm font-bold">Badges ({earned} of {badges.length})</h3>
      <ul className="mt-1 grid grid-cols-3 gap-2 sm:grid-cols-5">
        {badges.map((b) => (
          <li key={b.id} className={`rounded-xl border p-2 text-center ${b.earned ? "pop border-brand bg-good" : "border-dashed border-line text-muted"}`} title={b.how}>
            <span className="block text-2xl" aria-hidden>{b.earned ? b.icon : "🔒"}</span>
            <span className="block text-xs font-semibold">{b.name}</span>
            <span className="sr-only">{b.earned ? "Earned." : `Locked. ${b.how}`}</span>
          </li>
        ))}
      </ul>
      {nb && <p className="mt-2 text-xs text-muted">Next badge: <strong>{nb.name}</strong>. {nb.how}</p>}
    </section>
  );
}
