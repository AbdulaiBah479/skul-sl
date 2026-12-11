"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MASTERY, shuffle, type Item } from "@/lib/lis/engine";
import { logResult } from "@/lib/lis/store";
import { VISUAL_SETS, getVisualSet } from "@/content/lis/visual";
import { getObjective } from "@/content/lis";
import ItemRunner from "./ItemRunner";
import Celebrate from "./Celebrate";

function prepare(items: Item[]): Item[] {
  return items.map((it) => {
    if (it.match || it.options.length === 0) return it;
    const order = shuffle(it.options.map((_, i) => i));
    return { ...it, options: order.map((i) => it.options[i]), answer: order.indexOf(it.answer) };
  });
}

/** Picture and matching practice: list of sets, then three questions on a set, recorded as practice on that skill. */
export default function VisualPractice() {
  const [setId, setSetId] = useState<string | null>(null);
  const [round, setRound] = useState(0);
  const [items, setItems] = useState<Item[] | null>(null);
  const [result, setResult] = useState<{ s: number; n: number } | null>(null);
  const set = setId ? getVisualSet(setId) : null;
  useEffect(() => { setItems(set ? prepare(set.items) : null); }, [set, round]);

  if (!set) {
    return (
      <div className="grid gap-3 sm:grid-cols-2">
        {VISUAL_SETS.map((s) => (
          <button key={s.id} type="button" onClick={() => { setSetId(s.id); setResult(null); }} className="card p-4 text-left">
            <span className="font-extrabold">{s.title}</span>
            <span className="mt-1 block text-sm text-muted">{s.blurb}</span>
            <span className="mt-2 block text-xs text-muted">Counts towards: {getObjective(s.obj)?.title}</span>
          </button>
        ))}
      </div>
    );
  }
  if (result) {
    const passed = result.s / result.n >= MASTERY;
    return (
      <div className="card fade-in p-5" role="status">
        <Celebrate show={passed} />
        <h2 className="text-xl font-extrabold">{passed ? "Well done 🎉" : "Keep going 💪"}</h2>
        <p className="mt-1">You got <strong>{result.s}</strong> out of {result.n} on “{set.title}”. It is saved as practice on “{getObjective(set.obj)?.title}”.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button className="btn" onClick={() => { setResult(null); setRound((r) => r + 1); }}>Try again</button>
          <button className="btn btn-ghost" onClick={() => { setSetId(null); setResult(null); }}>Choose another set</button>
          <Link href="/lis" className="btn btn-ghost no-underline">Back to my plan</Link>
        </div>
      </div>
    );
  }
  return (
    <div className="grid gap-3">
      <div className="card p-4">
        <h2 className="text-lg font-extrabold">{set.title}</h2>
        <p className="text-sm text-muted">{set.blurb}</p>
        <button className="mt-2 text-sm font-semibold underline" onClick={() => setSetId(null)}>← All sets</button>
      </div>
      {items ? (
        <ItemRunner key={`${set.id}-${round}`} items={items} label="Picture practice" onDone={(s, n) => { logResult(set.obj, "practice", s, n); setResult({ s, n }); }} />
      ) : <div className="skeleton h-40" aria-label="Loading" />}
    </div>
  );
}
