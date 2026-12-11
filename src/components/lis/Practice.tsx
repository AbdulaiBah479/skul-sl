"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { MASTERY, dayNum, masteryOf, openCaseFor, recordReview, reviewItems, startCase } from "@/lib/lis/engine";
import { logResult, updateLis, useLis } from "@/lib/lis/store";
import { getObjective } from "@/content/lis";
import ItemRunner from "./ItemRunner";
import { StatusPill } from "./Bits";
import Celebrate from "./Celebrate";

/** Practice (learn a new skill) or review (a planned spaced review): three questions with feedback, recorded on the objective. */
export default function Practice({ objId, mode }: { objId: string; mode: "practice" | "review" }) {
  const o = getObjective(objId)!;
  const p = useLis();
  const [result, setResult] = useState<{ s: number; n: number } | null>(null);
  const [round, setRound] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const items = useMemo(() => reviewItems(objId), [objId, round]);
  const status = masteryOf(p.obj[objId]);
  const hasCase = !!openCaseFor(p, objId);

  if (result) {
    const passed = result.s / result.n >= MASTERY;
    return (
      <div className="card fade-in p-5" role="status">
        <Celebrate show={passed} />
        <h2 className="text-xl font-extrabold">{passed ? "Well done 🎉" : "Not secure yet 💪"}</h2>
        <p className="mt-1">You got <strong>{result.s}</strong> out of {result.n} on “{o.title}”.</p>
        <p className="mt-2 flex items-center gap-2 text-sm">Your status now: <StatusPill m={status} /></p>
        {!passed && status === "struggling" && !hasCase && (
          <p className="mt-2 text-sm">This is the second time it has been tricky. A rescue plan will find the missing step underneath.</p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {status === "struggling" && (
            <Link href={`/lis/rescue/${objId}`} className="btn no-underline" onClick={() => updateLis((x) => startCase(x, objId, dayNum()))}>
              {hasCase ? "Continue my rescue plan" : "Start a rescue plan"}
            </Link>
          )}
          <button className="btn btn-ghost" onClick={() => { setResult(null); setRound((r) => r + 1); }}>Try three more</button>
          <Link href="/lis" className="btn btn-ghost no-underline">Back to my plan</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      <div className="card p-4">
        <h2 className="text-lg font-extrabold">{o.title}</h2>
        <p className="text-sm text-muted">{mode === "review" ? "A planned review: try to remember it, even if it feels hard. That effort is what makes it stick." : `You can do this when you are secure: ${o.can}`}</p>
        {mode === "practice" && <p className="mt-1 text-xs"><Link href={`/lis/print/${objId}`}>Print a worksheet for this skill</Link></p>}
        {mode === "practice" && (
          <details className="mt-2">
            <summary className="cursor-pointer text-sm font-semibold">Need a reminder first?</summary>
            <ul className="mt-2 list-disc pl-5 text-sm">{o.teach.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </details>
        )}
      </div>
      <ItemRunner
        key={round}
        items={items}
        onDone={(s, n) => {
          if (mode === "review") {
            updateLis((x) => recordReview(x, objId, s / n >= MASTERY, dayNum()));
            logResult(objId, "review", s, n);
          } else logResult(objId, "practice", s, n);
          setResult({ s, n });
        }}
      />
    </div>
  );
}
