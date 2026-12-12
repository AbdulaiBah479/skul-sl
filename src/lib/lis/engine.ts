// The Learning Intelligence System engine. Pure functions only (no browser APIs), so every rule is testable
// and explainable. Rules, not machine learning: a teacher can read exactly why a recommendation was made.
import { OBJECTIVES, allPrereqs, getObjective, stageIndex, DIAG_ITEMS, FRESH_ITEMS } from "../../content/lis/index";
import type { StageId } from "../../content/lis/index";

// ---------- types ----------
export type Kind = "diag" | "practice" | "verify" | "review";
/** One assessed attempt on one objective. d = day number, s = correct, n = asked, o = 1 if done offline. */
export interface Result {
  d: number;
  k: Kind;
  s: number;
  n: number;
  o?: 1;
}
export type Mastery = "unknown" | "mastered" | "developing" | "struggling";
export type RescuePhase = "diagnose" | "teach" | "verify" | "resolved" | "escalated";

export interface RescueCase {
  obj: string; // the objective the learner kept struggling with
  root: string | null; // the root-cause objective found by diagnosis (may equal obj)
  phase: RescuePhase;
  started: number;
  updated: number;
  cycles: number; // failed verification attempts so far
  reviews: { obj: string; due: number; done: boolean }[];
  note?: string;
}

export interface LisProfile {
  v: 1;
  nick: string; // a nickname only: never ask for a real name
  cls: string; // optional class code chosen by the teacher
  stage: StageId;
  created: number;
  obj: Record<string, Result[]>;
  cases: RescueCase[];
  habits: Record<string, string[]>; // day number (string) -> habit ids ticked that day
  days: number[]; // days the learner used LIS
}

export const MASTERY = 2 / 3; // 2 out of 3 on a fresh task counts as mastery
export const LOW = 1 / 3; // a baseline at or under this is treated as a clear gap
export const REVIEW_GAPS = [1, 3, 7]; // spaced review after teaching, in days
export const MAX_CYCLES = 2; // after this many failed verifications the case goes to the teacher

export const HABITS = [
  { id: "recall", label: "I tested myself without looking at my notes", short: "Active recall" },
  { id: "space", label: "I went back over something I learned a few days ago", short: "Spaced practice" },
  { id: "explain", label: "I explained an idea out loud in my own words", short: "Self-explanation" },
  { id: "plan", label: "I made a plan for what to study", short: "Planning" },
  { id: "reflect", label: "I checked what I got wrong and why", short: "Reflection" },
] as const;

export function emptyProfile(now = dayNum()): LisProfile {
  return { v: 1, nick: "", cls: "", stage: "jss", created: now, obj: {}, cases: [], habits: {}, days: [] };
}

// ---------- time ----------
/** Local calendar day as a whole number (days since 1970-01-01 in the learner's time zone). */
export function dayNum(t: number = Date.now()): number {
  return Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 86400000);
}
export function dayToDate(d: number): Date {
  return new Date(d * 86400000 + new Date(d * 86400000).getTimezoneOffset() * 60000);
}

// ---------- mastery ----------
const ratio = (r: Result) => (r.n > 0 ? r.s / r.n : 0);

/**
 * Where a learner stands on one objective.
 *  - struggling: two or more of the last three attempts were below the mastery line, or the only attempt so far was a clear gap
 *  - mastered: the latest attempt is at or above the line (and, after a struggle, it was an independent check, not guided practice)
 *  - developing: some evidence, but not yet secure
 */
export function masteryOf(results: Result[] | undefined): Mastery {
  if (!results || results.length === 0) return "unknown";
  const last = results[results.length - 1];
  const recent = results.slice(-3);
  const lows = recent.filter((r) => ratio(r) < MASTERY).length;
  if (ratio(last) >= MASTERY) {
    const prev = recent.slice(0, -1);
    const strugglingBefore = prev.filter((r) => ratio(r) < MASTERY).length >= 2;
    if (strugglingBefore && last.k === "practice") return "developing";
    return "mastered";
  }
  if (results.length === 1) return ratio(last) <= LOW ? "struggling" : "developing";
  return lows >= 2 ? "struggling" : "developing";
}

export function statusMap(p: LisProfile): Record<string, Mastery> {
  const out: Record<string, Mastery> = {};
  for (const o of OBJECTIVES) out[o.id] = masteryOf(p.obj[o.id]);
  return out;
}

export function addResult(p: LisProfile, objId: string, r: Result): LisProfile {
  const list = [...(p.obj[objId] ?? []), r].slice(-40);
  return { ...p, obj: { ...p.obj, [objId]: list }, days: p.days.includes(r.d) ? p.days : [...p.days, r.d].slice(-400) };
}

// ---------- items ----------
/** An optional picture shown above a question. It is drawn in code (SVG), so it works offline and needs no image files. */
export type Visual =
  | { kind: "numberline"; min: number; max: number; step: number; mark: number }
  | { kind: "fraction"; parts: number; shaded: number }
  | { kind: "plot"; x: number; y: number; range: number };
export interface Item {
  q: string;
  options: string[];
  answer: number;
  why: string;
  visual?: Visual;
  /** A matching question: tap a word on the left, then its partner on the right. Counts as one question (right only if every pair is right). */
  match?: { pairs: [string, string][] };
  /** A put-in-order question: tap the items in the right order. `items` is the correct order. Counts as one question. */
  order?: { items: string[] };
}
export type Rng = () => number;

export function shuffle<T>(a: T[], rng: Rng = Math.random): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

function build(objId: string, idx: readonly number[], rng: Rng): Item[] {
  const o = getObjective(objId);
  if (!o) return [];
  return shuffle(idx.map((i) => o.items[i]), rng).map((it) => {
    const order = shuffle(it.options.map((_, i) => i), rng);
    return { q: it.q, options: order.map((i) => it.options[i]), answer: order.indexOf(it.answer), why: it.why };
  });
}
/** The three diagnostic / guided-practice questions. */
export const diagnosticItems = (objId: string, rng: Rng = Math.random) => build(objId, DIAG_ITEMS, rng);
/** The three questions kept fresh for the mastery check. */
export const freshItems = (objId: string, rng: Rng = Math.random) => build(objId, FRESH_ITEMS, rng);
/** A retention review: three questions drawn from all six. */
export function reviewItems(objId: string, rng: Rng = Math.random): Item[] {
  const idx = shuffle([0, 1, 2, 3, 4, 5], rng).slice(0, 3);
  return build(objId, idx, rng);
}

// ---------- diagnosis: find the root cause ----------
/**
 * The prerequisites worth probing for an objective: everything underneath it that is not already mastered,
 * nearest first, capped so a diagnosis stays short.
 */
export function probesFor(objId: string, status: Record<string, Mastery>, cap = 5): string[] {
  return allPrereqs(objId).filter((p) => status[p] !== "mastered").slice(0, cap);
}

/**
 * Given the probe outcomes (true = passed), the root cause is the DEEPEST failed prerequisite: a failed
 * skill that has no failed skill beneath it. If every prerequisite passed, the gap is in the objective itself.
 */
export function findRoot(objId: string, probed: Record<string, boolean>): string {
  const failed = Object.keys(probed).filter((id) => probed[id] === false);
  const deepest = failed.filter((id) => !allPrereqs(id).some((p) => failed.includes(p)));
  if (deepest.length === 0) return objId;
  deepest.sort((a, b) => stageIndex(getObjective(a)!.stage) - stageIndex(getObjective(b)!.stage) || a.localeCompare(b));
  return deepest[0];
}

// ---------- the Learning Rescue Protocol ----------
/** Objectives that are struggling and do not already have an open case. */
export function detectStruggles(p: LisProfile): string[] {
  const open = new Set(p.cases.filter((c) => c.phase !== "resolved").map((c) => c.obj));
  return OBJECTIVES.filter((o) => masteryOf(p.obj[o.id]) === "struggling" && !open.has(o.id)).map((o) => o.id);
}

export const openCaseFor = (p: LisProfile, obj: string) => p.cases.find((c) => c.obj === obj && c.phase !== "resolved");

export function startCase(p: LisProfile, obj: string, day: number): LisProfile {
  if (openCaseFor(p, obj)) return p;
  const c: RescueCase = { obj, root: null, phase: "diagnose", started: day, updated: day, cycles: 0, reviews: [] };
  return { ...p, cases: [...p.cases, c] };
}

function patchCase(p: LisProfile, obj: string, f: (c: RescueCase) => RescueCase): LisProfile {
  const idx = p.cases.findIndex((c) => c.obj === obj && c.phase !== "resolved");
  if (idx < 0) return p;
  const cases = [...p.cases];
  cases[idx] = f(cases[idx]);
  return { ...p, cases };
}

export function setRoot(p: LisProfile, obj: string, root: string, day: number): LisProfile {
  return patchCase(p, obj, (c) => ({ ...c, root, phase: "teach", updated: day }));
}

/** After the targeted explanation and guided practice: move to the verification and schedule spaced reviews. */
export function finishTeaching(p: LisProfile, obj: string, day: number): LisProfile {
  return patchCase(p, obj, (c) => {
    const targets = verifyTargets(c);
    const reviews = [...c.reviews.filter((r) => !r.done)];
    for (const t of targets) for (const gap of REVIEW_GAPS) if (!reviews.some((r) => r.obj === t && r.due === day + gap)) reviews.push({ obj: t, due: day + gap, done: false });
    return { ...c, phase: "verify", updated: day, reviews: [...c.reviews.filter((r) => r.done), ...reviews] };
  });
}

/** What must be passed on fresh questions: the root cause first (if different), then the original objective. */
export function verifyTargets(c: Pick<RescueCase, "obj" | "root">): string[] {
  return c.root && c.root !== c.obj ? [c.root, c.obj] : [c.obj];
}

/** Record the outcome of the mastery check. Passing resolves the case; failing re-teaches, then escalates to the teacher. */
export function finishVerify(p: LisProfile, obj: string, passed: boolean, day: number): LisProfile {
  return patchCase(p, obj, (c) => {
    if (passed) return { ...c, phase: "resolved", updated: day };
    const cycles = c.cycles + 1;
    if (cycles >= MAX_CYCLES) {
      return { ...c, cycles, phase: "escalated", updated: day, note: `Did not reach mastery after ${cycles} targeted attempts. Needs teacher support.` };
    }
    return { ...c, cycles, phase: "teach", updated: day };
  });
}

/** Reviews that are due today or overdue. */
export function dueReviews(p: LisProfile, day: number): { obj: string; due: number }[] {
  const out: { obj: string; due: number }[] = [];
  for (const c of p.cases) for (const r of c.reviews) if (!r.done && r.due <= day && c.phase !== "escalated") out.push({ obj: r.obj, due: r.due });
  return out.sort((a, b) => a.due - b.due);
}

/** A learner may try again after an escalation (for example after their teacher has helped). */
export function reopenCase(p: LisProfile, obj: string, day: number): LisProfile {
  return patchCase(p, obj, (c) => (c.phase === "escalated" ? { ...c, phase: "teach", cycles: 0, updated: day, note: undefined } : c));
}

/** Mark a review done. If the learner slipped on it, the case reopens at the teaching step, so forgetting is caught. */
export function recordReview(p: LisProfile, objId: string, passed: boolean, day: number): LisProfile {
  const cases = p.cases.map((c) => {
    let touched = false;
    const reviews = c.reviews.map((r) => {
      if (!touched && r.obj === objId && !r.done && r.due <= day) {
        touched = true;
        return { ...r, done: true };
      }
      return r;
    });
    if (!touched) return c;
    if (!passed && c.phase === "resolved") return { ...c, reviews, phase: "teach" as const, updated: day, note: "Slipped on a spaced review, so it is being taught again." };
    return { ...c, reviews };
  });
  return { ...p, cases };
}

// ---------- recommendations (Intervention Intelligence) ----------
export interface Recommendation {
  kind: "teacher" | "review" | "continue" | "rescue" | "next" | "baseline";
  obj?: string;
  text: string;
  why: string;
  href: string;
}

export function recommend(p: LisProfile, day: number, limit = 4): Recommendation[] {
  const out: Recommendation[] = [];
  const status = statusMap(p);
  const title = (id: string) => getObjective(id)?.title ?? id;

  for (const c of p.cases.filter((c) => c.phase === "escalated"))
    out.push({ kind: "teacher", obj: c.obj, text: `Ask your teacher for help with: ${title(c.obj)}`, why: "You have tried the targeted lessons twice and it is still not secure. A teacher can see what is going wrong.", href: `/lis/profile` });

  for (const r of dueReviews(p, day).slice(0, 2))
    out.push({ kind: "review", obj: r.obj, text: `Quick review: ${title(r.obj)}`, why: r.due < day ? `Planned for ${day - r.due} day(s) ago. Remembering it after a gap is what makes it stick.` : "Planned for today. Remembering it after a gap is what makes it stick.", href: `/lis/review/${r.obj}` });

  for (const c of p.cases.filter((c) => c.phase !== "resolved" && c.phase !== "escalated"))
    out.push({ kind: "continue", obj: c.obj, text: `Continue your rescue plan: ${title(c.obj)}`, why: c.phase === "verify" ? "You have studied it. The next step is a fresh check." : "A rescue plan is open for this topic.", href: `/lis/rescue/${c.obj}` });

  for (const id of detectStruggles(p))
    out.push({ kind: "rescue", obj: id, text: `Start a rescue plan: ${title(id)}`, why: "Your recent answers show a pattern of difficulty here. A rescue plan finds the missing step underneath it.", href: `/lis/rescue/${id}` });

  // Next skill to build: the lowest-stage objective that is not mastered and whose prerequisites are all mastered.
  const tested = Object.keys(p.obj).length;
  if (tested === 0) {
    out.push({ kind: "baseline", text: "Take the baseline check", why: "It shows what you already know, so LIS can start in the right place.", href: "/lis/diagnostic" });
  } else {
    const next = OBJECTIVES.filter((o) => status[o.id] !== "mastered" && status[o.id] !== "struggling" && o.prereqs.every((q) => status[q] === "mastered") && stageIndex(o.stage) <= stageIndex(p.stage) + 1)
      .sort((a, b) => stageIndex(a.stage) - stageIndex(b.stage))[0];
    if (next) out.push({ kind: "next", obj: next.id, text: `Learn next: ${next.title}`, why: next.prereqs.length ? "You have mastered what it builds on." : "It is a starting skill.", href: `/lis/practice/${next.id}` });
  }
  return out.slice(0, limit);
}

// ---------- profile summaries ----------
export interface ProfileSummary {
  tested: number;
  mastered: number;
  developing: number;
  struggling: number;
  open: number; // open rescue cases
  escalated: number;
  strengths: string[];
  needs: string[];
}
export function summarise(p: LisProfile): ProfileSummary {
  const st = statusMap(p);
  const ids = OBJECTIVES.map((o) => o.id);
  const count = (m: Mastery) => ids.filter((i) => st[i] === m).length;
  return {
    tested: ids.filter((i) => st[i] !== "unknown").length,
    mastered: count("mastered"),
    developing: count("developing"),
    struggling: count("struggling"),
    open: p.cases.filter((c) => c.phase !== "resolved" && c.phase !== "escalated").length,
    escalated: p.cases.filter((c) => c.phase === "escalated").length,
    strengths: ids.filter((i) => st[i] === "mastered"),
    needs: ids.filter((i) => st[i] === "struggling" || st[i] === "developing"),
  };
}

// ---------- impact indicators (measured, never assumed) ----------
export interface Impact {
  baselineN: number; // objectives that have a baseline and a later follow-up
  baselineAvg: number | null; // 0..1
  followAvg: number | null; // 0..1
  gain: number | null; // follow − baseline, in percentage points
  masteryShare: number | null; // mastered / tested
  retention: number | null; // average score on delayed reviews
  reviewN: number;
  habitDays: number; // days with at least one learning habit
  habitTicks: number;
  activeDays: number;
  offlineShare: number | null; // share of attempts made offline
}

export function impactOf(p: LisProfile): Impact {
  let b = 0, f = 0, n = 0, offline = 0, attempts = 0;
  let revS = 0, revN = 0;
  for (const [, list] of Object.entries(p.obj)) {
    const diags = list.filter((r) => r.k === "diag");
    const base = diags[0];
    const later = [...list].reverse().find((r) => (r.k === "diag" || r.k === "verify" || r.k === "review") && base && r.d > base.d);
    if (base && later) {
      b += ratio(base);
      f += ratio(later);
      n++;
    }
    for (const r of list) {
      attempts++;
      if (r.o) offline++;
      if (r.k === "review") {
        revS += ratio(r);
        revN++;
      }
    }
  }
  const sum = summarise(p);
  const habitDays = Object.values(p.habits).filter((h) => h.length > 0).length;
  const habitTicks = Object.values(p.habits).reduce((a, h) => a + h.length, 0);
  return {
    baselineN: n,
    baselineAvg: n ? b / n : null,
    followAvg: n ? f / n : null,
    gain: n ? ((f - b) / n) * 100 : null,
    masteryShare: sum.tested ? sum.mastered / sum.tested : null,
    retention: revN ? revS / revN : null,
    reviewN: revN,
    habitDays,
    habitTicks,
    activeDays: p.days.length,
    offlineShare: attempts ? offline / attempts : null,
  };
}

// ---------- plain-language words ----------
export const STATUS_LABEL: Record<Mastery, string> = {
  unknown: "Not checked yet",
  mastered: "Secure",
  developing: "Getting there",
  struggling: "Needs support",
};
