"use client";
import { useSyncExternalStore } from "react";

/** A tiny device-only store for extras that are not part of the shareable learner profile (mock papers, plans, teacher feedback). */
export function localStore<T>(key: string, empty: T, valid: (x: unknown) => x is T) {
  let cache: T | null = null;
  const subs = new Set<() => void>();
  const read = (): T => {
    if (cache) return cache;
    try {
      const raw = localStorage.getItem(key);
      const v = raw ? JSON.parse(raw) : null;
      cache = valid(v) ? v : empty;
    } catch {
      cache = empty;
    }
    return cache;
  };
  const set = (f: (x: T) => T) => {
    cache = f(read());
    try { localStorage.setItem(key, JSON.stringify(cache)); } catch { /* keep in memory */ }
    subs.forEach((s) => s());
  };
  const subscribe = (cb: () => void) => { subs.add(cb); return () => { subs.delete(cb); }; };
  return { use: () => useSyncExternalStore(subscribe, read, () => empty), set, reset: () => set(() => empty) };
}
