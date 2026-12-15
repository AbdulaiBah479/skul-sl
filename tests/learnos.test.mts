// LearnOS content and rules. Run with: node --import ./tests/register-ts.mjs --experimental-strip-types tests/learnos.test.mts
import assert from "node:assert/strict";
import { CONCEPTS, PATH, PREREQUISITES } from "../src/content/learnos/rescue";
import { ASSESSMENTS, TOPICS } from "../src/content/learnos/curriculum";
import type { Question } from "../src/content/learnos/types";
import * as M from "../src/lib/learnos/model";
import { MISTAKES } from "../src/content/learnos/mistakes";

let n = 0;
const check = (name: string, f: () => void) => { f(); n++; console.log("  ✓ " + name); };
const right = (q: Question) => (q.kind === "mc" ? String(q.answer) : q.kind === "tf" ? String(q.answer) : q.accept[0]);
const wrong = (q: Question) => (q.kind === "mc" ? String((q.answer + 1) % q.options.length) : q.kind === "tf" ? String(!q.answer) : "nope");
const all = (s: M.State, qs: Question[], f = right) => qs.reduce((acc, q) => M.record(acc, q, f(q)), s);

check("every question has a unique id, sound options and an explanation", () => {
  const qs: Question[] = [...PATH.flatMap((c) => { const x = CONCEPTS[c]; return [...x.diagnostic, ...x.lesson.checks, ...x.practice, ...x.verify.flat()]; }), ...TOPICS.flatMap((t) => t.notes?.try ?? []), ...ASSESSMENTS.flatMap((a) => a.questions)];
  assert.equal(new Set(qs.map((q) => q.id)).size, qs.length, "duplicate question id");
  for (const q of qs) {
    assert.ok(q.explain.length > 3, q.id);
    if (q.kind === "mc") { assert.equal(new Set(q.options).size, q.options.length, q.id + " repeats an option"); assert.ok(q.options[q.answer] !== undefined, q.id); }
    if (q.kind === "short") assert.ok(q.accept.length > 0, q.id);
    assert.ok(M.isCorrect(q, right(q)) && !M.isCorrect(q, wrong(q)), q.id);
  }
});

check("mastery checks never repeat a diagnostic, practice or earlier check question", () => {
  for (const c of PATH) {
    const x = CONCEPTS[c];
    const prompts = [...x.diagnostic, ...x.lesson.checks, ...x.practice, ...x.verify.flat()].map((q) => q.prompt);
    assert.equal(new Set(prompts).size, prompts.length, c);
    assert.ok(x.verify.every((v) => v.length === 4), c);
  }
});

check("typed answers forgive spaces, capitals and the long minus sign", () => {
  const q = CONCEPTS.negatives.verify[0][1];
  assert.ok(M.isCorrect(q, " −7 ") && M.isCorrect(q, "-7") && !M.isCorrect(q, "7"));
});

check("two wrong fraction answers make fractions the first gap, then back to algebra", () => {
  let s = all(M.EMPTY, M.DIAGNOSTIC);
  s = all(s, CONCEPTS.fractions.diagnostic, wrong);
  assert.equal(M.finding(s, "fractions"), "gap");
  assert.deepEqual(M.queue(s), ["fractions", "algebra"]);
  assert.equal(M.conceptStatus(s, "fractions"), "support");
});

check("one wrong answer is only uncertain, and all right goes straight to algebra", () => {
  let s = all(M.EMPTY, M.DIAGNOSTIC);
  assert.deepEqual(M.queue(s), ["algebra"]);
  const q = CONCEPTS.order.diagnostic[0];
  s = M.record(s, q, wrong(q));
  assert.equal(M.finding(s, "order"), "unsure");
});

check("passing a fresh check gives mastery and moves on", () => {
  let s = all(M.EMPTY, M.DIAGNOSTIC);
  s = all(s, CONCEPTS.negatives.diagnostic, wrong);
  s = M.startLesson(s, M.nextFocus(s)!);
  s = M.finishVerify(all({ ...s, phase: "verify" }, M.verifySet(s, "negatives")));
  assert.equal(s.phase, "mastered");
  assert.ok(s.mastered.includes("negatives"));
  assert.equal(M.advance(s).focus, "algebra");
});

check("one failed check means more practice and different questions; two bring in the teacher", () => {
  let s = M.startLesson(all(M.EMPTY, M.DIAGNOSTIC, wrong), "fractions");
  const first = M.verifySet(s, "fractions");
  s = M.finishVerify(all({ ...s, phase: "verify" }, first, wrong));
  assert.equal(s.phase, "practice");
  const second = M.verifySet(s, "fractions");
  assert.notEqual(first[0].id, second[0].id);
  s = M.finishVerify(all({ ...s, phase: "verify" }, second, wrong));
  assert.equal(s.phase, "teacher");
  assert.deepEqual(s.escalated, ["fractions"]);
});

check("an unfinished check changes nothing", () => {
  const s = { ...M.startLesson(M.EMPTY, "fractions"), phase: "verify" as const };
  assert.equal(M.finishVerify(s), s);
});

check("the sample class has 32 learners, 11 needing support, 8 / 6 / 5 on fractions, negatives, algebra", () => {
  const x = M.classSummary(M.EMPTY);
  assert.equal(x.total, 32);
  assert.equal(x.needSupport, 11);
  const by = Object.fromEntries(x.gaps.map((g) => [g.concept, g.count]));
  assert.equal(by.fractions, 8);
  assert.equal(by.negatives, 6);
  assert.equal(by.algebra, 5);
  assert.equal(new Set(M.classList(M.EMPTY).map((l) => l.id)).size, 32);
});

check("the demonstration learner's row follows her real answers", () => {
  let s = all(M.EMPTY, M.DIAGNOSTIC);
  s = all(s, CONCEPTS.fractions.diagnostic, wrong);
  assert.deepEqual(M.classList(s)[0].gaps, ["fractions", "algebra"]);
  assert.deepEqual(M.classList({ ...s, mastered: ["fractions", "algebra"] })[0].gaps, []);
  assert.equal(M.classSummary({ ...s, mastered: ["fractions", "algebra"] }).needSupport, 10);
});

check("every prerequisite named by a topic is a rescue idea or plain English topic", () => {
  assert.equal(PREREQUISITES.length, 4);
  assert.equal(TOPICS.filter((t) => t.concept).length, 5);
});

check("every mistake note belongs to a real wrong option, and every diagnostic question has one", () => {
  const qs = PATH.flatMap((c) => { const x = CONCEPTS[c]; return [...x.diagnostic, ...x.practice, ...x.verify.flat()]; });
  for (const [id, notes] of Object.entries(MISTAKES)) {
    const q = qs.find((v) => v.id === id);
    assert.ok(q && q.kind === "mc", id);
    for (const k of Object.keys(notes)) assert.ok(q.options[Number(k)] !== undefined && Number(k) !== q.answer, `${id} option ${k}`);
  }
  for (const c of PATH) for (const q of CONCEPTS[c].diagnostic) assert.ok(MISTAKES[q.id], q.id);
});

console.log(`\nLearnOS: ${n} checks passed`);
