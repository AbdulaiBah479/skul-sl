// Browser checks for the Learning Intelligence System against a running production server (default http://localhost:3200).
//   npm run build && npx next start -p 3200
//   node --import ./tests/register-ts.mjs --experimental-strip-types --no-warnings tests/lis-e2e.mjs
// playwright-core is installed with `npm i --no-save playwright-core` (it drives the installed Microsoft Edge).
import { createRequire } from "node:module";
import { OBJECTIVES, getObjective } from "../src/content/lis/index.ts";
import { findRoot, probesFor, sanitizeAny } from "./lis-helpers.mts";

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require("playwright-core"));
} catch {
  ({ chromium } = require("playwright"));
}
const BASE = process.env.BASE || "http://localhost:3200";
let pass = 0;
const errors = [];
const ok = (cond, name) => {
  if (!cond) throw new Error("FAILED: " + name);
  pass++;
  console.log("  ✓", name);
};

const ALL = new Map();
for (const o of OBJECTIVES) for (const it of o.items) ALL.set(it.q, it);

const browser = await chromium.launch({ channel: "msedge", headless: true });
const mk = async () => {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(`pageerror at ${page.url()}: ${e.message.slice(0, 120)}`));
  page.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && errors.push("console: " + m.text().slice(0, 160)));
  return { ctx, page };
};
const go = (page, p) => page.goto(BASE + p, { waitUntil: "networkidle" });

/** Answer every question in the ItemRunner that is on screen, either all right or all wrong. */
async function answerAll(page, right) {
  for (let guard = 0; guard < 40; guard++) {
    const group = page.locator('[aria-label="Answer choices"]');
    if (!(await group.count())) return;
    const q = (await page.locator("h3").filter({ hasText: /.+/ }).last().innerText()).trim();
    const item = ALL.get(q);
    if (!item) throw new Error("unknown question on screen: " + q);
    const target = right ? item.options[item.answer] : item.options.find((_, i) => i !== item.answer);
    const idx = await page.evaluate((t) => {
      const bs = [...document.querySelectorAll('[aria-label="Answer choices"] button')];
      return bs.findIndex((b) => b.textContent.replace(/^[A-E]\.\s*/, "").replace(/\s*[✓✗]\s*$/, "").trim() === t);
    }, target);
    if (idx < 0) throw new Error("option not found: " + target);
    await group.locator("button").nth(idx).click();
    await page.getByRole("status").filter({ hasText: /Correct|Not quite/ }).waitFor();
    await page.getByRole("button", { name: /Next question|Finish/ }).click();
    await page.waitForTimeout(60);
  }
}
const profile = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("skul-sl-lis-v1") || "null"));

// ---------------- scenario 1: a struggling learner goes through the whole protocol and is escalated ----------------
{
  const { ctx, page } = await mk();
  await go(page, "/lis");
  ok((await page.locator("h1").first().innerText()).includes("Learning Intelligence"), "hub renders");
  ok(await page.getByText("Take the baseline check").count() > 0, "new learner is told to take the baseline check");

  await go(page, "/lis/diagnostic");
  await page.getByLabel("Which class are you in?").selectOption("jss");
  await page.getByRole("button", { name: "Start the check-up" }).click();
  await page.getByText(/Skill 1 of/).waitFor();
  await answerAll(page, false); // gets everything wrong
  // after the first skill the runner moves on; keep answering until the summary
  for (let i = 0; i < 30 && !(await page.getByText("Check-up finished").count()); i++) await answerAll(page, false);
  await page.getByText("Check-up finished").waitFor();
  let p = await profile(page);
  const tested = Object.keys(p.obj);
  ok(tested.includes("m-equations") && tested.includes("m-negatives"), "failed skills pulled their prerequisites into the check-up: " + tested.length + " skills");
  ok(tested.length > 6 && tested.length <= 12, "check-up queue is capped (" + tested.length + ")");
  ok(Object.values(p.obj).every((l) => l[0].k === "diag" && l[0].n === 3 && l[0].s === 0), "baseline results are recorded as diag 0/3");

  // start the rescue plan for equations and answer every probe wrong
  await go(page, "/lis/rescue/m-equations");
  await page.getByRole("button", { name: "Start the rescue plan" }).click();
  await page.getByText(/Quick look underneath/).waitFor();
  const expectedProbes = probesFor("m-equations", p);
  ok(expectedProbes.length >= 1, "diagnosis has prerequisites to probe: " + expectedProbes.join(","));
  await answerAll(page, false);
  for (let i = 0; i < 10 && !(await page.getByText("We found where it starts").count()) && !(await page.getByText("Learn it now").count()); i++) await answerAll(page, false);
  await page.getByText("We found where it starts").waitFor();
  const probed = Object.fromEntries(expectedProbes.map((id) => [id, false]));
  const root = findRoot("m-equations", probed);
  ok((await page.locator("main").innerText()).includes(getObjective(root).title) || root === "m-equations", "root cause shown matches the engine: " + root);
  await page.getByRole("button", { name: "Learn it now" }).click();

  // teach: read, practise (all right), say it back, ready
  await page.getByText(/^Learn: /).waitFor();
  ok((await page.locator("main").innerText()).includes("Worked example"), "teaching shows a worked example");
  await page.getByRole("button", { name: "Now try some with help" }).click();
  await answerAll(page, true);
  await page.getByText("Say it back").waitFor();
  await page.getByRole("button", { name: "I am ready for the check" }).click();

  // verify: wrong (twice → escalated)
  for (let cycle = 1; cycle <= 2; cycle++) {
    await page.getByText(/The check: new questions/).waitFor();
    await answerAll(page, false);
    for (let i = 0; i < 4 && !(await page.getByText("Not quite there yet").count()); i++) await answerAll(page, false);
    await page.getByText("Not quite there yet").waitFor();
    ok(true, `verification failed (try ${cycle}) and the learner is told kindly`);
    await page.getByRole("button", { name: "Continue" }).click();
    if (cycle === 1) {
      await page.getByText(/^Learn: /).waitFor();
      ok((await page.locator("main").innerText()).includes("Let us look at it again"), "second teaching round acknowledges the retry");
      await page.getByRole("button", { name: "Now try some with help" }).click();
      await answerAll(page, true);
      await page.getByRole("button", { name: "I am ready for the check" }).click();
    }
  }
  await page.getByText("Time to bring in your teacher").waitFor();
  p = await profile(page);
  ok(p.cases.length === 1 && p.cases[0].phase === "escalated" && p.cases[0].cycles === 2, "case is escalated after two failed checks");
  ok(p.obj[root].some((r) => r.k === "verify"), "verification attempts are recorded on the objective");

  // share with the teacher
  await go(page, "/lis/profile");
  await page.getByLabel("Nickname").fill("Lion");
  await page.getByLabel("Class code (optional)").fill("JSS3A");
  await page.getByLabel(/I choose to share/).check();
  const code = await page.getByLabel("Your progress code").inputValue();
  ok(/^LIS1\.[A-Za-z0-9_-]+\.[0-9a-z]{7}$/.test(code), "progress code produced after consent");
  ok(!code.includes("Lion"), "the nickname is not readable in the code text");

  // teacher dashboard in a different browser profile
  const t = await mk();
  await go(t.page, "/lis/teacher");
  await t.page.getByLabel("Progress codes").fill(code + "\nnot-a-code");
  await t.page.getByRole("button", { name: "Add to class" }).click();
  await t.page.getByText(/1 learner\(s\) added/).waitFor();
  ok((await t.page.locator("main").innerText()).includes("1 code(s) could not be read"), "bad codes are reported, good ones still imported");
  const txt = await t.page.locator("main").innerText();
  ok(/Lion · JSS3A/.test(txt) && txt.includes("Needs you"), "teacher sees the escalated learner first");
  const dl = t.page.waitForEvent("download");
  await t.page.getByRole("button", { name: /Download class report/ }).click();
  ok((await dl).suggestedFilename() === "skul-sl-class-report.csv", "CSV report downloads");

  // parent view from the same code
  await go(t.page, "/lis/parent");
  await t.page.getByLabel("Progress code").fill(code);
  await t.page.getByRole("button", { name: "Show summary" }).click();
  await t.page.getByText("Progress note: Lion").waitFor();
  ok((await t.page.locator("article").innerText()).includes("How you can help at home"), "parent note renders with home actions");
  await t.ctx.close();

  // restore on the learner's own device after a reset
  await go(page, "/lis/profile");
  await page.getByRole("button", { name: "Delete all my LIS progress" }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  ok(Object.keys((await profile(page)).obj).length === 0, "delete wipes the profile");
  await page.getByLabel(/Moving to a new phone/).fill(code);
  await page.getByRole("button", { name: "Restore" }).click();
  await page.getByText(/Restored/).waitFor();
  ok((await profile(page)).nick === "Lion", "restore from code brings the profile back");
  await ctx.close();
}

// ---------------- scenario 2: a learner who fixes the gap, and the habits and tracks ----------------
{
  const { ctx, page } = await mk();
  await go(page, "/lis/diagnostic");
  await page.getByLabel("Which class are you in?").selectOption("nursery");
  await page.getByRole("button", { name: "Start the check-up" }).click();
  await answerAll(page, false);
  for (let i = 0; i < 6 && !(await page.getByText("Check-up finished").count()); i++) await answerAll(page, false);
  await page.getByText("Check-up finished").waitFor();

  await go(page, "/lis/rescue/m-count");
  await page.getByRole("button", { name: "Start the rescue plan" }).click();
  // m-count has no prerequisites, so diagnosis goes straight to the lesson
  await page.getByRole("button", { name: "Go to the lesson" }).click();
  await page.getByRole("button", { name: "Now try some with help" }).click();
  await answerAll(page, true);
  await page.getByRole("button", { name: "I am ready for the check" }).click();
  await answerAll(page, true);
  await page.getByText("You have it!").waitFor();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByText("Topic rescued").waitFor();
  let p = await profile(page);
  ok(p.cases[0].phase === "resolved" && p.cases[0].reviews.length === 3, "passing the fresh check resolves the case and schedules three reviews");
  const days = p.cases[0].reviews.map((r) => r.due - p.cases[0].updated);
  ok(days.join() === "1,3,7", "reviews are scheduled at +1, +3 and +7 days");

  // make a review due by moving the due date back, then do it
  await page.evaluate(() => {
    const k = "skul-sl-lis-v1";
    const x = JSON.parse(localStorage.getItem(k));
    x.cases[0].reviews[0].due = 0;
    localStorage.setItem(k, JSON.stringify(x));
  });
  await go(page, "/lis");
  await page.getByText(/Quick review: Counting/).waitFor();
  ok(true, "a due review appears in the plan with its reason");
  await page.getByText(/Quick review: Counting/).click();
  await page.getByText(/A planned review/).waitFor();
  await answerAll(page, true);
  await page.getByText("Well done").waitFor();
  p = await profile(page);
  ok(p.cases[0].reviews[0].done === true && p.obj["m-count"].some((r) => r.k === "review"), "review is recorded and ticked off");

  // habits
  await go(page, "/lis/habits");
  await page.getByLabel(/tested myself without looking/).check();
  await page.getByLabel(/made a plan/).check();
  p = await profile(page);
  ok(Object.values(p.habits).flat().length === 2, "habit ticks are saved");
  await go(page, "/lis/impact");
  ok((await page.locator("main").innerText()).includes("2 tick(s) over 1 day(s)"), "impact page reports habit ticks");

  // map, tracks, about
  await go(page, "/lis/map");
  ok(await page.getByText(/Draft map/).count() > 0, "map carries the draft/unverified notice");
  await go(page, "/lis/track/skills/digital-basics/online-safety");
  await page.getByText("Question 1 of 5").waitFor();
  for (let i = 0; i < 5; i++) {
    await page.locator('[aria-label="Answer choices"] button').first().click();
    await page.getByRole("status").filter({ hasText: /Correct|Not quite/ }).waitFor();
    await page.getByRole("button", { name: /Next question|See my score/ }).click();
  }
  await page.getByText(/You scored/).waitFor();
  ok(true, "a skills lesson quiz runs to a score");
  // timed paper, study plan, teacher feedback, futures track
  await go(page, "/lis/mock");
  await page.getByRole("button", { name: "Start the paper" }).click();
  await page.getByText(/Time left/).waitFor();
  await answerAll(page, true);
  await page.getByText("Paper finished").waitFor();
  ok(await page.getByText(/Score: 10 out of 10/).count() > 0, "a timed paper runs to a score and records it");
  await go(page, "/lis/impact");
  ok(await page.getByText(/1 paper\(s\)/).count() > 0, "exam readiness shows the paper on the impact page");
  await go(page, "/lis/plan");
  ok(await page.getByText("My study plan").count() > 0 && await page.getByText(/Why:/).count() > 0, "study plan lists skills with the reason for each");
  await go(page, "/lis/teacher");
  await page.locator('label:has(input[name="gaps"]) >> nth=3').click();
  await page.locator('label:has(input[name="action"]) >> nth=3').click();
  await page.locator('label:has(input[name="time"]) >> nth=2').click();
  await page.getByRole("button", { name: "Save my answer" }).click();
  ok(await page.getByText(/Average so far/).count() > 0, "teacher usefulness answer is saved and averaged");
  await go(page, "/lis/track/futures/robotics/what-is-a-robot");
  await page.getByText("Question 1 of 5").waitFor();
  ok(true, "robotics lesson in the futures track opens");
  // school space: make a school and an assignment, then join and see the work as a learner
  await go(page, "/lis/school");
  await page.getByLabel("School name").fill("Test Academy");
  await page.getByRole("button", { name: "Save my school" }).click();
  const schoolCode = (await page.getByTestId("school-code").innerText()).trim();
  ok(schoolCode.startsWith("SCH1."), "a school code is made");
  await page.getByLabel("Title").fill("Counting week");
  await page.getByText("Shapes and right angles").click();
  await page.getByRole("button", { name: "Create assignment" }).click();
  await page.getByText("Assignment created").waitFor();
  const asgCode = (await page.locator("article p.font-mono").first().innerText()).trim();
  ok(asgCode.startsWith("ASG1."), "an assignment code is made");
  await go(page, "/lis/work");
  await page.getByRole("textbox", { name: "Code from your teacher" }).fill(schoolCode);
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByText("You joined Test Academy").waitFor();
  await page.getByRole("textbox", { name: "Code from your teacher" }).fill(asgCode);
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await page.getByText(/Added .Counting week./).waitFor();
  ok(await page.getByText("0 of 1").count() > 0, "the learner sees the assignment and its progress");
  await page.getByRole("textbox", { name: "Code from your teacher" }).fill("SCH1.garbage.0000000");
  await page.getByRole("button", { name: "Add", exact: true }).click();
  ok(await page.getByText(/damaged|could not|right kind/).count() > 0, "a bad code gives a clear error");
  await go(page, "/lis");
  ok(await page.getByText("Test Academy").count() > 0 && await page.getByText(/Level \d+ ·/).count() > 0, "home shows the school banner and the level card");
  await go(page, "/lis/print/m-count");
  ok(await page.getByText("Answer key").count() > 0, "a printable worksheet with an answer key opens");

  await go(page, "/lis/about");
  const about = await page.locator("main").innerText();
  ok(about.includes("Learning Rescue Protocol") && about.includes("No pass-rate or impact claim"), "about page carries the protocol and the no-claims statement");
  await ctx.close();

  // demo mode, headteacher overview, report card, picture and matching practice
  {
    const { ctx: c2, page: q } = await mk();
    await go(q, "/lis/demo");
    await q.getByRole("button", { name: "Load the sample class" }).click();
    await q.waitForURL(/\/lis$/);
    ok(await q.getByText("Fatmata's plan").count() > 0, "demo mode loads a sample learner");
    await go(q, "/lis/teacher");
    ok(await q.getByText("Class summary").count() > 0, "the teacher dashboard shows the sample class");
    await go(q, "/lis/head");
    ok(await q.getByText("Class by class").count() > 0 && await q.getByRole("rowheader", { name: "JSS3B" }).count() > 0, "the headteacher overview lists both sample classes");
    await go(q, "/lis/report");
    ok(await q.getByText("Learning report: Fatmata").count() > 0, "the report card shows the learner's results");
    await go(q, "/lis/visual");
    await q.getByRole("button", { name: /Fractions on a bar/ }).click();
    for (let k = 0; k < 3; k++) {
      await q.getByRole("img", { name: /bar split into/ }).waitFor();
      await q.getByRole("group", { name: "Answer choices" }).getByRole("button").first().click();
      await q.getByRole("status").filter({ hasText: /Correct|Not quite/ }).waitFor();
      await q.getByRole("button", { name: /Next question|Finish/ }).click();
    }
    await q.getByText(/You got/).waitFor();
    ok(true, "a fraction-bar set runs to a score");
    await q.getByRole("button", { name: "Choose another set" }).click();
    await q.getByRole("button", { name: /Match: shapes, angles and units/ }).click();
    const words = q.getByRole("group", { name: "Words" });
    const partners = q.getByRole("group", { name: "Partners" });
    for (const [a, b] of [["Triangle", "3 sides"], ["Square", "4 sides"], ["Pentagon", "5 sides"], ["Hexagon", "6 sides"]]) {
      await words.getByRole("button", { name: new RegExp("^" + a) }).click();
      await partners.getByRole("button", { name: b }).click();
    }
    await q.getByRole("button", { name: "Check my matches" }).click();
    ok(await q.getByRole("status").filter({ hasText: "Correct." }).count() > 0, "a matching question marks correct pairs right");
    await q.getByRole("button", { name: "Next question" }).click();
    for (const [a, b] of [["Acute", "exactly 90°"], ["Right", "less than 90°"], ["Obtuse", "more than 90°"], ["Straight", "180°"]]) {
      await words.getByRole("button", { name: new RegExp("^" + a) }).click();
      await partners.getByRole("button", { name: b }).click();
    }
    await q.getByRole("button", { name: "Check my matches" }).click();
    ok(await q.getByRole("status").filter({ hasText: "Not every pair was right" }).count() > 0, "a matching question with a wrong pair is marked wrong");
    // graph coordinates and put-in-order questions
    await go(q, "/lis/visual");
    await q.getByRole("button", { name: /Graph: read coordinates/ }).click();
    await q.getByRole("img", { name: /grid with an x-axis/ }).waitFor();
    await q.getByRole("group", { name: "Answer choices" }).getByRole("button").first().click();
    ok(await q.getByRole("status").filter({ hasText: /Correct|Not quite/ }).count() > 0, "a coordinate-grid question shows a picture and gives feedback");
    await go(q, "/lis/visual");
    await q.getByRole("button", { name: /Put in order: numbers/ }).click();
    const grp = q.getByRole("group", { name: "Items to put in order" });
    for (const t of ["0.125", "0.25", "0.5", "0.75"]) await grp.getByRole("button", { name: new RegExp("^" + t.replace(".", "\\.") + "$|^" + t.replace(".", "\\.") + " ") }).click();
    await q.getByRole("button", { name: "Check my order" }).click();
    ok(await q.getByRole("status").filter({ hasText: "Correct." }).count() > 0, "a put-in-order question marks the right order correct");
    await q.getByRole("button", { name: "Next question" }).click();
    for (const t of ["3/4", "1/2", "1/3", "1/4"]) await grp.getByRole("button", { name: new RegExp(t) }).click();
    await q.getByRole("button", { name: "Check my order" }).click();
    ok(await q.getByRole("status").filter({ hasText: "Not in the right order" }).count() > 0, "a put-in-order question with the wrong order is marked wrong");
    // update banner: pretend the server has a newer build
    await q.route("**/version", (r) => r.fulfill({ json: { id: "a-newer-build" } }));
    await go(q, "/lis");
    ok(await q.getByText("A new version is ready.").count() > 0, "the update banner appears when a newer version is published");
    await q.unroute("**/version");
    await go(q, "/lis/demo");
    await q.getByRole("button", { name: "Turn demo mode off" }).click();
    await go(q, "/lis/head");
    ok(await q.getByText(/No learners yet/).count() > 0, "turning demo mode off clears the sample classes");
    await c2.close();
  }
}

await browser.close();
if (errors.length) {
  console.error("JS errors:\n" + errors.join("\n"));
  process.exit(1);
}
console.log(`\n${pass} LIS browser checks passed, 0 JS errors`);
