"use client";
import { localStore } from "./lis/local";
import { updateLis } from "./lis/store";
import { LOCK_MS, MAX_TRIES, hashPin, isRole, randomSalt, validateNick, validatePin, type Role } from "./accountRules";

// Device-only accounts. They let a shared phone or tablet keep separate people apart, and they show how sign-up and
// login will work. They are NOT secure accounts: nothing is sent to a server, and the optional PIN is a lock for a shared
// device, not protection against someone who can read this browser's storage. A real school database will replace this.
export interface Account {
  id: string;
  nick: string;
  role: Role;
  school: string;
  cls: string;
  pin?: { salt: string; hash: string };
  created: number;
}
const isAccount = (x: unknown): x is Account => {
  if (typeof x !== "object" || x === null) return false;
  const a = x as Record<string, unknown>;
  return typeof a.id === "string" && typeof a.nick === "string" && isRole(a.role) && typeof a.school === "string" && typeof a.cls === "string" && typeof a.created === "number";
};
export const accountsStore = localStore<Account[]>("skul-sl-accounts-v1", [], (x): x is Account[] => Array.isArray(x) && x.every(isAccount));
const sessionStore = localStore<string>("skul-sl-session-v1", "", (x): x is string => typeof x === "string");

export const useAccounts = () => accountsStore.use();
/** The signed-in account, or null. */
export function useCurrent(): Account | null {
  const list = accountsStore.use();
  const id = sessionStore.use();
  return list.find((a) => a.id === id) ?? null;
}

export interface NewAccount { nick: string; role: Role; school: string; cls: string; pin: string }

export async function createAccount(input: NewAccount, existing: Account[]): Promise<{ ok: true; account: Account } | { ok: false; error: string }> {
  const nickErr = validateNick(input.nick, existing.map((a) => a.nick));
  if (nickErr) return { ok: false, error: nickErr };
  const pinErr = validatePin(input.pin);
  if (pinErr) return { ok: false, error: pinErr };
  const account: Account = {
    id: crypto.randomUUID(),
    nick: input.nick.trim(),
    role: input.role,
    school: input.school.trim().slice(0, 60),
    cls: input.cls.trim().slice(0, 12),
    created: Date.now(),
  };
  if (input.pin) {
    const salt = randomSalt();
    account.pin = { salt, hash: await hashPin(input.pin, salt) };
  }
  accountsStore.set((l) => [...l, account]);
  sessionStore.set(() => account.id);
  // a learner's nickname and class also name their learning profile, if it has no name yet
  if (account.role === "learner") updateLis((p) => (p.nick ? p : { ...p, nick: account.nick, cls: account.cls || p.cls }));
  return { ok: true, account };
}

const fails: Record<string, { n: number; until: number }> = {};

export async function logIn(account: Account, pin: string): Promise<{ ok: true } | { ok: false; error: string; locked?: boolean }> {
  const f = (fails[account.id] ??= { n: 0, until: 0 });
  if (Date.now() < f.until) return { ok: false, locked: true, error: `Too many tries. Wait ${Math.ceil((f.until - Date.now()) / 1000)} seconds, then try again.` };
  if (account.pin) {
    const ok = (await hashPin(pin, account.pin.salt)) === account.pin.hash;
    if (!ok) {
      f.n++;
      if (f.n >= MAX_TRIES) {
        f.n = 0;
        f.until = Date.now() + LOCK_MS;
        return { ok: false, locked: true, error: "Too many tries. Wait 30 seconds, then try again." };
      }
      return { ok: false, error: `That PIN is not right. ${MAX_TRIES - f.n} ${MAX_TRIES - f.n === 1 ? "try" : "tries"} left.` };
    }
  }
  f.n = 0;
  sessionStore.set(() => account.id);
  return { ok: true };
}

export const logOut = () => sessionStore.set(() => "");
export function deleteAccount(id: string) {
  accountsStore.set((l) => l.filter((a) => a.id !== id));
  sessionStore.set((s) => (s === id ? "" : s));
}
