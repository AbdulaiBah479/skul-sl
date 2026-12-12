"use client";
import { useEffect, useState } from "react";
import type { Tone } from "@/lib/toast";

interface T { id: number; message: string; tone: Tone }

/** Short confirmation messages that slide up and go away on their own. Read out by screen readers. */
export default function Toaster() {
  const [list, setList] = useState<T[]>([]);
  useEffect(() => {
    let n = 0;
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ message: string; tone: Tone }>).detail;
      const id = ++n;
      setList((l) => [...l.slice(-2), { id, message: d.message, tone: d.tone }]);
      window.setTimeout(() => setList((l) => l.filter((x) => x.id !== id)), 3500);
    };
    window.addEventListener("skul-toast", on);
    return () => window.removeEventListener("skul-toast", on);
  }, []);
  return (
    <div className="no-print pointer-events-none fixed inset-x-0 bottom-24 z-50 grid justify-items-center gap-2 px-4 sm:bottom-6"aria-live="polite">
      {list.map((t) => (
        <div key={t.id} className="slide-up pointer-events-auto flex max-w-sm items-center gap-2 rounded-2xl border border-line bg-card px-4 py-3 text-sm font-semibold shadow-lg">
          <span aria-hidden>{t.tone === "ok" ? "✅" : t.tone === "warn" ? "⚠️" : "ℹ️"}</span>
          {t.message}
        </div>
      ))}
    </div>
  );
}
