import { MASTERY, type LisProfile, type Result } from "./engine";
import { getObjective } from "../../content/lis/index";

/**
 * The game layer is DERIVED from the learner's own results, so it needs no extra storage and cannot drift from the real data.
 * Design choices (from research on gamified learning apps): reward effort and returning, not speed; no punishing streak loss
 * (we show "days this week", which forgives a missed day); no public ranking by default.
 */

const results = (p: LisProfile): Result[] => Object.values(p.obj).flat();

/** Experience points: trying counts (5), each right answer adds 10, fixing a rescue case adds 40, a habit tick adds 3. */
export function xpOf(p: LisProfile): number {
  let xp = 0;
  for (const r of results(p)) xp += 5 + 10 * r.s;
  xp += 40 * p.cases.filter((c) => c.phase === "resolved").length;
  xp += 3 * Object.values(p.habits).reduce((a, h) => a + h.length, 0);
  return xp;
}

export interface Level { level: number; into: number; need: number; title: string }
const TITLES = ["Curious cub", "Explorer", "Problem solver", "Rising star", "Lion Mountain climber", "Scholar", "Champion", "Master learner"];
/** Level n needs 60·(n−1)·n/2 XP in total, so early levels come quickly and later ones take more effort. */
export function levelOf(xp: number): Level {
  let level = 1;
  while (xp >= 30 * level * (level + 1)) level++;
  const base = 30 * (level - 1) * level;
  const next = 30 * level * (level + 1);
  return { level, into: xp - base, need: next - base, title: TITLES[Math.min(level - 1, TITLES.length - 1)] };
}

/** The last seven days (oldest first) and whether the learner used LIS on each. A missed day never resets anything. */
export function weekOf(p: LisProfile, today: number): { day: number; active: boolean }[] {
  const set = new Set(p.days);
  return Array.from({ length: 7 }, (_, i) => ({ day: today - 6 + i, active: set.has(today - 6 + i) }));
}

export interface Badge { id: string; icon: string; name: string; how: string; earned: boolean }
export function badgesOf(p: LisProfile, today: number): Badge[] {
  const all = results(p);
  const answered = all.reduce((a, r) => a + r.n, 0);
  const passed = (r: Result) => r.n > 0 && r.s / r.n >= MASTERY;
  const mastered = Object.values(p.obj).filter((list) => list.length && passed(list[list.length - 1])).length;
  const subjects = new Set(Object.keys(p.obj).map((id) => getObjective(id)?.subject).filter(Boolean));
  const habitDays = Object.keys(p.habits).length;
  const week = weekOf(p, today).filter((d) => d.active).length;
  // "Bounce back": a skill that was below the line and is now above it.
  const bounced = Object.values(p.obj).some((list) => list.some((r, i) => !passed(r) && list.slice(i + 1).some(passed)));
  const reviewPassed = all.some((r) => r.k === "review" && passed(r));
  const B = (id: string, icon: string, name: string, how: string, earned: boolean): Badge => ({ id, icon, name, how, earned });
  return [
    B("first", "🌱", "First steps", "Finish your first check-up or practice.", all.length > 0),
    B("brave", "🦁", "Brave learner", "Answer 50 questions.", answered >= 50),
    B("bounce", "💪", "Bounce back", "Get a skill secure after finding it hard.", bounced),
    B("rescue", "🛟", "Rescue hero", "Finish a Learning Rescue plan.", p.cases.some((c) => c.phase === "resolved")),
    B("remember", "🔁", "I remembered!", "Pass a spaced review days after learning.", reviewPassed),
    B("collector", "⭐", "Skill collector", "Get 5 skills secure.", mastered >= 5),
    B("explorer", "🧭", "Explorer", "Check skills in 3 different subjects.", subjects.size >= 3),
    B("habit", "🧠", "Study smart", "Tick a study habit on 3 different days.", habitDays >= 3),
    B("week", "📅", "Good week", "Use LIS on 5 of the last 7 days.", week >= 5),
  ];
}

/** The next badge worth aiming for, for a friendly nudge. */
export function nextBadge(p: LisProfile, today: number): Badge | undefined {
  return badgesOf(p, today).find((b) => !b.earned);
}
