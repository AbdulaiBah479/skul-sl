import type { Question, Subject } from "../types";

/** School stages used by the Learning Intelligence System (LIS). */
export type StageId = "nursery" | "lower" | "upper" | "jss" | "sss";

export interface StageInfo {
  id: StageId;
  title: string;
  classes: string;
  exam: string | null;
}

export type CoreSubject = "maths" | "english" | "science" | "social";

/**
 * One learning objective: a small, testable skill with prerequisites.
 * items[0..2] are the diagnostic / guided-practice pool, items[3..5] are kept FRESH for the mastery check
 * so that "verify with a fresh task" really is a task the learner has not just practised.
 */
export interface Objective {
  id: string;
  subject: CoreSubject;
  stage: StageId;
  title: string;
  /** One-line plain statement of what the learner can do once they have mastered it. */
  can: string;
  prereqs: string[];
  /** Targeted explanation shown in the Learning Rescue Protocol. */
  teach: string[];
  worked: { problem: string; steps: string[] };
  items: Question[]; // exactly 6
  /** Existing Skul SL lesson that goes deeper, if there is one: [level, subject, topic]. */
  lesson?: [string, string, string];
}

/** A study track that is not part of the diagnosed core: Nursery, digital & practical skills, learning-how-to-learn. */
export interface Track {
  id: string;
  title: string;
  blurb: string;
  emoji: string;
  subjects: Subject[];
}
