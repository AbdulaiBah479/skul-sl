"use client";
import { useMemo, useState } from "react";
import type { Visual } from "@/lib/lis/engine";

const fmt = (v: number) => String(Number(v.toFixed(2)));

/** Pictures drawn in code, so they work offline, scale on any screen and follow the light or dark theme. */
export function VisualView({ v }: { v: Visual }) {
  if (v.kind === "fraction") {
    const w = 300, h = 44, seg = w / v.parts;
    return (
      <svg viewBox={`0 0 ${w + 4} ${h + 4}`} className="mx-auto mt-3 w-full max-w-sm" role="img" aria-label={`A bar split into ${v.parts} equal parts. Some parts are shaded.`}>
        {Array.from({ length: v.parts }, (_, i) => (
          <rect key={i} x={2 + i * seg} y={2} width={seg} height={h} fill={i < v.shaded ? "var(--brand)" : "var(--card)"} stroke="var(--ink)" strokeWidth={2} />
        ))}
      </svg>
    );
  }
  if (v.kind === "plot") {
    const R = v.range, S = 28, size = (2 * R) * S + 40, o = size / 2;
    const px = (n: number) => o + n * S, py = (n: number) => o - n * S;
    const nums = Array.from({ length: 2 * R + 1 }, (_, i) => i - R);
    return (
      <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto mt-3 w-full max-w-xs" role="img" aria-label={`A grid with an x-axis and a y-axis, each from ${-R} to ${R}, and a point marked A.`}>
        {nums.map((n) => (
          <g key={n}>
            <line x1={px(n)} x2={px(n)} y1={py(-R)} y2={py(R)} stroke="var(--line)" strokeWidth={1} />
            <line x1={px(-R)} x2={px(R)} y1={py(n)} y2={py(n)} stroke="var(--line)" strokeWidth={1} />
            {n !== 0 && <text x={px(n)} y={o + 14} textAnchor="middle" fontSize={10} fill="var(--muted)">{n}</text>}
            {n !== 0 && <text x={o - 5} y={py(n) + 3} textAnchor="end" fontSize={10} fill="var(--muted)">{n}</text>}
          </g>
        ))}
        <line x1={px(-R)} x2={px(R)} y1={o} y2={o} stroke="var(--ink)" strokeWidth={2} />
        <line x1={o} x2={o} y1={py(-R)} y2={py(R)} stroke="var(--ink)" strokeWidth={2} />
        <text x={px(R) + 4} y={o + 4} fontSize={11} fill="var(--ink)">x</text>
        <text x={o + 5} y={py(R) - 4} fontSize={11} fill="var(--ink)">y</text>
        <circle cx={px(v.x)} cy={py(v.y)} r={6} fill="var(--accent)" />
        <text x={px(v.x) + 9} y={py(v.y) - 8} fontSize={14} fontWeight={700} fill="var(--accent)">A</text>
      </svg>
    );
  }
  const W = 340, x0 = 24, x1 = 316;
  const x = (n: number) => x0 + ((n - v.min) / (v.max - v.min)) * (x1 - x0);
  const ticks: number[] = [];
  for (let n = v.min; n <= v.max + 1e-9; n += v.step) ticks.push(Number(n.toFixed(4)));
  const every = ticks.length > 11 ? 2 : 1;
  return (
    <svg viewBox={`0 0 ${W} 84`} className="mx-auto mt-3 w-full max-w-md" role="img" aria-label={`A number line from ${fmt(v.min)} to ${fmt(v.max)} in steps of ${fmt(v.step)}, with an arrow pointing at one position.`}>
      <line x1={x0} x2={x1} y1={52} y2={52} stroke="var(--ink)" strokeWidth={2.5} />
      {ticks.map((n, i) => (
        <g key={i}>
          <line x1={x(n)} x2={x(n)} y1={45} y2={59} stroke="var(--ink)" strokeWidth={2} />
          {i % every === 0 && <text x={x(n)} y={76} textAnchor="middle" fontSize={12} fill="var(--ink)">{fmt(n)}</text>}
        </g>
      ))}
      <path d={`M${x(v.mark)} 46 l-8 -16 h16 z`} fill="var(--accent)" />
      <line x1={x(v.mark)} x2={x(v.mark)} y1={10} y2={30} stroke="var(--accent)" strokeWidth={3} />
    </svg>
  );
}

const TONES = ["#14803c", "#1c6fd1", "#b45309", "#8b5cf6", "#be123c"];

/** Tap a word on the left, then its partner on the right. Tap a joined word again to undo. */
export function MatchGame({ pairs, locked, onSubmit }: { pairs: [string, string][]; locked: boolean; onSubmit: (allRight: boolean) => void }) {
  const order = useMemo(() => {
    const idx = pairs.map((_, i) => i);
    // a fixed rotation (not random) so the right-hand column never lines up with the left
    return idx.map((_, i) => idx[(i + 1 + (pairs.length > 2 ? 1 : 0)) % idx.length]);
  }, [pairs]);
  const [sel, setSel] = useState<number | null>(null);
  const [joined, setJoined] = useState<Record<number, number>>({}); // left index -> right index (original pair index)
  const rightOwner = (r: number) => Object.keys(joined).map(Number).find((l) => joined[l] === r);
  const done = Object.keys(joined).length === pairs.length;
  const tapLeft = (l: number) => {
    if (locked) return;
    if (l in joined) {
      const j = { ...joined };
      delete j[l];
      setJoined(j);
      setSel(null);
    } else setSel(sel === l ? null : l);
  };
  const tapRight = (r: number) => {
    if (locked) return;
    const owner = rightOwner(r);
    if (owner !== undefined) {
      const j = { ...joined };
      delete j[owner];
      setJoined(j);
      return;
    }
    if (sel === null) return;
    setJoined({ ...joined, [sel]: r });
    setSel(null);
  };
  const colour = (l: number) => TONES[l % TONES.length];
  return (
    <div className="mt-3">
      <p className="text-xs text-muted">Tap a word on the left, then its partner on the right.</p>
      <div className="mt-2 grid grid-cols-2 gap-3">
        <div className="grid gap-2" role="group" aria-label="Words">
          {pairs.map(([a], l) => {
            const j = l in joined;
            const ok = locked && joined[l] === l;
            const bad = locked && j && joined[l] !== l;
            return (
              <button key={l} type="button" onClick={() => tapLeft(l)} aria-pressed={sel === l || j}
                className={`min-h-[48px] rounded-xl border-2 px-3 py-2 text-left font-semibold ${ok ? "bg-good" : bad ? "bg-bad" : "bg-bg"}`}
                style={{ borderColor: sel === l ? "var(--ink)" : j ? colour(l) : "var(--line)" }}>
                {j && <span className="mr-1" style={{ color: colour(l) }} aria-hidden>●</span>}{a}
                {j && <span className="sr-only"> joined to {pairs[joined[l]][1]}</span>}
              </button>
            );
          })}
        </div>
        <div className="grid gap-2" role="group" aria-label="Partners">
          {order.map((r) => {
            const owner = rightOwner(r);
            const ok = locked && owner === r;
            const bad = locked && owner !== undefined && owner !== r;
            return (
              <button key={r} type="button" onClick={() => tapRight(r)}
                className={`min-h-[48px] rounded-xl border-2 px-3 py-2 text-left ${ok ? "bg-good" : bad ? "bg-bad" : "bg-bg"}`}
                style={{ borderColor: owner !== undefined ? colour(owner) : "var(--line)" }}>
                {owner !== undefined && <span className="mr-1" style={{ color: colour(owner) }} aria-hidden>●</span>}{pairs[r][1]}
              </button>
            );
          })}
        </div>
      </div>
      {!locked && (
        <button type="button" className="btn mt-3" disabled={!done} onClick={() => onSubmit(pairs.every((_, l) => joined[l] === l))}>
          Check my matches
        </button>
      )}
      {locked && (
        <ul className="mt-3 list-disc pl-5 text-sm">
          {pairs.map(([a, b]) => <li key={a}>{a} → {b}</li>)}
        </ul>
      )}
    </div>
  );
}

const PERM: Record<number, number[]> = { 3: [1, 2, 0], 4: [2, 0, 3, 1], 5: [3, 0, 4, 1, 2] };

/** Tap the items in the right order. They fill numbered slots; tap a placed item to take it back out. */
export function OrderGame({ items, locked, onSubmit }: { items: string[]; locked: boolean; onSubmit: (allRight: boolean) => void }) {
  const show = useMemo(() => {
    const idx = items.map((_, i) => i);
    return (PERM[items.length] ?? [...idx].reverse()).map((i) => idx[i]);
  }, [items]);
  const [placed, setPlaced] = useState<number[]>([]); // original indexes, in the order the learner tapped them
  const done = placed.length === items.length;
  const tap = (i: number) => {
    if (locked) return;
    setPlaced(placed.includes(i) ? placed.filter((x) => x !== i) : [...placed, i]);
  };
  return (
    <div className="mt-3">
      <p className="text-xs text-muted">Tap the items in the right order. Tap a numbered one to take it back.</p>
      <div className="mt-2 grid gap-2" role="group" aria-label="Items to put in order">
        {show.map((i) => {
          const n = placed.indexOf(i);
          const ok = locked && n === i;
          const bad = locked && n !== -1 && n !== i;
          return (
            <button key={i} type="button" onClick={() => tap(i)} aria-pressed={n !== -1}
              className={`flex min-h-[48px] items-center gap-3 rounded-xl border-2 px-3 py-2 text-left ${ok ? "bg-good" : bad ? "bg-bad" : "bg-bg"}`}
              style={{ borderColor: n !== -1 ? "var(--brand)" : "var(--line)" }}>
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-line font-extrabold" aria-hidden>{n !== -1 ? n + 1 : ""}</span>
              <span>{items[i]}{n !== -1 && <span className="sr-only"> (place {n + 1})</span>}</span>
            </button>
          );
        })}
      </div>
      {!locked && (
        <button type="button" className="btn mt-3" disabled={!done} onClick={() => onSubmit(placed.every((x, k) => x === k))}>
          Check my order
        </button>
      )}
      {locked && (
        <ol className="mt-3 list-decimal pl-5 text-sm">
          {items.map((t) => <li key={t}>{t}</li>)}
        </ol>
      )}
    </div>
  );
}
