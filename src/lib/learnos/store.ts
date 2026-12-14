"use client";
import { localStore } from "../lis/local";
import { EMPTY, isState, record, type State } from "./model";
import type { Question } from "../../content/learnos/types";

const store = localStore<State>("learnos-v1", EMPTY, isState);

export const useLearn = store.use;
export const update = store.set;
export const resetDemo = store.reset;
export const answer = (q: Question, given: string) => store.set((s) => record(s, q, given));
