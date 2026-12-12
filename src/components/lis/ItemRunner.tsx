"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Item } from "@/lib/lis/engine";
import { MatchGame, OrderGame, VisualView } from "./Visuals";

/**
 * Runs a short set of questions with immediate feedback, then calls onDone once with the number correct.
 * The parent supplies the items (already shuffled) and decides what the result means.
 */
export default function ItemRunner({
  items,
  label,
  onDone,
}: {
  items: Item[];
  label?: string;
  onDone: (correct: number, total: number, missed: Item[]) => void;
}) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [missed, setMissed] = useState<Item[]>([]);
  const nextRef = useRef<HTMLButtonElement>(null);
  const finished = useRef(false);

  const choose = useCallback(
    (k: number) => {
      if (picked !== null) return;
      setPicked(k);
      if (k === items[i].answer) setScore((s) => s + 1);
      else setMissed((m) => [...m, items[i]]);
    },
    [picked, items, i]
  );

  const advance = useCallback(() => {
    if (picked === null || finished.current) return;
    if (i + 1 >= items.length) {
      finished.current = true;
      onDone(score, items.length, missed);
    } else {
      setI(i + 1);
      setPicked(null);
    }
  }, [picked, i, items.length, onDone, score, missed]);

  useEffect(() => {
    if (picked !== null) nextRef.current?.focus({ preventScroll: true });
  }, [picked]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.toLowerCase();
      const idx = k.length === 1 && "abcde".includes(k) ? "abcde".indexOf(k) : k.length === 1 && "12345".includes(k) ? "12345".indexOf(k) : -1;
      if (idx >= 0 && idx < items[i].options.length && picked === null) {
        e.preventDefault();
        choose(idx);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [items, i, picked, choose]);

  const cur = items[i];
  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;
  const speak = () => {
    if (!canSpeak || !cur) return;
    window.speechSynthesis.cancel();
    const text = cur.match || cur.order ? cur.q : `${cur.q}. ${cur.options.map((o, k) => `${"ABCDE"[k]}. ${o}`).join(". ")}`;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-GB";
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  };
  useEffect(() => () => { if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel(); }, [i]);
  if (!cur) return null;
  const answered = picked !== null;
  return (
    <div className="card fade-in p-5">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>{label ? `${label} · ` : ""}Question {i + 1} of {items.length}</span>
      </div>
      <div className="progress mt-2" aria-hidden><span style={{ width: `${((i + (answered ? 1 : 0)) / items.length) * 100}%` }} /></div>
      <div className="mt-4 flex items-start justify-between gap-2">
        <h3 className="text-lg font-bold leading-snug">{cur.q}</h3>
        {canSpeak && <button type="button" onClick={speak} className="btn btn-ghost !min-h-[40px] shrink-0 !px-3" aria-label="Read this question aloud"><span aria-hidden>🔊</span></button>}
      </div>
      {cur.visual && <VisualView v={cur.visual} />}
      {cur.order && <OrderGame key={i} items={cur.order.items} locked={answered} onSubmit={(ok) => choose(ok ? 0 : 1)} />}
      {cur.match && <MatchGame key={i} pairs={cur.match.pairs} locked={answered} onSubmit={(ok) => choose(ok ? 0 : 1)} />}
      <div className="mt-3 grid gap-2" role="group" aria-label="Answer choices" hidden={!!cur.match || !!cur.order}>
        {cur.options.map((o, k) => {
          const right = answered && k === cur.answer;
          const wrong = answered && k === picked && k !== cur.answer;
          return (
            <button
              key={k}
              disabled={answered}
              onClick={() => choose(k)}
              className={`min-h-[48px] rounded-xl border px-3 py-2 text-left transition-colors ${right ? "border-brand bg-good" : wrong ? "border-red-500 bg-bad" : "border-line bg-bg enabled:hover:border-brand enabled:hover:bg-soft"}`}
            >
              <span className="mr-2 font-bold text-muted">{"ABCDE"[k]}.</span>
              {o} {right && "✓"} {wrong && "✗"}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className="fade-in mt-3 rounded-xl bg-soft p-3 text-sm" role="status">
          <strong>{picked === cur.answer ? "Correct. " : cur.match ? "Not every pair was right. " : cur.order ? "Not in the right order. " : "Not quite. "}</strong>
          {cur.why}
        </div>
      )}
      {answered && (
        <button ref={nextRef} className="btn mt-3" onClick={advance}>
          {i + 1 >= items.length ? "Finish" : "Next question"}
        </button>
      )}
    </div>
  );
}
