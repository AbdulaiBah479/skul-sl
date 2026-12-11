"use client";
import { useSyncExternalStore } from "react";
import { addResult, dayNum, emptyProfile, type Kind, type LisProfile } from "./engine";
import { decodeProfile, sanitizeProfile } from "./share";
import { profileKey } from "./classes";

// A learner's LIS profile lives only on their own device (localStorage). Nothing is sent anywhere unless the learner
// copies a progress code and gives it to a teacher or parent.
const KEY = "skul-sl-lis-v1";
const SERVER: LisProfile = emptyProfile(0);
let cache: LisProfile | null = null;
const listeners = new Set<() => void>();

function read(): LisProfile {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = (raw && sanitizeProfile(JSON.parse(raw))) || emptyProfile();
  } catch {
    cache = emptyProfile();
  }
  return cache;
}
function write(next: LisProfile) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: keep working in memory */
  }
  listeners.forEach((l) => l());
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useLis(): LisProfile {
  return useSyncExternalStore(subscribe, read, () => SERVER);
}
/** True once the real profile has been read from the device (false during the server render / first paint). */
export function useLisReady(): boolean {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

export function updateLis(f: (p: LisProfile) => LisProfile) {
  write(f(read()));
}
export function logResult(objId: string, k: Kind, s: number, n: number) {
  const offline = typeof navigator !== "undefined" && navigator.onLine === false;
  updateLis((p) => addResult(p, objId, { d: dayNum(), k, s, n, ...(offline ? { o: 1 as const } : {}) }));
}
export function toggleHabit(habit: string, day = dayNum()) {
  updateLis((p) => {
    const cur = p.habits[String(day)] ?? [];
    const next = cur.includes(habit) ? cur.filter((h) => h !== habit) : [...cur, habit];
    const habits = { ...p.habits };
    if (next.length) habits[String(day)] = next;
    else delete habits[String(day)];
    return { ...p, habits, days: p.days.includes(day) ? p.days : [...p.days, day].slice(-400) };
  });
}
export function resetLis() {
  write(emptyProfile());
}
/** Replace this device's profile with one from a progress code (moving to a new phone, or restoring a backup). */
export function restoreFromCode(code: string): { ok: true } | { ok: false; error: string } {
  const d = decodeProfile(code);
  if (!d.ok) return d;
  write(d.profile);
  return { ok: true };
}

// ---------- teacher's class (kept on the teacher's own device) ----------
const CKEY = "skul-sl-lis-class-v1";
const CSERVER: LisProfile[] = [];
let ccache: LisProfile[] | null = null;
const clisteners = new Set<() => void>();

function cread(): LisProfile[] {
  if (ccache) return ccache;
  try {
    const raw = localStorage.getItem(CKEY);
    const arr = raw ? JSON.parse(raw) : [];
    ccache = (Array.isArray(arr) ? arr : []).map(sanitizeProfile).filter((p): p is LisProfile => p !== null).slice(0, 400);
  } catch {
    ccache = [];
  }
  return ccache;
}
function cwrite(next: LisProfile[]) {
  ccache = next;
  try {
    localStorage.setItem(CKEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
  clisteners.forEach((l) => l());
}
function csubscribe(cb: () => void) {
  clisteners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === CKEY) {
      ccache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    clisteners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}
export function useClass(): LisProfile[] {
  return useSyncExternalStore(csubscribe, cread, () => CSERVER);
}

const pkey = profileKey;
const lastDay = (p: LisProfile) => Math.max(0, ...p.days);

/** Add learners from pasted progress codes (one per line or separated by spaces). A learner who is already there is updated. */
export function importCodes(text: string): { added: number; updated: number; failed: number; firstError: string | null } {
  const codes = text.split(/\s+/).filter((c) => c.length > 0);
  let added = 0, updated = 0, failed = 0;
  let firstError: string | null = null;
  let list = [...cread()];
  for (const c of codes) {
    const d = decodeProfile(c);
    if (!d.ok) {
      failed++;
      firstError ??= d.error;
      continue;
    }
    const i = list.findIndex((x) => pkey(x) === pkey(d.profile));
    if (i >= 0) {
      if (lastDay(d.profile) >= lastDay(list[i])) list[i] = d.profile;
      updated++;
    } else {
      list.push(d.profile);
      added++;
    }
  }
  list = list.slice(0, 400);
  if (added || updated) cwrite(list);
  return { added, updated, failed, firstError };
}
export function removeFromClass(key: string) {
  cwrite(cread().filter((p) => pkey(p) !== key));
}
export function clearClass() {
  cwrite([]);
}

/** Replace this device's profile and class list in one step (used by demo mode). */
export function replaceAll(profile: LisProfile, list: LisProfile[]) {
  write(profile);
  cwrite(list);
}
