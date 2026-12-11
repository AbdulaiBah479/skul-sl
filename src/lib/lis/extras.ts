"use client";
import { localStore } from "./local";
import type { MockResult } from "./exam";
import type { CoreSubject, StageId } from "../../content/lis/types";

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === "object" && !Array.isArray(x);

export const mockStore = localStore<MockResult[]>("skul-sl-lis-mock-v1", [], (x): x is MockResult[] => Array.isArray(x) && x.every((r) => isObj(r) && typeof r.score === "number" && typeof r.n === "number"));
export const addMock = (r: MockResult) => mockStore.set((l) => [...l, r].slice(-50));

export interface PlanSettings { subject: CoreSubject; stage: StageId; perWeek: number; examDay: string }
const defaults: PlanSettings = { subject: "maths", stage: "jss", perWeek: 4, examDay: "" };
export const planStore = localStore<PlanSettings>("skul-sl-lis-plan-v1", defaults, (x): x is PlanSettings => isObj(x) && typeof x.perWeek === "number" && typeof x.subject === "string");

export interface Feedback { id: string; date: string; gaps: 1 | 2 | 3 | 4 | 5; action: 1 | 2 | 3 | 4 | 5; time: 1 | 2 | 3 | 4 | 5; note: string }
export const feedbackStore = localStore<Feedback[]>("skul-sl-lis-feedback-v1", [], (x): x is Feedback[] => Array.isArray(x) && x.every((r) => isObj(r) && typeof r.gaps === "number"));
