"use client";
import { useEffect, useState } from "react";
import { STATUS_LABEL, type Status } from "@/lib/learnos/model";

/** Three linked ideas rising to a fourth: knowledge that connects. */
export function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="9" fill="#1f459c" />
      <path d="M9 8v15h14" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 23l7-7 7-6" fill="none" stroke="#a9bdff" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="9" cy="8" r="2.8" fill="#fff" />
      <circle cx="16" cy="16" r="2.6" fill="#fff" />
      <circle cx="23" cy="10" r="3.2" fill="#fff" />
      <circle cx="23" cy="23" r="2.8" fill="#fff" />
    </svg>
  );
}

const PATHS: Record<string, string> = {
  user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 3.500-6 8-6s8 2 8 6",
  home: "M4 11l8-7 8 7M6 10v10h12V10",
  map: "M6 4a2 2 0 100 4 2 2 0 000-4zM18 16a2 2 0 100 4 2 2 0 000-4zM6 8v4a4 4 0 004 4h6",
  rescue: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8zM6 6l3 3M18 6l-3 3M6 18l3-3M18 18l-3-3",
  check: "M5 4h14v16H5zM8.5 12.5l2.5 2.5 4.5-5",
  spark: "M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z",
  class: "M9 11a3 3 0 100-6 3 3 0 000 6zM3 20c0-3.3 2.700-5.5 6-5.500s6 2.2 6 5.500M16 6a3 3 0 010 5.5M17 14.8c2.4.6 4 2.500 4 5.200",
  heart: "M12 20s-8-4.8-8-11a4.500 4.500 0 018-2.800A4.500 4.500 0 0120 9c0 6.200-8 11-8 11z",
  school: "M3 10l9-6 9 6M5 10v9h14v-9M10 19v-5h4v5",
  flame: "M12 3c1 4 6 5.5 6 10.500a6 6 0 01-12 0c0-2.500 1.500-4 2.500-5 .2 2 1.3 2.800 2 3C10 8.500 11 5 12 3z",
  star: "M12 3.500l2.600 5.400 5.900.800-4.300 4.100 1.100 5.800L12 16.800l-5.300 2.800 1.100-5.800-4.300-4.100 5.900-.800z",
  download: "M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 20h14",
  arrow: "M5 12h14M13 6l6 6-6 6",
  alert: "M12 4l9 16H3zM12 10v4M12 17v.5",
};

export function Glyph({ name, size = 19 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" style={{ flex: "none" }}>
      <path d={PATHS[name] ?? PATHS.spark} />
    </svg>
  );
}

export const Pill = ({ status }: { status: Status }) => <span className={`pill ${status}`}>{STATUS_LABEL[status]}</span>;

export function Bar({ value, label, tone }: { value: number; label: string; tone?: "green" | "amber" }) {
  return (
    <div className={`bar ${tone ?? ""}`} role="progressbar" aria-label={label} aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <i style={{ width: `${value}%` }} />
    </div>
  );
}

export function Ring({ value, label, size = 92 }: { value: number; label: string; size?: number }) {
  const r = 40;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`${label}: ${value}%`}>
      <circle cx="50" cy="50" r={r} fill="none" stroke="#e7ecf7" strokeWidth="11" />
      <circle cx="50" cy="50" r={r} fill="none" stroke="#315EDE" strokeWidth="11" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} transform="rotate(-90 50 50)" style={{ transition: "stroke-dashoffset 0.8s" }} />
      <text x="50" y="57" textAnchor="middle" fontSize="21" fontWeight="750" fill="#17243b">{value}%</text>
    </svg>
  );
}

export const Sample = ({ children = "Sample demonstration data" }: { children?: React.ReactNode }) => <span className="pill plain">{children}</span>;

/** The learner the screens are about: the signed-in learner, otherwise the sample learner. */
export const SAMPLE_LEARNER = "Aminata Kamara";

export const initials = (name: string) => name.split(" ").map((w) => w[0]).slice(0, 2).join("");

/** Saved progress lives in the browser, so screens wait for it and show a skeleton for that instant. */
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}

export function Skeleton() {
  return (
    <div className="stack" aria-busy="true" aria-label="Loading">
      <div className="skel" style={{ height: 34, width: "46%" }} />
      <div className="skel" style={{ height: 150 }} />
      <div className="grid g2"><div className="skel" style={{ height: 120 }} /><div className="skel" style={{ height: 120 }} /></div>
    </div>
  );
}

export function download(filename: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
