"use client";
import { useEffect, useState } from "react";

const COLORS = ["#14803c", "#f5b700", "#1c6fd1", "#e5484d", "#8b5cf6", "#ff7a1a"];

/** A short burst of confetti. It is purely decorative (aria-hidden), and it is skipped for people who prefer reduced motion. */
export default function Celebrate({ show }: { show: boolean }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!show) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    setOn(true);
    const t = setTimeout(() => setOn(false), 2600);
    return () => clearTimeout(t);
  }, [show]);
  if (!on) return null;
  return (
    <div className="confetti" aria-hidden>
      {Array.from({ length: 36 }, (_, i) => (
        <i key={i} style={{ left: `${(i * 97) % 100}%`, background: COLORS[i % COLORS.length], animationDelay: `${(i % 9) * 0.07}s`, animationDuration: `${1.6 + (i % 5) * 0.2}s`, transform: `rotate(${i * 37}deg)` }} />
      ))}
    </div>
  );
}
