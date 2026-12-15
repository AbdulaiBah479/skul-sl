// LearnOS browser flows. npm run build && npx next start -p 3200, then:
//   node --import ./tests/register-ts.mjs --experimental-strip-types tests/learnos-e2e.mjs
import { createRequire } from "node:module";
import { CONCEPTS } from "../src/content/learnos/rescue.ts";
import { ASSESSMENTS } from "../src/content/learnos/curriculum.ts";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright-core");

const BASE = process.env.BASE || "http://localhost:3200";
const SHOTS = process.env.SHOTS;
let passed = 0, failed = 0;
const ok = (cond, name) => { cond ? passed++ : failed++; console.log(`  ${cond ? "✓" : "✗"} ${name}`); };

const browser = await chromium.launch({ channel: "msedge", headless: true });
const ctx = await browser.newContext({ viewport: { width: 1360, height: 900 }, acceptDownloads: true });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

const go = async (p) => { await page.goto(BASE + p, { waitUntil: "networkidle" }); };
const has = async (text) => { try { await page.getByText(text, { exact: false }).first().waitFor({ timeout: 4000 }); return true; } catch { return false; } };
const click = (name) => page.getByRole("button", { name }).first().click();
const shot = async (name) => { if (SHOTS) { await page.waitForTimeout(900); await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true }); } };

/** Answer a whole question set, right or wrong. `silent` sets move on by themselves. */
async function run(questions, { wrong = false, silent = false } = {}) {
  for (const [i, q] of questions.entries()) {
    await page.getByRole("heading", { name: q.prompt, exact: true }).waitFor();
    const form = page.locator("form", { has: page.getByRole("heading", { name: q.prompt, exact: true }) });
    if (q.kind === "short") await form.getByRole("textbox").fill(wrong ? "999" : q.accept[0]);
    else {
      const n = q.kind === "tf" ? (q.answer ? 0 : 1) : q.answer;
      const count = q.kind === "tf" ? 2 : q.options.length;
      await form.locator(".opt").nth(wrong ? (n + 1) % count : n).click();
    }
    await form.locator('button[type="submit"]').click();
    if (!silent) await form.locator('button[type="submit"]').click();
    if (silent && i === questions.length - 1) await page.waitForTimeout(150);
  }
}

await go("/learnos");
ok(await has("Your Learning Rescue"), "dashboard shows the Learning Rescue card");
ok(await has("Your Learning Journey"), "dashboard shows the learning journey");
ok((await page.getByRole("navigation", { name: "Main", exact: true }).count()) === 0, "Skul SL header menu is replaced by LearnOS navigation");
ok((await page.getByRole("link", { name: "Skul SL home" }).count()) > 0, "LearnOS has a way back to Skul SL");
await shot("01-dashboard");

await page.getByRole("link", { name: "Start Learning Rescue" }).click();
ok(await has("We noticed that you are having difficulty with algebra."), "step 1 detects the difficulty");
await shot("02-detect");
await click("Start Learning Rescue");

const diag = ["fractions", "negatives", "order", "equations"].flatMap((c) => CONCEPTS[c].diagnostic);
await page.getByRole("heading", { name: diag[0].prompt }).waitFor();
await shot("03-diagnose");
for (const q of diag) await run([q], { wrong: q.id.startsWith("f-") });
ok(await has("may be affected by your understanding of fractions"), "step 3 names fractions as a possible cause");
ok(await has("Observed:"), "the report separates what was observed from a possible cause");
ok(await has("Rewinding to where it may have started: Class 4 to 6"), "the time machine rewinds to fractions");
ok(await has("You multiplied the two fractions instead of adding them"), "the mistake detective names the slip");
await shot("04-gap-report");
await click("Start the lesson");

ok(await has("Adding fractions"), "step 4 opens the fractions lesson");
await click("Show the next step");
await click("Show the next step");
await shot("05-lesson");
const [dl] = await Promise.all([page.waitForEvent("download"), click("Download these notes")]);
ok(dl.suggestedFilename() === "learnos-fractions-notes.txt", "lesson notes download");
await run(CONCEPTS.fractions.lesson.checks);

await page.getByRole("heading", { name: CONCEPTS.fractions.practice[0].prompt }).waitFor();
await click("Show a hint");
ok(await has("Hint:"), "practice gives a hint");
await shot("06-practice");
await run(CONCEPTS.fractions.practice);

// fail once
await click("Begin the mastery check");
await run(CONCEPTS.fractions.verify[0], { wrong: true, silent: true });
ok(await has("A little more practice"), "a failed check leads to more practice");
await run(CONCEPTS.fractions.practice);
await click("Begin the mastery check");
ok(await has(CONCEPTS.fractions.verify[1][0].prompt), "the second check uses different questions");
await run(CONCEPTS.fractions.verify[1], { wrong: true, silent: true });
ok(await has("Some ideas are easier with a teacher beside you."), "step 7 asks the teacher to help");
await shot("07-teacher-support");

await page.getByRole("link", { name: "See it as the teacher" }).click();
ok(await has("Aminata needs your help with fractions"), "the teacher dashboard shows the live alert");
ok(await has("Learning Gaps Across Your Classroom"), "the teacher sees class gaps");
await shot("08-teacher");
await page.getByRole("button", { name: /Negative numbers/ }).first().click();
ok(await has("6 shown with a gap in negative numbers"), "choosing a gap lists its 6 learners");
await page.getByRole("link", { name: "Open the support summary" }).click();
ok(await has("Activities completed"), "the learner profile shows her activity");
await shot("09-learner-profile");

// retry and master
await go("/learnos/rescue");
await click("Try the lesson again");
await run(CONCEPTS.fractions.lesson.checks);
await run(CONCEPTS.fractions.practice);
await click("Begin the mastery check");
await run(CONCEPTS.fractions.verify[0], { silent: true });
ok(await has("You can now do fractions on your own"), "passing a fresh check shows mastery");
await shot("10-mastered");
await click("Return to algebra");
ok(await has("Two-step equations"), "the rescue returns to algebra");
await run(CONCEPTS.algebra.lesson.checks);
await run(CONCEPTS.algebra.practice);
await click("Begin the mastery check");
await run(CONCEPTS.algebra.verify[0], { silent: true });
await click("Finish my rescue");
ok(await has("Learning Rescue complete"), "the rescue completes");

await page.reload({ waitUntil: "networkidle" });
ok(await has("Learning Rescue complete"), "progress survives a reload");
await go("/learnos/teacher");
ok((await page.getByRole("alert").filter({ hasText: "Aminata" }).count()) === 0, "the alert clears once she succeeds");

await go("/learnos/curriculum");
ok(await has("not officially approved"), "the curriculum states it is not officially approved");
ok(await has("How ideas build across school years"), "the pathway is shown");
await shot("11-curriculum");
await page.getByRole("button", { name: "Primary", exact: true }).click();
ok(await has("Class 1 is planned"), "other classes are honestly marked planned");

await go("/learnos/assess/maths-check");
await run(ASSESSMENTS[0].questions);
ok(await has("Your score: 5 of 5"), "multiple choice, true/false and short answers are scored");
await go("/learnos/topic/comprehension");
ok(await has("Knowledge check"), "an English topic opens with its check");

await go("/learnos/intelligence");
await click("Fractions");
ok(await has("Passed a mastery check"), "insight explains why a status is shown");
await shot("12-intelligence");
for (const [p, text] of [["/learnos/parent", "How you can help at home"], ["/learnos/admin", "School overview"]]) {
  await go(p);
  ok(await has(text), `${p} renders`);
}
await shot("13-admin");

await go("/learnos");
await click("Reset the demonstration");
ok(await has("difficulty with algebra"), "reset returns to the start");

// accounts, made from inside LearnOS
await go("/learnos/account");
const field = (label) => page.getByLabel(label);
await field("Nickname (not your full name)").fill("Sia");
await field("4-digit PIN (optional)").fill("1234");
await click("Create my account");
ok(await has("Welcome, Sia"), "a new learner is welcomed by name, not as a returning one");
ok(!(await has("Aminata")), "a new learner does not see the sample learner's name");
await go("/learnos/account");
await click("Log out");
await page.getByRole("button", { name: "Teacher", exact: true }).click();
await field("Nickname (not your full name)").fill("Mr Cole");
await click("Create my account");
ok(await has("Teacher dashboard"), "a new teacher lands on the teacher view");
await go("/learnos/account");
await click("Log out");
await page.getByRole("group", { name: "Create an account or log in" }).getByRole("button", { name: "Log in" }).click();
await field("PIN for Sia").fill("0000");
await click("Log in as Sia");
ok(await has("That PIN is not right"), "a wrong PIN is refused");
await field("PIN for Sia").fill("1234");
await click("Log in as Sia");
ok(await has("Welcome, Sia"), "the right PIN logs in");

// school library: a teacher uploads, a learner can read
await go("/learnos/account");
await click("Log out");
await page.getByRole("group", { name: "Create an account or log in" }).getByRole("button", { name: "Log in" }).click();
await click("Log in as Mr Cole");
await page.getByRole("heading", { name: "Teacher dashboard" }).waitFor();
await go("/learnos/school");
await page.getByLabel("Title").fill("Fractions revision");
await page.getByLabel(/^File/).setInputFiles({ name: "fractions.txt", mimeType: "text/plain", buffer: Buffer.from("Halves and quarters") });
await click("Add to library");
ok(await has("Fractions revision"), "a teacher's upload appears in the library");
await page.reload({ waitUntil: "networkidle" });
const [got] = await Promise.all([page.waitForEvent("download"), click("Download")]);
ok(got.suggestedFilename() === "fractions.txt", "the uploaded file is kept and downloads");

await page.setViewportSize({ width: 390, height: 844 });
for (const p of ["/learnos", "/learnos/account", "/learnos/school", "/learnos/rescue", "/learnos/curriculum", "/learnos/teacher", "/learnos/intelligence", "/learnos/teacher/aminata-kamara", "/learnos/assess"]) {
  await go(p);
  const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  ok(wide <= 0, `no sideways scrolling on a phone: ${p}${wide > 0 ? ` (+${wide}px)` : ""}`);
}
await go("/learnos");
await shot("14-phone-dashboard");
await go("/learnos/teacher");
await shot("15-phone-teacher");

await browser.close();
if (errors.length) console.log(errors.slice(0, 5).join("\n"));
console.log(`\n${passed} passed, ${failed} failed, ${errors.length} JS errors`);
process.exit(failed || errors.length ? 1 : 0);
