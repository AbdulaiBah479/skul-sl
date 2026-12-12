import assert from "node:assert/strict";
import { OBJECTIVES, STAGES, TRACKS, allPrereqs, allTrackTopics, getObjective, stageIndex } from "../src/content/lis/index.ts";
import { resolveTopic } from "../src/content/books.ts";
import {
  MASTERY, addResult, detectStruggles, diagnosticItems, dueReviews, emptyProfile, findRoot, finishTeaching, finishVerify,
  freshItems, impactOf, masteryOf, openCaseFor, probesFor, recommend, recordReview, reviewItems, setRoot, startCase,
  statusMap, summarise, verifyTargets, type LisProfile, type Result,
} from "../src/lib/lis/engine.ts";
import { decodeProfile, encodeProfile, sanitizeProfile } from "../src/lib/lis/share.ts";
import { classReport } from "../src/lib/lis/classes.ts";
import { buildMock, studyPlan, weakSkills } from "../src/lib/lis/exam.ts";
import { badgesOf, levelOf, weekOf, xpOf } from "../src/lib/lis/game.ts";
import { VISUAL_SETS } from "../src/content/lis/visual.ts";
import { demoData } from "../src/lib/lis/demo.ts";
import { hashPin, randomSalt, toneOf, validateNick, validatePin } from "../src/lib/accountRules.ts";
import { checkFile } from "../src/lib/notes.ts";
import { assignmentReport, decodeAssignment, decodeSchool, encodeAssignment, encodeSchool, progressOn, sanitizeSchool } from "../src/lib/lis/school.ts";

let n = 0;
const ok = (name: string, fn: () => void) => {
  fn();
  n++;
  console.log("  ✓", name);
};
const R = (d: number, k: Result["k"], s: number, nn = 3): Result => ({ d, k, s, n: nn });
const seeded = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

ok("curriculum map: ids unique, prerequisites exist, no cycles, prerequisites are not from a later stage", () => {
  const ids = new Set<string>();
  for (const o of OBJECTIVES) {
    assert.ok(!ids.has(o.id), "duplicate " + o.id);
    ids.add(o.id);
  }
  for (const o of OBJECTIVES) {
    for (const p of o.prereqs) {
      const po = getObjective(p);
      assert.ok(po, `${o.id} needs unknown ${p}`);
      assert.equal(po!.subject, o.subject, `${o.id} crosses subjects to ${p}`);
      assert.ok(stageIndex(po!.stage) <= stageIndex(o.stage), `${o.id} (${o.stage}) needs later-stage ${p}`);
    }
    assert.ok(!allPrereqs(o.id).includes(o.id), "cycle through " + o.id);
  }
  assert.ok(STAGES.every((s) => OBJECTIVES.some((o) => o.stage === s.id)), "every stage has objectives");
});

ok("every objective has teaching, a worked example and exactly six well-formed items", () => {
  for (const o of OBJECTIVES) {
    assert.ok(o.teach.length >= 3 && o.worked.steps.length >= 2 && o.can.length > 10, o.id);
    assert.equal(o.items.length, 6, o.id + " must have 6 items");
    const seen = new Set<string>();
    for (const q of o.items) {
      assert.ok(q.options.length >= 3 && q.options.length <= 5, o.id + ": " + q.q);
      assert.ok(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, o.id + " answer index: " + q.q);
      assert.equal(new Set(q.options.map((x) => x.trim())).size, q.options.length, o.id + " duplicate options: " + q.q);
      assert.ok(q.why.length > 3, o.id + " missing why");
      assert.ok(!seen.has(q.q), o.id + " repeated question: " + q.q);
      seen.add(q.q);
    }
  }
});

ok("answer positions are spread (no objective is biased to one slot)", () => {
  const counts = [0, 0, 0, 0, 0];
  for (const o of OBJECTIVES) for (const q of o.items) counts[q.answer]++;
  console.log("    answer slots:", counts.slice(0, 4).join(", "));
  assert.ok(counts[0] > 10 && counts[1] > 10 && counts[2] > 10 && counts[3] > 10);
});

ok("linked Skul SL lessons exist", () => {
  for (const o of OBJECTIVES) {
    if (!o.lesson) continue;
    const [l, sub, t] = o.lesson;
    assert.ok(resolveTopic(l, sub, t), `${o.id} links to missing ${o.lesson.join("/")}`);
  }
});

ok("diagnostic and fresh pools never share a question; shuffling keeps the right answer right", () => {
  const rng = seeded(3);
  for (const o of OBJECTIVES) {
    const d = diagnosticItems(o.id, rng).map((i) => i.q);
    const f = freshItems(o.id, rng).map((i) => i.q);
    assert.equal(d.length, 3);
    assert.equal(f.length, 3);
    assert.ok(d.every((x) => !f.includes(x)), o.id + " pools overlap");
    for (const it of [...diagnosticItems(o.id, rng), ...freshItems(o.id, rng), ...reviewItems(o.id, rng)]) {
      const orig = o.items.find((q) => q.q === it.q)!;
      assert.equal(it.options[it.answer], orig.options[orig.answer], o.id + " shuffle broke the answer");
    }
  }
});

ok("mastery rules", () => {
  assert.equal(masteryOf(undefined), "unknown");
  assert.equal(masteryOf([R(1, "diag", 3)]), "mastered");
  assert.equal(masteryOf([R(1, "diag", 2)]), "mastered"); // 2/3 is the line
  assert.equal(masteryOf([R(1, "diag", 1)]), "struggling"); // clear gap on the only attempt
  assert.equal(masteryOf([R(1, "diag", 0)]), "struggling");
  assert.equal(MASTERY, 2 / 3);
  assert.equal(masteryOf([R(1, "diag", 2), R(2, "practice", 1)]), "developing"); // one slip after a pass
  assert.equal(masteryOf([R(1, "diag", 1), R(2, "practice", 1)]), "struggling"); // repeated difficulty
  assert.equal(masteryOf([R(1, "diag", 0), R(2, "practice", 1), R(3, "practice", 3)]), "developing"); // guided practice alone is not mastery after a struggle
  assert.equal(masteryOf([R(1, "diag", 0), R(2, "practice", 1), R(3, "verify", 3)]), "mastered"); // independent check is
});

function profileWith(obj: Record<string, Result[]>): LisProfile {
  return { ...emptyProfile(100), stage: "jss", obj };
}

ok("diagnosis probes unmastered prerequisites and finds the deepest failed one", () => {
  const p = profileWith({ "m-equations": [R(100, "diag", 0), R(101, "practice", 1)], "m-algebra-expr": [R(100, "diag", 1)] });
  const st = statusMap(p);
  const probes = probesFor("m-equations", st);
  assert.ok(probes.includes("m-algebra-expr") && probes.includes("m-negatives") && probes.length <= 5);
  assert.ok(!probes.includes("m-equations"));
  // algebra failed AND negatives failed: the deepest is negatives (algebra needs negatives)
  assert.equal(findRoot("m-equations", { "m-algebra-expr": false, "m-negatives": false, "m-times": true }), "m-negatives");
  // only algebra failed
  assert.equal(findRoot("m-equations", { "m-algebra-expr": false, "m-negatives": true }), "m-algebra-expr");
  // everything below passed: the gap is in the objective itself
  assert.equal(findRoot("m-equations", { "m-algebra-expr": true, "m-negatives": true }), "m-equations");
  // mastered prerequisites are skipped
  const p2 = profileWith({ "m-algebra-expr": [R(100, "diag", 3)] });
  assert.ok(!probesFor("m-equations", statusMap(p2)).includes("m-algebra-expr"));
});

ok("rescue protocol: detect → diagnose → teach → verify → resolve, with spaced reviews", () => {
  let p = profileWith({ "m-fractions": [R(100, "diag", 0), R(101, "practice", 1)] });
  assert.deepEqual(detectStruggles(p), ["m-fractions"]);
  p = startCase(p, "m-fractions", 101);
  assert.deepEqual(detectStruggles(p), [], "an open case is not detected twice");
  assert.equal(openCaseFor(p, "m-fractions")!.phase, "diagnose");
  p = setRoot(p, "m-fractions", "m-divide", 101);
  assert.equal(openCaseFor(p, "m-fractions")!.phase, "teach");
  assert.deepEqual(verifyTargets(openCaseFor(p, "m-fractions")!), ["m-divide", "m-fractions"]);
  p = finishTeaching(p, "m-fractions", 101);
  const c = openCaseFor(p, "m-fractions")!;
  assert.equal(c.phase, "verify");
  assert.equal(c.reviews.length, 6); // 2 targets x +1,+3,+7
  assert.deepEqual(dueReviews(p, 101), []);
  assert.equal(dueReviews(p, 102).length, 2);
  p = finishVerify(p, "m-fractions", true, 101);
  assert.equal(p.cases[0].phase, "resolved");
  // a failed spaced review reopens the case
  p = recordReview(p, "m-divide", false, 102);
  assert.equal(p.cases[0].phase, "teach");
  assert.ok(p.cases[0].note);
});

ok("rescue protocol escalates to the teacher after two failed verifications", () => {
  let p = profileWith({ "e-tenses": [R(100, "diag", 0), R(101, "practice", 0)] });
  p = startCase(p, "e-tenses", 101);
  p = setRoot(p, "e-tenses", "e-tenses", 101);
  p = finishTeaching(p, "e-tenses", 101);
  p = finishVerify(p, "e-tenses", false, 102);
  assert.equal(p.cases[0].phase, "teach");
  assert.equal(p.cases[0].cycles, 1);
  p = finishTeaching(p, "e-tenses", 102);
  p = finishVerify(p, "e-tenses", false, 103);
  assert.equal(p.cases[0].phase, "escalated");
  assert.match(p.cases[0].note!, /teacher/i);
  assert.equal(summarise(p).escalated, 1);
  assert.equal(recommend(p, 103)[0].kind, "teacher");
  assert.deepEqual(dueReviews(p, 200), [], "escalated cases do not nag with reviews");
});

ok("recommendations are explained and start with a baseline for a new learner", () => {
  const fresh = emptyProfile(100);
  const r = recommend(fresh, 100);
  assert.equal(r[0].kind, "baseline");
  assert.ok(r.every((x) => x.why.length > 10 && x.href.startsWith("/lis")));
  const p = profileWith({ "m-count": [R(100, "diag", 3)], "m-addsub-small": [R(100, "diag", 3)] });
  const next = recommend(p, 100).find((x) => x.kind === "next");
  assert.ok(next && getObjective(next.obj!)!.prereqs.every((q) => statusMap(p)[q] === "mastered"), "next skill builds on mastered ones");
});

ok("impact indicators are measured from baseline and follow-up, and say nothing without data", () => {
  assert.equal(impactOf(emptyProfile(100)).gain, null);
  let p = emptyProfile(100);
  p = addResult(p, "m-times", R(100, "diag", 1));
  p = addResult(p, "m-times", R(110, "verify", 3));
  p = addResult(p, "m-times", R(117, "review", 2));
  p = addResult(p, "m-place", R(100, "diag", 2));
  p = addResult(p, "m-place", R(110, "diag", 3));
  const i = impactOf(p);
  assert.equal(i.baselineN, 2);
  assert.ok(Math.abs(i.gain! - 100 / 3) < 1e-9, 'gain ' + i.gain); // both skills improved by a third
  assert.ok(i.retention !== null && Math.abs(i.retention - 2 / 3) < 1e-9);
  assert.equal(i.reviewN, 1);
  assert.equal(i.activeDays, 3);
});

ok("share codes round-trip, detect typos and reject junk", () => {
  let p = profileWith({ "m-times": [R(100, "diag", 1), { d: 101, k: "verify", s: 3, n: 3, o: 1 }] });
  p = { ...p, nick: "Star Fish", cls: "JSS3A", habits: { "100": ["recall", "plan"] } };
  p = startCase(p, "m-times", 100);
  const code = encodeProfile(p);
  assert.match(code, /^LIS1\./);
  const back = decodeProfile(code);
  assert.ok(back.ok);
  if (back.ok) {
    assert.equal(back.profile.nick, "Star Fish");
    assert.deepEqual(back.profile.obj["m-times"], p.obj["m-times"]);
    assert.equal(back.profile.cases[0].obj, "m-times");
    assert.deepEqual(back.profile.habits, p.habits);
  }
  const bad = code.slice(0, -3) + (code.endsWith("AAA") ? "BBB" : "AAA");
  assert.equal(decodeProfile(bad).ok, false);
  assert.equal(decodeProfile("hello").ok, false);
  assert.equal(decodeProfile("LIS1.").ok, false);
  assert.equal(decodeProfile(" " + code + " \n").ok, true, "surrounding whitespace is tolerated");
});

ok("sanitising drops unknown objectives, absurd numbers and long text", () => {
  const dirty = sanitizeProfile({ v: 1, nick: "x".repeat(200), cls: "y".repeat(200), stage: "nope", created: 5, obj: { "m-times": [{ d: 5, k: "diag", s: 9, n: 3 }, { d: 5, k: "diag", s: 2, n: 3 }], "hack": [{ d: 1, k: "diag", s: 1, n: 1 }] }, cases: [{ obj: "zzz" }], habits: { "5": ["recall", "bogus"] }, days: [5, "x"] });
  assert.ok(dirty);
  assert.ok(dirty!.nick.length <= 24 && dirty!.cls.length <= 16);
  assert.equal(dirty!.stage, "jss");
  assert.equal(dirty!.obj["m-times"].length, 1);
  assert.ok(!("hack" in dirty!.obj));
  assert.equal(dirty!.cases.length, 0);
  assert.deepEqual(dirty!.habits["5"], ["recall"]);
  assert.equal(sanitizeProfile(null), null);
});

ok("class report: reteach flags, escalations first, and learners listed by need", () => {
  const mk = (nick: string, obj: Record<string, Result[]>, extra: Partial<LisProfile> = {}): LisProfile => ({ ...emptyProfile(100), nick, cls: "A", stage: "jss", obj, ...extra });
  const weak = (id: string) => ({ [id]: [R(100, "diag", 0)] });
  let esc = mk("Ada", weak("m-fractions"));
  esc = startCase(esc, "m-fractions", 100);
  esc = { ...esc, cases: [{ ...esc.cases[0], phase: "escalated", cycles: 2, note: "x" }] };
  const rep = classReport([esc, mk("Bo", weak("m-fractions")), mk("Cy", weak("m-fractions")), mk("Di", { "m-fractions": [R(100, "diag", 3)] })]);
  assert.equal(rep.learners, 4);
  const f = rep.objectives.find((o) => o.id === "m-fractions")!;
  assert.equal(f.tested, 4);
  assert.equal(f.notSecure, 3);
  assert.equal(f.reteach, true);
  assert.equal(rep.rows[0].nick, "Ada", "the escalated learner is listed first");
  assert.equal(rep.rows[0].escalated.length, 1);
  assert.equal(classReport([]).learners, 0);
});

ok("study tracks: ids unique and URL-safe, every topic has a lesson and 5 well-formed questions", () => {
  const seen = new Set<string>();
  for (const { key, topic } of allTrackTopics()) {
    assert.match(key, /^lis-[a-z]+\/[a-z0-9-]+\/[a-z0-9-]+$/, key);
    assert.ok(!seen.has(key), "duplicate " + key);
    seen.add(key);
    assert.ok(topic.lesson.length >= 5, key + " lesson too short");
    assert.ok(topic.questions.length >= 5, key + " needs 5 questions");
    for (const q of topic.questions) {
      assert.ok(q.options.length >= 2 && Number.isInteger(q.answer) && q.answer >= 0 && q.answer < q.options.length, key + ": " + q.q);
      assert.equal(new Set(q.options).size, q.options.length, key + " duplicate options: " + q.q);
      assert.ok(q.why.length > 3, key + " missing why");
    }
  }
  assert.deepEqual(TRACKS.map((t) => t.id), ["early", "skills", "habits", "futures"]);
});

ok("timed paper: right size, no repeated question, only skills up to the chosen stage, answers stay correct", () => {
  for (const subject of ["maths", "english"] as const) {
    const m = buildMock(subject, "jss", 15);
    assert.equal(m.length, 15);
    assert.equal(new Set(m.map((x) => x.q)).size, 15);
    for (const it of m) {
      const o = getObjective(it.obj)!;
      assert.equal(o.subject, subject);
      assert.ok(stageIndex(o.stage) <= stageIndex("jss"));
      const orig = o.items.find((x) => x.q === it.q)!;
      assert.equal(it.options[it.answer], orig.options[orig.answer]);
    }
  }
  assert.deepEqual(weakSkills({ a: [1, 3], b: [3, 3], c: [0, 2] }), ["c", "a"]);
});

ok("study plan: struggling skills first, each item explained, capped to the weekly number", () => {
  let p: LisProfile = emptyProfile(0);
  p = addResult(p, "m-fractions", { d: 1, k: "diag", s: 0, n: 3 });
  p = addResult(p, "m-fractions", { d: 2, k: "practice", s: 0, n: 3 });
  const plan = studyPlan(p, "maths", "jss", 3);
  assert.equal(plan.length, 3);
  assert.equal(plan[0].obj, "m-fractions");
  assert.ok(plan.every((x) => x.why.length > 5));
});

ok("game layer: XP rewards trying, levels rise, a missed day never resets anything, badges come from real results", () => {
  let p: LisProfile = emptyProfile(0);
  assert.equal(xpOf(p), 0);
  assert.equal(levelOf(0).level, 1);
  p = addResult(p, "m-count", { d: 10, k: "diag", s: 0, n: 3 });
  assert.equal(xpOf(p), 5, "an attempt with no right answers still earns the trying bonus");
  p = addResult(p, "m-count", { d: 11, k: "practice", s: 3, n: 3 });
  assert.equal(xpOf(p), 5 + 35);
  assert.ok(levelOf(60).level === 2 && levelOf(59).level === 1);
  const lv = levelOf(100);
  assert.ok(lv.into >= 0 && lv.into < lv.need);
  const week = weekOf(p, 12);
  assert.equal(week.length, 7);
  assert.deepEqual(week.filter((d) => d.active).map((d) => d.day), [10, 11]);
  const b = Object.fromEntries(badgesOf(p, 12).map((x) => [x.id, x.earned]));
  assert.equal(b.first, true);
  assert.equal(b.bounce, true, "failed then passed counts as bouncing back");
  assert.equal(b.rescue, false);
  assert.equal(b.brave, false);
});

ok("school and assignment codes round-trip, reject junk, and sanitise colours and text", () => {
  const sc = { name: "Bo Government Secondary School", emoji: "🦁", colour: "#1c6fd1" };
  const d = decodeSchool(encodeSchool(sc));
  assert.ok(d.ok && d.school.name === sc.name && d.school.colour === "#1c6fd1");
  const bad = sanitizeSchool({ name: "<b>X</b>", emoji: "💣", colour: "url(javascript:alert(1))" })!;
  assert.equal(bad.colour, "#14803c");
  assert.equal(bad.emoji, "🏫");
  assert.ok(!bad.name.includes("<"));
  assert.equal(sanitizeSchool({ name: "   " }), null);
  const a = { id: "a1", title: "Fractions week", objs: ["m-fractions", "m-decimals", "not-a-skill"], due: 20000 };
  const da = decodeAssignment(encodeAssignment(a));
  assert.ok(da.ok && da.assignment.objs.length === 2);
  const code = encodeAssignment(a);
  assert.ok(!decodeAssignment(code.slice(0, -2) + "zz").ok, "a damaged code is rejected");
  assert.ok(!decodeAssignment(encodeSchool(sc)).ok, "a school code is not an assignment");
});

ok("assignment progress and class report count secure skills, started learners and overdue work", () => {
  const a = { id: "a1", title: "T", objs: ["m-count", "m-addsub-small"], due: 100 };
  let p1: LisProfile = emptyProfile(0);
  p1 = addResult(p1, "m-count", { d: 90, k: "practice", s: 3, n: 3 });
  p1 = addResult(p1, "m-count", { d: 91, k: "verify", s: 3, n: 3 });
  const p2: LisProfile = emptyProfile(0);
  const pr = progressOn(p1, a, 105);
  assert.equal(pr.done, 1);
  assert.equal(pr.total, 2);
  assert.equal(pr.overdue, true);
  assert.equal(progressOn(p1, a, 95).overdue, false);
  const rep = assignmentReport([p1, p2], a, 105);
  assert.equal(rep.learners, 2);
  assert.equal(rep.complete, 0);
  assert.equal(rep.started, 1);
  assert.equal(rep.overdue, 2);
});

ok("picture and matching sets are well formed", () => {
  for (const s of VISUAL_SETS) {
    assert.ok(getObjective(s.obj), `${s.id} points at a real skill`);
    assert.equal(s.items.length, 3, `${s.id} has three questions`);
    for (const it of s.items) {
      assert.ok(it.q && it.why, "has a question and an explanation");
      if (it.match) {
        assert.ok(it.match.pairs.length >= 3, "a matching question has at least three pairs");
        assert.equal(new Set(it.match.pairs.map((p) => p[1])).size, it.match.pairs.length, "partners are all different");
      } else if (it.order) {
        assert.ok(it.order.items.length >= 3 && it.order.items.length <= 5, "an ordering question has 3 to 5 items");
        assert.equal(new Set(it.order.items).size, it.order.items.length, "ordering items are all different");
      } else {
        assert.ok(it.visual, "an option question has a picture");
        assert.equal(new Set(it.options).size, it.options.length, "options are all different");
        assert.ok(it.answer >= 0 && it.answer < it.options.length);
      }
    }
  }
});

ok("demo data makes a learner with a rescue case and two classes", () => {
  const d = demoData(1000);
  assert.equal(d.me.nick, "Fatmata");
  assert.equal(d.me.cases.length, 1);
  assert.equal(new Set(d.list.map((p) => p.cls)).size, 2);
  for (const p of [d.me, ...d.list]) assert.ok(sanitizeProfile(JSON.parse(JSON.stringify(p))), `${p.nick} passes the profile checks`);
});

ok("account rules: nicknames, PINs and file checks", () => {
  assert.equal(validateNick("Fatmata", []), null);
  assert.ok(validateNick("a", []), "too short");
  assert.ok(validateNick("x".repeat(25), []), "too long");
  assert.ok(validateNick("me@example.com", []), "an email address is refused");
  assert.ok(validateNick("Call 076123456", []), "a phone number is refused");
  assert.ok(validateNick("<script>", []), "odd characters are refused");
  assert.ok(validateNick("fatmata", ["Fatmata"]), "a nickname already on the device is refused, ignoring case");
  assert.equal(validatePin(""), null);
  assert.equal(validatePin("1234"), null);
  assert.ok(validatePin("123"));
  assert.ok(validatePin("12a4"));
  assert.equal(toneOf("Fatmata"), toneOf("Fatmata"));
  assert.equal(checkFile({ name: "notes.pdf", size: 1000, type: "application/pdf" }), null);
  assert.ok(checkFile({ name: "run.exe", size: 1000, type: "application/octet-stream" }), "an .exe is refused");
  assert.ok(checkFile({ name: "photo.png", size: 1000, type: "application/pdf" }), "a type that does not match the extension is refused");
  assert.ok(checkFile({ name: "big.pdf", size: 4 * 1048576, type: "application/pdf" }), "a file over 3 MB is refused");
  assert.ok(checkFile({ name: "empty.txt", size: 0, type: "text/plain" }), "an empty file is refused");
});

console.log(`${n} LIS checks passed`);
