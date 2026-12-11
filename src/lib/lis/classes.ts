// Teacher view: turns a set of learner profiles (imported on the teacher's own device) into class-level evidence.
import { OBJECTIVES, getObjective } from "../../content/lis/index";
import { dayNum, impactOf, recommend, statusMap, summarise, type Impact, type LisProfile, type Recommendation } from "./engine";

export interface ObjectiveRow {
  id: string;
  title: string;
  subject: string;
  stage: string;
  tested: number; // learners with any result on this objective
  notSecure: number; // struggling or developing
  struggling: number;
  reteach: boolean; // enough of the class is not secure that it is worth teaching again to everyone
}
export interface LearnerRow {
  key: string;
  nick: string;
  cls: string;
  stage: string;
  mastered: number;
  tested: number;
  struggling: string[]; // objective ids
  escalated: string[]; // objective ids waiting for a teacher
  open: number;
  top: Recommendation | null;
  impact: Impact;
}
export interface ClassReport {
  learners: number;
  objectives: ObjectiveRow[];
  rows: LearnerRow[];
  avgGain: number | null; // percentage points
  avgMastery: number | null;
  avgRetention: number | null;
  avgHabitDays: number | null;
}

export const profileKey = (p: LisProfile) => `${p.nick}|${p.cls}|${p.created}`;

/** A topic is flagged for whole-class reteaching when at least 3 learners were checked and 40% or more are not secure. */
export const RETEACH_MIN = 3;
export const RETEACH_SHARE = 0.4;

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export function classReport(profiles: LisProfile[], today = dayNum()): ClassReport {
  const statuses = profiles.map(statusMap);
  const objectives: ObjectiveRow[] = OBJECTIVES.map((o) => {
    const tested = statuses.filter((s) => s[o.id] !== "unknown").length;
    const struggling = statuses.filter((s) => s[o.id] === "struggling").length;
    const notSecure = struggling + statuses.filter((s) => s[o.id] === "developing").length;
    return { id: o.id, title: o.title, subject: o.subject, stage: o.stage, tested, notSecure, struggling, reteach: tested >= RETEACH_MIN && notSecure / tested >= RETEACH_SHARE };
  }).filter((o) => o.tested > 0);

  const rows: LearnerRow[] = profiles.map((p, i) => {
    const sum = summarise(p);
    const st = statuses[i];
    return {
      key: profileKey(p),
      nick: p.nick || "Learner",
      cls: p.cls,
      stage: p.stage,
      mastered: sum.mastered,
      tested: sum.tested,
      struggling: OBJECTIVES.filter((o) => st[o.id] === "struggling").map((o) => o.id),
      escalated: p.cases.filter((c) => c.phase === "escalated").map((c) => c.obj),
      open: sum.open,
      top: recommend(p, today, 1)[0] ?? null,
      impact: impactOf(p),
    };
  });
  rows.sort((a, b) => b.escalated.length - a.escalated.length || b.struggling.length - a.struggling.length || a.nick.localeCompare(b.nick));

  return {
    learners: profiles.length,
    objectives: objectives.sort((a, b) => Number(b.reteach) - Number(a.reteach) || b.notSecure / b.tested - a.notSecure / a.tested),
    rows,
    avgGain: mean(rows.map((r) => r.impact.gain).filter((x): x is number => x !== null)),
    avgMastery: mean(rows.map((r) => r.impact.masteryShare).filter((x): x is number => x !== null)),
    avgRetention: mean(rows.map((r) => r.impact.retention).filter((x): x is number => x !== null)),
    avgHabitDays: mean(rows.map((r) => r.impact.habitDays)),
  };
}

const csvCell = (x: string | number | null) => {
  const s = x === null ? "" : String(x);
  // guard against spreadsheet formula injection from nicknames
  const safe = /^[=+\-@\t\r]/.test(s) ? "'" + s : s;
  return /[",\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

export function classCsv(rep: ClassReport): string {
  const head = ["nickname", "class", "stage", "skills_checked", "skills_secure", "needs_support", "waiting_for_teacher", "baseline_to_follow_up_gain_points", "retention_percent", "habit_days"];
  const lines = [head.join(",")];
  for (const r of rep.rows) {
    const title = (id: string) => getObjective(id)?.title ?? id;
    lines.push(
      [
        r.nick, r.cls, r.stage, r.tested, r.mastered,
        r.struggling.map(title).join("; "),
        r.escalated.map(title).join("; "),
        r.impact.gain === null ? null : Math.round(r.impact.gain),
        r.impact.retention === null ? null : Math.round(r.impact.retention * 100),
        r.impact.habitDays,
      ].map(csvCell).join(",")
    );
  }
  return lines.join("\n") + "\n";
}
