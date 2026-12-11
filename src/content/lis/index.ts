import type { CoreSubject, Objective, StageId, StageInfo } from "./types";
import { MATHS } from "./maths";
import { ENGLISH } from "./english";
import { MATHS2 } from "./maths2";
import { ENGLISH2 } from "./english2";
import { SCIENCE } from "./science";
import { SOCIAL } from "./social";

export type { Objective, StageId, StageInfo, CoreSubject, Track } from "./types";

/**
 * DRAFT curriculum map. The objectives are written to cover the foundations that learners commonly need, in a sensible
 * order, but they have NOT yet been checked against the current MBSSE syllabus or WAEC syllabuses. Do not present them
 * as the official curriculum until a qualified teacher has reviewed and versioned them (see /lis/about).
 */
export const CURRICULUM_VERSION = "draft-0.3 (2026-12)";

export const STAGES: StageInfo[] = [
  { id: "nursery", title: "Nursery & Early Primary", classes: "Nursery – Class 1", exam: null },
  { id: "lower", title: "Lower Primary", classes: "Class 1 – 3", exam: null },
  { id: "upper", title: "Upper Primary", classes: "Class 4 – 6", exam: "NPSE" },
  { id: "jss", title: "Junior Secondary", classes: "JSS 1 – 3", exam: "BECE" },
  { id: "sss", title: "Senior Secondary", classes: "SSS 1 – 3", exam: "WASSCE" },
];

export const SUBJECTS: { id: CoreSubject; title: string; emoji: string }[] = [
  { id: "maths", title: "Mathematics", emoji: "➕" },
  { id: "english", title: "English", emoji: "📖" },
  { id: "science", title: "Science", emoji: "🔬" },
  { id: "social", title: "Social Studies", emoji: "🌍" },
];

export const OBJECTIVES: Objective[] = [...MATHS, ...MATHS2, ...ENGLISH, ...ENGLISH2, ...SCIENCE, ...SOCIAL];
const BY_ID = new Map(OBJECTIVES.map((o) => [o.id, o]));

export function getObjective(id: string): Objective | undefined {
  return BY_ID.get(id);
}
export function objectivesFor(subject: CoreSubject, stage?: StageId): Objective[] {
  return OBJECTIVES.filter((o) => o.subject === subject && (!stage || o.stage === stage));
}
export function stageInfo(id: StageId): StageInfo {
  return STAGES.find((s) => s.id === id)!;
}
export function stageIndex(id: StageId): number {
  return STAGES.findIndex((s) => s.id === id);
}

/** Every prerequisite of an objective, direct and indirect, nearest first (breadth-first). */
export function allPrereqs(id: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>([id]);
  let frontier = [id];
  while (frontier.length) {
    const next: string[] = [];
    for (const f of frontier) {
      for (const p of getObjective(f)?.prereqs ?? []) {
        if (!seen.has(p)) {
          seen.add(p);
          out.push(p);
          next.push(p);
        }
      }
    }
    frontier = next;
  }
  return out;
}

/** Objectives that list `id` as a direct prerequisite (what this skill unlocks). */
export function unlocks(id: string): Objective[] {
  return OBJECTIVES.filter((o) => o.prereqs.includes(id));
}

export const DIAG_ITEMS = [0, 1, 2] as const;
export const FRESH_ITEMS = [3, 4, 5] as const;

import { NURSERY } from "./nursery";
import { SKILLS } from "./skills";
import { HABITS_TRACK } from "./habits";
import { FUTURES } from "./futures";
import type { Track } from "./types";

/** Study tracks that sit beside the diagnosed core: reading-with-a-grown-up Nursery lessons, skills, and learning-how-to-learn. */
export const TRACKS: Track[] = [NURSERY, SKILLS, HABITS_TRACK, FUTURES];
export function getTrack(id: string): Track | undefined {
  return TRACKS.find((t) => t.id === id);
}
export function trackTopic(track: string, subject: string, topic: string) {
  const t = getTrack(track);
  const s = t?.subjects.find((x) => x.id === subject);
  const tp = s?.topics.find((x) => x.id === topic);
  return t && s && tp ? { track: t, subject: s, topic: tp } : undefined;
}
export function allTrackTopics() {
  return TRACKS.flatMap((t) => t.subjects.flatMap((s) => s.topics.map((tp) => ({ track: t, subject: s, topic: tp, key: `lis-${t.id}/${s.id}/${tp.id}` }))));
}
