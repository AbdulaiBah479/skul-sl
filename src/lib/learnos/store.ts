"use client";
import { useSyncExternalStore } from "react";
import { useCurrent } from "../account";
import { EMPTY, isState, record, type State } from "./model";
import type { Question } from "../../content/learnos/types";

/*
 * Progress is kept per learner account, on this device. Anyone not signed in as a learner (guests, teachers, school
 * leaders) sees the sample demonstration, stored under "demo". Switching account switches progress.
 */
const KEY = "learnos-v2";
const OLD = "learnos-v1";
const SESSION = "skul-sl-session-v1";
const ACCOUNTS = "skul-sl-accounts-v1";

type All = Record<string, State>;
let cache: All | null = null;
const subs = new Set<() => void>();

function readAll(): All {
  if (cache) return cache;
  let all: All = {};
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
    if (raw && typeof raw === "object") for (const [k, v] of Object.entries(raw)) if (isState(v)) all[k] = v;
    if (!localStorage.getItem(KEY)) {
      const old = JSON.parse(localStorage.getItem(OLD) ?? "null"); // progress saved before accounts had their own
      if (isState(old)) all = { demo: old };
    }
  } catch { all = {}; }
  cache = all;
  return all;
}
function write(all: All) {
  cache = all;
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* keep in memory */ }
  subs.forEach((s) => s());
}

/** Which progress is current, read at the moment of use. */
export function currentKey(): string {
  try {
    const id = JSON.parse(localStorage.getItem(SESSION) ?? '""');
    const list = JSON.parse(localStorage.getItem(ACCOUNTS) ?? "[]") as { id: string; role: string }[];
    return list.find((a) => a.id === id && a.role === "learner")?.id ?? "demo";
  } catch { return "demo"; }
}

export function useLearn(): State {
  const me = useCurrent();
  const key = me?.role === "learner" ? me.id : "demo";
  return useSyncExternalStore(
    (cb) => { subs.add(cb); return () => { subs.delete(cb); }; },
    () => readAll()[key] ?? EMPTY,
    () => EMPTY,
  );
}

export const update = (f: (s: State) => State) => { const all = readAll(); const k = currentKey(); write({ ...all, [k]: f(all[k] ?? EMPTY) }); };
export const resetDemo = () => update(() => EMPTY);
export const answer = (q: Question, given: string) => update((s) => record(s, q, given));
export const forgetLearner = (id: string) => { const { [id]: _gone, ...rest } = readAll(); write(rest); };
