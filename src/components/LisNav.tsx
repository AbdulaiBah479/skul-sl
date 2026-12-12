"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const TABS: [string, string][] = [
  ["/lis", "Plan"],
  ["/lis/diagnostic", "Check-up"],
  ["/lis/visual", "Practice"],
  ["/lis/map", "Map"],
  ["/lis/work", "My work"],
  ["/lis/teacher", "Teacher"],
  ["/lis/school", "School"],
  ["/lis/profile", "Profile"],
];

/** A row of tabs across the top of every Learning Intelligence page. The highlight slides to the current tab. */
export default function LisNav() {
  const path = usePathname();
  const current = [...TABS].sort((a, b) => b[0].length - a[0].length).find(([h]) => (h === "/lis" ? path === "/lis" : path === h || path.startsWith(h + "/")))?.[0] ?? null;
  const refs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const [bar, setBar] = useState<{ left: number; width: number } | null>(null);
  useEffect(() => {
    const el = current ? refs.current[current] : null;
    if (!el) { setBar(null); return; }
    setBar({ left: el.offsetLeft, width: el.offsetWidth });
    el.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
  }, [current]);
  return (
    <nav aria-label="Learning Intelligence" className="no-print -mx-4 mb-4 overflow-x-auto px-4 pb-1">
      <ul className="relative flex w-max gap-1 rounded-2xl border border-line bg-card p-1 pb-2">
        {bar && <span className="absolute bottom-0.5 h-[3px] rounded-full bg-brand transition-all duration-300 ease-out" style={{ left: bar.left + 12, width: Math.max(0, bar.width - 24) }} aria-hidden />}
        {TABS.map(([href, label]) => (
          <li key={href}>
            <Link ref={(el) => { refs.current[href] = el; }} href={href} aria-current={current === href ? "page" : undefined}
              className={`relative z-10 block whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-semibold no-underline transition-colors duration-300 ${current === href ? "font-bold text-brand" : "hover:bg-soft"}`}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
