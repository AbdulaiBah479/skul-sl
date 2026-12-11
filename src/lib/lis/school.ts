import { getObjective } from "../../content/lis/index";
import { fnv, b64, unb64 } from "./share";
import { MASTERY, masteryOf, type LisProfile } from "./engine";

/**
 * School spaces without accounts. A school (or a teacher) makes a SCHOOL CODE with a name, emoji and colour, and ASSIGNMENT CODES
 * that name a few skills and a due day. Learners paste them in on their own phone. Nothing is stored on a server.
 */
export const SCHOOL_COLOURS = ["#14803c", "#1c6fd1", "#6d3fc7", "#c2540a", "#c0262d", "#0f766e"] as const;
export const SCHOOL_EMOJI = ["🏫", "📚", "🦁", "🌴", "⭐", "🌍", "🔬", "🎓"] as const;

export interface School { name: string; emoji: string; colour: string }
export interface Assignment { id: string; title: string; objs: string[]; due: number | null }

const clean = (s: unknown, max: number) => (typeof s === "string" ? s.replace(/[<>\u0000-\u001f]/g, "").trim().slice(0, max) : "");

export function sanitizeSchool(x: unknown): School | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const name = clean(o.name, 40);
  if (!name) return null;
  const emoji = (SCHOOL_EMOJI as readonly string[]).includes(o.emoji as string) ? (o.emoji as string) : "🏫";
  const colour = (SCHOOL_COLOURS as readonly string[]).includes(o.colour as string) ? (o.colour as string) : SCHOOL_COLOURS[0];
  return { name, emoji, colour };
}
export function sanitizeAssignment(x: unknown): Assignment | null {
  if (!x || typeof x !== "object") return null;
  const o = x as Record<string, unknown>;
  const title = clean(o.title, 60);
  const objs = Array.isArray(o.objs) ? [...new Set(o.objs.filter((id): id is string => typeof id === "string" && !!getObjective(id)))].slice(0, 12) : [];
  if (!title || objs.length === 0) return null;
  const due = typeof o.due === "number" && Number.isFinite(o.due) && o.due > 10000 && o.due < 100000 ? Math.floor(o.due) : null;
  const id = clean(o.id, 20) || fnv(title + objs.join()).slice(0, 8);
  return { id, title, objs, due };
}

const wrap = (tag: string, v: unknown) => {
  const payload = b64(JSON.stringify(v));
  return `${tag}.${payload}.${fnv(payload)}`;
};
const unwrap = (tag: string, text: string): unknown | { error: string } => {
  const m = text.trim().match(new RegExp(`^${tag}\\.([A-Za-z0-9_-]+)\\.([a-z0-9]{7})$`));
  if (!m) return { error: "That does not look like the right kind of code." };
  if (fnv(m[1]) !== m[2]) return { error: "The code is damaged or incomplete. Copy it again in full." };
  try { return JSON.parse(unb64(m[1])); } catch { return { error: "The code could not be read." }; }
};
const isErr = (x: unknown): x is { error: string } => !!x && typeof x === "object" && "error" in (x as object);

export const encodeSchool = (s: School) => wrap("SCH1", s);
export const encodeAssignment = (a: Assignment) => wrap("ASG1", a);
export function decodeSchool(text: string): { ok: true; school: School } | { ok: false; error: string } {
  const v = unwrap("SCH1", text);
  if (isErr(v)) return { ok: false, error: v.error };
  const s = sanitizeSchool(v);
  return s ? { ok: true, school: s } : { ok: false, error: "The school code is missing a name." };
}
export function decodeAssignment(text: string): { ok: true; assignment: Assignment } | { ok: false; error: string } {
  const v = unwrap("ASG1", text);
  if (isErr(v)) return { ok: false, error: v.error };
  const a = sanitizeAssignment(v);
  return a ? { ok: true, assignment: a } : { ok: false, error: "The assignment has no valid skills." };
}

export interface AssignmentProgress { done: number; total: number; overdue: boolean; perObj: { id: string; secure: boolean; tried: boolean }[] }
/** How far one learner is through an assignment: a skill is done when it is secure (2/3 or better on the latest attempt). */
export function progressOn(p: LisProfile, a: Assignment, today: number): AssignmentProgress {
  const perObj = a.objs.map((id) => {
    const list = p.obj[id] ?? [];
    const last = list[list.length - 1];
    return { id, secure: !!last && last.n > 0 && last.s / last.n >= MASTERY && masteryOf(list) === "mastered", tried: list.length > 0 };
  });
  const done = perObj.filter((x) => x.secure).length;
  return { done, total: perObj.length, overdue: a.due !== null && today > a.due && done < perObj.length, perObj };
}

export interface AssignmentReport { learners: number; complete: number; started: number; overdue: number; bySkill: { id: string; secure: number; tried: number }[] }
export function assignmentReport(profiles: LisProfile[], a: Assignment, today: number): AssignmentReport {
  const prog = profiles.map((p) => progressOn(p, a, today));
  return {
    learners: profiles.length,
    complete: prog.filter((x) => x.done === x.total).length,
    started: prog.filter((x) => x.perObj.some((o) => o.tried)).length,
    overdue: prog.filter((x) => x.overdue).length,
    bySkill: a.objs.map((id, i) => ({ id, secure: prog.filter((x) => x.perObj[i].secure).length, tried: prog.filter((x) => x.perObj[i].tried).length })),
  };
}
