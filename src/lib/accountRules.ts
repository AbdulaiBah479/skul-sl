// Rules for device-only accounts. Pure functions, so they can be tested without a browser.
// These accounts live on this device only: there is no server and no database yet.

export const ROLES = [
  { id: "learner", label: "Learner", emoji: "🎒", blurb: "Practise, get rescue plans, see my notes" },
  { id: "teacher", label: "Teacher", emoji: "🧑‍🏫", blurb: "Add class notes, see class progress" },
  { id: "school", label: "School leader", emoji: "🏫", blurb: "School space, notes and overview" },
] as const;
export type Role = (typeof ROLES)[number]["id"];
export const isRole = (x: unknown): x is Role => ROLES.some((r) => r.id === x);

export const MAX_TRIES = 5;
export const LOCK_MS = 30_000;

/** A nickname only: never a full name, an email address or a phone number. */
export function validateNick(raw: string, taken: string[]): string | null {
  const nick = raw.trim();
  if (nick.length < 2) return "Use at least 2 characters.";
  if (nick.length > 24) return "Use 24 characters or fewer.";
  if (nick.includes("@")) return "Please do not use an email address. A nickname is enough.";
  if ((nick.match(/\d/g) ?? []).length >= 7) return "Please do not use a phone number. A nickname is enough.";
  if (!/^[\p{L}\p{N}][\p{L}\p{N} '’._-]*$/u.test(nick)) return "Use letters, numbers, spaces and . _ - only.";
  if (taken.some((t) => t.trim().toLowerCase() === nick.toLowerCase())) return "That nickname is already used on this device. Try another.";
  return null;
}

/** The PIN is optional. If it is given it must be exactly four digits. */
export function validatePin(pin: string): string | null {
  if (pin === "") return null;
  return /^\d{4}$/.test(pin) ? null : "A PIN is exactly 4 digits.";
}

export function randomSalt(): string {
  const b = new Uint8Array(16);
  crypto.getRandomValues(b);
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}

export async function hashPin(pin: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${pin}`);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf), (x) => x.toString(16).padStart(2, "0")).join("");
}

/** A short colour for an avatar, chosen from the nickname so it stays the same. */
const TONES = ["#14803c", "#1c6fd1", "#b45309", "#8b5cf6", "#be123c", "#0f766e"];
export function toneOf(nick: string): string {
  let h = 0;
  for (const ch of nick) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  return TONES[h % TONES.length];
}
