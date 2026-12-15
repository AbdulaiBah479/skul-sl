/**
 * LearnOS rules. Plain functions, no AI: every status and recommendation comes from the answers given
 * and the fixed rules below, so a teacher can always ask "why?" and get an answer.
 */
import { CONCEPTS, PATH, PREREQUISITES } from "../../content/learnos/rescue";
import { TOPICS, type Topic } from "../../content/learnos/curriculum";
import type { ConceptId, Question } from "../../content/learnos/types";

/** Shown on the teacher and school screens. Change it here; use a real school's name only with its permission. */
export const SCHOOL = "Sample Junior Secondary School";
export const PASS = 3; // correct answers needed, out of 4, on a fresh mastery check
export const MAX_FAILS = 2; // failed mastery checks before the teacher is asked to step in

export type Phase = "detect" | "diagnose" | "report" | "lesson" | "practice" | "verify" | "mastered" | "teacher" | "complete";

export interface Attempt { given: string; ok: boolean }
export interface State {
  answers: Record<string, Attempt>;
  phase: Phase;
  focus: ConceptId | null;
  mastered: ConceptId[];
  fails: Partial<Record<ConceptId, number>>;
  escalated: ConceptId[];
  lessons: ConceptId[];
  notesRead: string[];
  results: { id: string; title: string; score: number; total: number }[];
}

export const EMPTY: State = { answers: {}, phase: "detect", focus: null, mastered: [], fails: {}, escalated: [], lessons: [], notesRead: [], results: [] };

export const isState = (x: unknown): x is State => {
  const s = x as State;
  return !!s && typeof s === "object" && typeof s.answers === "object" && typeof s.phase === "string" && Array.isArray(s.mastered) && Array.isArray(s.results) && Array.isArray(s.lessons);
};

const norm = (v: string) => v.toLowerCase().replace(/\s+/g, "").replace(/−|–/g, "-").replace(/\.$/, "");

/** `given` is the option number for multiple choice, "true"/"false", or the typed text. */
export function isCorrect(q: Question, given: string): boolean {
  if (q.kind === "mc") return Number(given) === q.answer;
  if (q.kind === "tf") return given === String(q.answer);
  return q.accept.some((a) => norm(a) === norm(given));
}

/** The answer as a learner would read it. */
export function readable(q: Question, given: string): string {
  if (q.kind === "mc") return q.options[Number(given)] ?? "No answer";
  if (q.kind === "tf") return given === "true" ? "True" : "False";
  return given;
}
export const rightAnswer = (q: Question) => (q.kind === "mc" ? q.options[q.answer] : q.kind === "tf" ? (q.answer ? "True" : "False") : q.accept[0]);

export const record = (s: State, q: Question, given: string): State => ({ ...s, answers: { ...s.answers, [q.id]: { given, ok: isCorrect(q, given) } } });

export const score = (s: State, qs: Question[]) => qs.filter((q) => s.answers[q.id]?.ok).length;
export const answered = (s: State, qs: Question[]) => qs.filter((q) => s.answers[q.id]).length;

export const DIAGNOSTIC: Question[] = PREREQUISITES.flatMap((c) => CONCEPTS[c].diagnostic);
export const diagnosed = (s: State) => answered(s, DIAGNOSTIC) === DIAGNOSTIC.length;

export type Finding = "gap" | "unsure" | "secure";
/** Two questions per idea: none right is a gap, one right is uncertain (it may be a slip), both right is on track. */
export function finding(s: State, c: ConceptId): Finding {
  const n = score(s, CONCEPTS[c].diagnostic);
  return n === 0 ? "gap" : n === 1 ? "unsure" : "secure";
}

/** What to work on, in order: clear gaps, then uncertain ideas, then back to algebra itself. */
export function queue(s: State): ConceptId[] {
  if (!diagnosed(s)) return ["algebra"];
  const gaps = PREREQUISITES.filter((c) => finding(s, c) === "gap");
  const unsure = PREREQUISITES.filter((c) => finding(s, c) === "unsure");
  return [...gaps, ...unsure, "algebra" as ConceptId].filter((c) => !s.mastered.includes(c));
}

export const nextFocus = (s: State): ConceptId | null => queue(s)[0] ?? null;

export const verifySet = (s: State, c: ConceptId): Question[] => CONCEPTS[c].verify[Math.min(s.fails[c] ?? 0, 1)];

export function startLesson(s: State, c: ConceptId): State {
  return { ...s, focus: c, phase: "lesson" };
}

/** Called when every question in the current mastery check has been answered. */
export function finishVerify(s: State): State {
  const c = s.focus;
  if (!c) return s;
  const set = verifySet(s, c);
  if (answered(s, set) < set.length) return s;
  const result = { id: `verify-${c}-${s.fails[c] ?? 0}`, title: `${CONCEPTS[c].name}: mastery check`, score: score(s, set), total: set.length };
  const results = [...s.results.filter((r) => r.id !== result.id), result];
  if (result.score >= PASS) {
    return { ...s, results, phase: "mastered", mastered: [...new Set([...s.mastered, c])], escalated: s.escalated.filter((x) => x !== c) };
  }
  const fails = (s.fails[c] ?? 0) + 1;
  // Practice starts fresh for the second try; the mastery check itself uses the other question set.
  const answers = { ...s.answers };
  for (const q of CONCEPTS[c].practice) delete answers[q.id];
  if (fails >= MAX_FAILS) return { ...s, answers, results, fails: { ...s.fails, [c]: fails }, phase: "teacher", escalated: [...new Set([...s.escalated, c])] };
  return { ...s, answers, results, fails: { ...s.fails, [c]: fails }, phase: "practice" };
}

/** After mastery: on to the next idea, or finished. */
export function advance(s: State): State {
  const next = nextFocus(s);
  return next ? startLesson(s, next) : { ...s, focus: null, phase: "complete" };
}

export type Status = "mastered" | "ontrack" | "developing" | "support" | "new";
export const STATUS_LABEL: Record<Status, string> = { mastered: "Mastered", ontrack: "On track", developing: "Developing", support: "Needs support", new: "Not assessed" };

export function conceptStatus(s: State, c: ConceptId): Status {
  if (s.mastered.includes(c)) return "mastered";
  if (s.escalated.includes(c)) return "support";
  if (s.focus === c && ["lesson", "practice", "verify"].includes(s.phase)) return "developing";
  if (c === "algebra") return "support"; // the sample learner's recent algebra answers
  if (!diagnosed(s)) return "new";
  return ({ gap: "support", unsure: "developing", secure: "ontrack" } as const)[finding(s, c)];
}

export function topicStatus(s: State, t: Topic): Status {
  if (t.concept) return conceptStatus(s, t.concept);
  if (t.notes && t.notes.try.every((q) => s.answers[q.id]?.ok)) return "mastered";
  return t.sample;
}

/** Share of topics the learner has mastered or is on track with. */
export function progress(s: State, subject?: "maths" | "english") {
  const list = TOPICS.filter((t) => !subject || t.subject === subject);
  const done = list.filter((t) => ["mastered", "ontrack"].includes(topicStatus(s, t))).length;
  return { done, total: list.length, pct: Math.round((done / list.length) * 100) };
}

export interface Goal { label: string; have: number; want: number }
export function goals(s: State): Goal[] {
  return [
    { label: "Answer 8 questions", have: Math.min(8, Object.keys(s.answers).length), want: 8 },
    { label: "Finish one lesson", have: Math.min(1, s.lessons.length + s.notesRead.length), want: 1 },
    { label: "Pass one mastery check", have: Math.min(1, s.mastered.length), want: 1 },
  ];
}

/** The single next thing to do, so the learner is never left guessing. */
export function nextStep(s: State): { title: string; detail: string; action: string } {
  const name = s.focus ? CONCEPTS[s.focus].short : "algebra";
  switch (s.phase) {
    case "detect": return { title: "Find out what is behind your algebra mistakes", detail: "Eight short questions, about 3 minutes.", action: "Start Learning Rescue" };
    case "diagnose": return { title: "Finish your diagnostic", detail: `${answered(s, DIAGNOSTIC)} of ${DIAGNOSTIC.length} questions answered.`, action: "Continue Learning Rescue" };
    case "report": return { title: "Read your learning gap report", detail: "See what your answers showed.", action: "Open the report" };
    case "lesson": return { title: `Learn: ${name}`, detail: "A short lesson with worked examples.", action: "Continue the lesson" };
    case "practice": return { title: `Practise: ${name}`, detail: "Four questions with hints.", action: "Continue practice" };
    case "verify": return { title: `Show you can do it: ${name}`, detail: "Four new questions, no hints.", action: "Take the mastery check" };
    case "mastered": return { title: `You mastered ${name}`, detail: "See what comes next.", action: "Continue" };
    case "teacher": return { title: "Your teacher has been asked to help", detail: `${name} is still difficult, and that is all right.`, action: "See the support summary" };
    case "complete": return { title: "Learning Rescue complete", detail: "You can review any lesson whenever you like.", action: "See your results" };
  }
}

/* ---------- sample classroom (demonstration data only) ---------- */
export interface Learner { id: string; name: string; gaps: ConceptId[]; maths: number; english: number; lessons: number; live?: boolean }

const SUPPORT: [string, ConceptId[]][] = [
  ["Aminata Kamara", ["fractions", "algebra"]],
  ["Mohamed Sesay", ["fractions", "negatives"]],
  ["Isatu Bangura", ["fractions", "negatives", "equations"]],
  ["Ibrahim Koroma", ["fractions", "order"]],
  ["Fatmata Conteh", ["fractions", "negatives", "algebra"]],
  ["Alusine Turay", ["fractions", "equations"]],
  ["Mariama Jalloh", ["fractions", "negatives", "algebra"]],
  ["Abu Bakarr Mansaray", ["fractions", "equations"]],
  ["Hawa Fofanah", ["negatives", "algebra"]],
  ["Sahr Gbondo", ["negatives", "order"]],
  ["Kadiatu Barrie", ["algebra", "order", "equations"]],
];
const ON_TRACK = [
  "Adama Kargbo", "Alimamy Dumbuya", "Augusta Cole", "Brima Lahai", "Christiana Macauley", "Daniel Sandi", "Emmanuel Johnson",
  "Finda Tamba", "Foday Kanu", "Gbessay Momoh", "Hassan Bah", "Jeneba Sankoh", "Joseph Williams", "Lamin Kamara", "Marie Davies",
  "Musa Sillah", "Ramatu Deen", "Sallay Vandi", "Samuel George", "Umu Kallon", "Yusufu Swaray",
];

export function classList(s: State, liveName?: string): Learner[] {
  const support = SUPPORT.map(([name, gaps], i): Learner => {
    const l: Learner = { id: name.toLowerCase().replace(/\s+/g, "-"), name, gaps, maths: 38 + ((i * 7) % 19), english: 55 + ((i * 11) % 30), lessons: 3 + (i % 5) };
    if (i > 0) return l;
    // The first learner is the demonstration learner: her row follows what happens on this device.
    const live = diagnosed(s) ? queue(s).filter((c) => c === "algebra" || finding(s, c) !== "secure") : l.gaps.filter((c) => !s.mastered.includes(c));
    return { ...l, name: liveName ?? l.name, live: true, gaps: live, maths: progress(s, "maths").pct, english: progress(s, "english").pct, lessons: l.lessons + s.lessons.length + s.notesRead.length };
  });
  const rest = ON_TRACK.map((name, i): Learner => ({ id: name.toLowerCase().replace(/\s+/g, "-"), name, gaps: [], maths: 62 + ((i * 5) % 33), english: 60 + ((i * 7) % 35), lessons: 6 + (i % 6) }));
  return [...support, ...rest];
}

export function classSummary(s: State) {
  const all = classList(s);
  const gaps = PATH.map((c) => ({ concept: c, count: all.filter((l) => l.gaps.includes(c)).length }));
  const avg = (k: "maths" | "english") => Math.round(all.reduce((n, l) => n + l[k], 0) / all.length);
  return { total: all.length, needSupport: all.filter((l) => l.gaps.length).length, gaps, maths: avg("maths"), english: avg("english") };
}
