import { OBJECTIVES, allPrereqs, stageIndex } from "../../content/lis/index";
import type { StageId, CoreSubject } from "../../content/lis/types";
import { MASTERY, reviewItems, shuffle, statusMap, type Item, type LisProfile, type Rng } from "./engine";

/** A timed practice paper: one question from each of several skills up to the chosen stage, with the skill recorded. */
export interface MockItem extends Item { obj: string }
export interface MockResult { d: number; subject: string; stage: StageId; secs: number; limit: number; score: number; n: number; byObj: Record<string, [number, number]> }

export const MOCK_SIZES = [10, 15, 20] as const;
/** Time allowed: 90 seconds per question. */
export const secsPerQuestion = 90;

export function buildMock(subject: CoreSubject, stage: StageId, n: number, rng: Rng = Math.random): MockItem[] {
  const pool = OBJECTIVES.filter((o) => o.subject === subject && stageIndex(o.stage) <= stageIndex(stage));
  const order = shuffle(pool, rng);
  const out: MockItem[] = [];
  let round = 0;
  while (out.length < n && order.length && round < 6) {
    for (const o of order) {
      if (out.length >= n) break;
      const it = reviewItems(o.id, rng)[round % 3];
      if (it && !out.some((x) => x.q === it.q)) out.push({ ...it, obj: o.id });
    }
    round++;
  }
  return shuffle(out, rng).slice(0, n);
}

/** Skills to revise after a paper: any skill where fewer than 2/3 of its questions were right, weakest first. */
export function weakSkills(byObj: Record<string, [number, number]>): string[] {
  return Object.entries(byObj).filter(([, [s, n]]) => n > 0 && s / n < MASTERY).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([id]) => id);
}

export interface PlanItem { obj: string; why: string }
/** A rules-based weekly revision list: open gaps first, then untested skills, then skills due a refresh. Every item says why. */
export function studyPlan(p: LisProfile, subject: CoreSubject, stage: StageId, perWeek: number): PlanItem[] {
  const st = statusMap(p);
  const pool = OBJECTIVES.filter((o) => o.subject === subject && stageIndex(o.stage) <= stageIndex(stage));
  const items: PlanItem[] = [];
  for (const o of pool) {
    if (st[o.id] === "struggling") items.push({ obj: o.id, why: "You found this hard recently. Fix it first." });
  }
  for (const o of pool) {
    if (st[o.id] === "developing") items.push({ obj: o.id, why: "Nearly there. One more good attempt makes it secure." });
  }
  for (const o of pool) {
    if (!st[o.id] || st[o.id] === "unknown") {
      const missingBelow = allPrereqs(o.id).some((id) => st[id] === "struggling");
      if (!missingBelow) items.push({ obj: o.id, why: "Not checked yet. Find out where you stand." });
    }
  }
  return items.slice(0, Math.max(1, perWeek));
}
