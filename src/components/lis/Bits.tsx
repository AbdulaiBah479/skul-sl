"use client";
import Link from "next/link";
import { STATUS_LABEL, type Mastery, type Recommendation } from "@/lib/lis/engine";
import { getObjective } from "@/content/lis";

const TONE: Record<Mastery, string> = {
  unknown: "border border-line bg-card text-muted",
  mastered: "bg-good",
  developing: "border border-line bg-soft",
  struggling: "bg-bad",
};
const ICON: Record<Mastery, string> = { unknown: "○", mastered: "✓", developing: "◐", struggling: "!" };

export function StatusPill({ m }: { m: Mastery }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold ${TONE[m]}`}>
      <span aria-hidden>{ICON[m]}</span>
      {STATUS_LABEL[m]}
    </span>
  );
}

export function ObjTitle({ id }: { id: string }) {
  return <>{getObjective(id)?.title ?? id}</>;
}

export function RecCard({ r }: { r: Recommendation }) {
  const icon = { teacher: "🧑‍🏫", review: "🔁", continue: "▶️", rescue: "🛟", next: "🎯", baseline: "📝" }[r.kind];
  return (
    <li>
      <Link href={r.href} className="card flex items-start gap-3 p-4 no-underline hover:border-brand">
        <span className="text-2xl" aria-hidden>{icon}</span>
        <span className="min-w-0">
          <span className="block font-bold">{r.text}</span>
          <span className="block text-sm text-muted">Why: {r.why}</span>
        </span>
      </Link>
    </li>
  );
}

export const pct = (x: number | null, digits = 0) => (x === null ? "–" : `${(x * 100).toFixed(digits)}%`);
export const pts = (x: number | null) => (x === null ? "–" : `${x >= 0 ? "+" : ""}${Math.round(x)} points`);
