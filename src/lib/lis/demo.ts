import { dayNum, emptyProfile, type LisProfile, type Result } from "./engine";

/** Sample learner and sample classes for demos and training. Made up: no real children. */
const R = (d: number, k: Result["k"], s: number, n = 3): Result => ({ d, k, s, n });

function mk(today: number, nick: string, cls: string, obj: Record<string, Result[]>, more: Partial<LisProfile> = {}): LisProfile {
  const days = Array.from(new Set(Object.values(obj).flat().map((r) => r.d))).sort((a, b) => a - b);
  return { ...emptyProfile(today - 20), nick, cls, stage: "jss", obj, habits: {}, days, ...more };
}

export function demoData(today = dayNum()): { me: LisProfile; list: LisProfile[] } {
  const t = today;
  const me = mk(t, "Fatmata", "JSS2A", {
    "m-fractions": [R(t - 5, "diag", 1), R(t - 3, "practice", 1)],
    "m-count": [R(t - 5, "diag", 3), R(t - 4, "practice", 3)],
    "m-place": [R(t - 4, "diag", 3)],
    "m-decimals": [R(t - 2, "diag", 2), R(t - 1, "practice", 3)],
    "e-tenses": [R(t - 2, "diag", 3)],
    "s-matter": [R(t - 1, "diag", 3)],
    "ss-sl-geography": [R(t, "diag", 3)],
  }, {
    cases: [{ obj: "m-fractions", root: "m-divide", phase: "teach", started: t - 3, updated: t - 2, cycles: 0, reviews: [] }],
    habits: { [String(t)]: ["recall", "plan"], [String(t - 1)]: ["reflect"] },
    days: [t - 5, t - 4, t - 3, t - 2, t - 1, t],
  });
  const esc = (obj: string, root: string, started: number): LisProfile["cases"][number] => ({ obj, root, phase: "escalated", started, updated: t - 1, cycles: 2, reviews: [] });
  const a: [string, string, Record<string, Result[]>, LisProfile["cases"]?][] = [
    ["Musa", "JSS2A", { "m-fractions": [R(t - 3, "diag", 0), R(t - 2, "practice", 1)], "m-decimals": [R(t - 2, "diag", 1)], "m-percent": [R(t - 1, "diag", 3)] }],
    ["Aminata", "JSS2A", { "m-fractions": [R(t - 3, "diag", 1), R(t - 2, "practice", 1)], "m-decimals": [R(t - 2, "diag", 3)], "m-percent": [R(t - 1, "diag", 2)] }],
    ["Ibrahim", "JSS2A", { "m-fractions": [R(t - 3, "diag", 3)], "m-decimals": [R(t - 2, "diag", 3)], "m-percent": [R(t - 1, "diag", 1), R(t, "practice", 1)] }],
    ["Kadiatu", "JSS2A", { "m-fractions": [R(t - 3, "diag", 0), R(t - 2, "practice", 0)], "m-decimals": [R(t - 2, "diag", 2)] }, [esc("m-fractions", "m-divide", t - 6)]],
    ["Sorie", "JSS2A", { "m-fractions": [R(t - 3, "diag", 2), R(t - 2, "practice", 3)], "m-percent": [R(t - 1, "diag", 3)] }],
    ["Mariama", "JSS2A", { "m-fractions": [R(t - 3, "diag", 1), R(t - 2, "practice", 0)], "m-decimals": [R(t - 2, "diag", 0)] }],
    ["Alhaji", "JSS3B", { "m-equations": [R(t - 4, "diag", 1), R(t - 3, "practice", 1)], "m-algebra-expr": [R(t - 4, "diag", 3)], "e-tenses": [R(t - 2, "diag", 2)] }],
    ["Isatu", "JSS3B", { "m-equations": [R(t - 4, "diag", 3)], "m-algebra-expr": [R(t - 4, "diag", 3)], "e-tenses": [R(t - 2, "diag", 3)] }],
    ["Foday", "JSS3B", { "m-equations": [R(t - 4, "diag", 0), R(t - 3, "practice", 1)], "m-algebra-expr": [R(t - 4, "diag", 1)], "e-tenses": [R(t - 2, "diag", 1)] }, [esc("m-equations", "m-algebra-expr", t - 6)]],
    ["Hawa", "JSS3B", { "m-equations": [R(t - 4, "diag", 2), R(t - 3, "practice", 3)], "e-tenses": [R(t - 2, "diag", 2)] }],
    ["Samuel", "JSS3B", { "m-equations": [R(t - 4, "diag", 1)], "m-algebra-expr": [R(t - 4, "diag", 2)], "e-tenses": [R(t - 2, "diag", 3)] }],
    ["Zainab", "JSS3B", { "m-equations": [R(t - 4, "diag", 3)], "m-algebra-expr": [R(t - 4, "diag", 2)], "e-tenses": [R(t - 2, "diag", 0)] }],
  ];
  return { me, list: a.map(([n, c, o, cs]) => mk(t, n, c, o, cs ? { cases: cs } : {})) };
}
