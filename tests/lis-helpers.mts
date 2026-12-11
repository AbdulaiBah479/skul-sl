// Small bridge so the browser test can reuse the engine's own rules to work out what the page should show.
import { findRoot, probesFor as probesForRaw, statusMap, type LisProfile } from "../src/lib/lis/engine.ts";
import { sanitizeProfile } from "../src/lib/lis/share.ts";

export { findRoot };
export const sanitizeAny = sanitizeProfile;
/** Probes for an objective given the raw stored profile JSON read from the browser. */
export function probesFor(obj: string, rawProfile: unknown): string[] {
  const p = sanitizeProfile(rawProfile) as LisProfile;
  return probesForRaw(obj, statusMap(p));
}
