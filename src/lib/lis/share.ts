// Learner → teacher/parent sharing without any server: a progress profile is packed into a short text code (or file)
// that the learner chooses to hand over. Nothing leaves the device unless the learner copies or sends it.
import { OBJECTIVES, STAGES } from "../../content/lis/index";
import type { StageId } from "../../content/lis/index";
import { HABITS, type Kind, type LisProfile, type Result, type RescueCase, type RescuePhase } from "./engine";

const IDS = new Set(OBJECTIVES.map((o) => o.id));
const KINDS: Kind[] = ["diag", "practice", "verify", "review"];
const PHASES: RescuePhase[] = ["diagnose", "teach", "verify", "resolved", "escalated"];
const HABIT_IDS = new Set<string>(HABITS.map((h) => h.id));
const STAGE_IDS = new Set<string>(STAGES.map((s) => s.id));

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);
const int = (x: unknown, lo: number, hi: number): number | null => (typeof x === "number" && Number.isInteger(x) && x >= lo && x <= hi ? x : null);
const clean = (x: unknown, max: number) => (typeof x === "string" ? x.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, max) : "");

function sanitizeResult(x: unknown): Result | null {
  if (!isObj(x)) return null;
  const d = int(x.d, 0, 100000), n = int(x.n, 1, 10);
  if (d === null || n === null) return null;
  const s = int(x.s, 0, n);
  if (s === null || !KINDS.includes(x.k as Kind)) return null;
  return x.o === 1 ? { d, k: x.k as Kind, s, n, o: 1 } : { d, k: x.k as Kind, s, n };
}

function sanitizeCase(x: unknown): RescueCase | null {
  if (!isObj(x) || typeof x.obj !== "string" || !IDS.has(x.obj) || !PHASES.includes(x.phase as RescuePhase)) return null;
  const started = int(x.started, 0, 100000), updated = int(x.updated, 0, 100000), cycles = int(x.cycles, 0, 20);
  if (started === null || updated === null || cycles === null) return null;
  const reviews = (Array.isArray(x.reviews) ? x.reviews : [])
    .map((r) => (isObj(r) && typeof r.obj === "string" && IDS.has(r.obj) && int(r.due, 0, 100000) !== null ? { obj: r.obj, due: r.due as number, done: r.done === true } : null))
    .filter((r): r is { obj: string; due: number; done: boolean } => r !== null)
    .slice(0, 12);
  const root = typeof x.root === "string" && IDS.has(x.root) ? x.root : null;
  const note = clean(x.note, 200);
  return { obj: x.obj, root, phase: x.phase as RescuePhase, started, updated, cycles, reviews, ...(note ? { note } : {}) };
}

/** Validate anything that claims to be a profile (from storage or from a pasted code). Returns null if it is not one. */
export function sanitizeProfile(x: unknown): LisProfile | null {
  if (!isObj(x)) return null;
  const obj: Record<string, Result[]> = {};
  if (isObj(x.obj)) {
    for (const [id, list] of Object.entries(x.obj)) {
      if (!IDS.has(id) || !Array.isArray(list)) continue;
      const rs = list.map(sanitizeResult).filter((r): r is Result => r !== null).slice(-40);
      if (rs.length) obj[id] = rs;
    }
  }
  const habits: Record<string, string[]> = {};
  if (isObj(x.habits)) {
    for (const [d, list] of Object.entries(x.habits)) {
      if (!/^\d{1,6}$/.test(d) || !Array.isArray(list)) continue;
      const h = [...new Set(list.filter((i): i is string => typeof i === "string" && HABIT_IDS.has(i)))];
      if (h.length) habits[d] = h;
    }
  }
  const days = (Array.isArray(x.days) ? x.days : []).map((d) => int(d, 0, 100000)).filter((d): d is number => d !== null).slice(-400);
  return {
    v: 1,
    nick: clean(x.nick, 24),
    cls: clean(x.cls, 16),
    stage: (STAGE_IDS.has(x.stage as string) ? x.stage : "jss") as StageId,
    created: int(x.created, 0, 100000) ?? 0,
    obj,
    cases: (Array.isArray(x.cases) ? x.cases : []).map(sanitizeCase).filter((c): c is RescueCase => c !== null).slice(0, 60),
    habits,
    days,
  };
}

// ---------- text code ----------
export function fnv(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(36).padStart(7, "0");
}
export function b64(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function unb64(s: string): string {
  const pad = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(pad + "=".repeat((4 - (pad.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

/** "LIS1.<payload>.<checksum>": the checksum catches a mistyped or half-copied code. */
export function encodeProfile(p: LisProfile): string {
  const payload = b64(JSON.stringify(p));
  return `LIS1.${payload}.${fnv(payload)}`;
}

export type Decoded = { ok: true; profile: LisProfile } | { ok: false; error: string };

export function decodeProfile(text: string): Decoded {
  const t = text.trim();
  const m = /^LIS1\.([A-Za-z0-9_-]+)\.([0-9a-z]{7})$/.exec(t);
  if (!m) return { ok: false, error: "That does not look like a Skul SL progress code. It should start with LIS1." };
  if (fnv(m[1]) !== m[2]) return { ok: false, error: "The code is damaged or incomplete. Copy it again in full." };
  try {
    const p = sanitizeProfile(JSON.parse(unb64(m[1])));
    return p ? { ok: true, profile: p } : { ok: false, error: "The code could not be read." };
  } catch {
    return { ok: false, error: "The code could not be read." };
  }
}
