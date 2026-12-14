/** Question and lesson shapes used across LearnOS. Everything here is fixed, written content: no AI generates or marks it. */
export type ConceptId = "fractions" | "negatives" | "order" | "equations" | "algebra";

export type Question =
  | { id: string; kind: "mc"; prompt: string; options: string[]; answer: number; explain: string; hint?: string }
  | { id: string; kind: "tf"; prompt: string; answer: boolean; explain: string; hint?: string }
  | { id: string; kind: "short"; prompt: string; accept: string[]; explain: string; hint?: string };

export type Visual =
  | { type: "bars"; rows: { label: string; parts: number; filled: number }[] }
  | { type: "line"; from: number; to: number; start: number; jump: number; label: string }
  | { type: "ladder"; steps: string[] }
  | { type: "balance"; left: string; right: string; note: string };

export interface Lesson {
  title: string;
  minutes: number;
  idea: string[];
  visual: Visual;
  steps: { do: string; because: string }[];
  checks: Question[];
}

export const mc = (id: string, prompt: string, options: string[], answer: number, explain: string, hint?: string): Question =>
  ({ id, kind: "mc", prompt, options, answer, explain, hint });
export const tf = (id: string, prompt: string, answer: boolean, explain: string, hint?: string): Question =>
  ({ id, kind: "tf", prompt, answer, explain, hint });
export const short = (id: string, prompt: string, accept: string[], explain: string, hint?: string): Question =>
  ({ id, kind: "short", prompt, accept, explain, hint });
