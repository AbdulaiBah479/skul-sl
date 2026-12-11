"use client";
import { localStore } from "./local";
import type { MockResult } from "./exam";
import type { CoreSubject, StageId } from "../../content/lis/types";
import { sanitizeAssignment, sanitizeSchool, type Assignment, type School } from "./school";

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);

export const mockStore = localStore<MockResult[]>("skul-sl-lis-mock-v1", [], (x): x is MockResult[] => Array.isArray(x) && x.every((r) => isObj(r) && typeof r.score === "number" && typeof r.n === "number"));
export const addMock = (r: MockResult) => mockStore.set((l) => [...l, r].slice(-50));

export interface PlanSettings { subject: CoreSubject; stage: StageId; perWeek: number; examDay: string }
const defaults: PlanSettings = { subject: "maths", stage: "jss", perWeek: 4, examDay: "" };
export const planStore = localStore<PlanSettings>("skul-sl-lis-plan-v1", defaults, (x): x is PlanSettings => isObj(x) && typeof x.perWeek === "number" && typeof x.subject === "string");

export interface Feedback { id: string; date: string; gaps: 1 | 2 | 3 | 4 | 5; action: 1 | 2 | 3 | 4 | 5; time: 1 | 2 | 3 | 4 | 5; note: string }
export const feedbackStore = localStore<Feedback[]>("skul-sl-lis-feedback-v1", [], (x): x is Feedback[] => Array.isArray(x) && x.every((r) => isObj(r) && typeof r.gaps === "number"));

// School space. "joined" is the learner's school; "mine" is the school a teacher or head sets up.
export interface SchoolState { joined: School | null; mine: School | null; received: Assignment[]; made: Assignment[] }
const emptySchool: SchoolState = { joined: null, mine: null, received: [], made: [] };
export const schoolStore = localStore<SchoolState>("skul-sl-lis-school-v1", emptySchool, (x): x is SchoolState => {
  if (!isObj(x)) return false;
  const o = x as Record<string, unknown>;
  const okS = (v: unknown) => v === null || sanitizeSchool(v) !== null;
  const okA = (v: unknown) => Array.isArray(v) && v.every((a) => sanitizeAssignment(a) !== null);
  return okS(o.joined) && okS(o.mine) && okA(o.received) && okA(o.made);
});

/** True while the sample learner and classes are loaded, so the app can say so and offer a way out. */
export const demoStore = localStore<boolean>("skul-sl-lis-demo-v1", false, (x): x is boolean => typeof x === "boolean");
