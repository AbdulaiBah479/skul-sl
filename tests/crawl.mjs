// Every internal link must load, and pressing every button on the LearnOS and main pages must not throw.
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { chromium } = require("playwright-core");
const BASE = process.env.BASE || "http://localhost:3200";

const START = ["/", "/learnos", "/learnos/curriculum", "/learnos/rescue", "/learnos/assess", "/learnos/assess/maths-check", "/learnos/intelligence", "/learnos/teacher", "/learnos/parent", "/learnos/admin", "/learnos/account", "/learnos/school", "/learnos/tools", "/learnos/topic/fractions", "/account", "/notes", "/lis", "/learn", "/practice", "/tools", "/library", "/tutor", "/flashcards", "/more"];

const browser = await chromium.launch({ channel: "msedge", headless: true });
const ctx = await browser.newContext({ viewport: { width: 1366, height: 768 } });
const page = await ctx.newPage();
const problems = [];
let where = "";
page.on("pageerror", (e) => problems.push(`${where}: ${e.message.slice(0, 120)}`));
page.on("dialog", (d) => d.dismiss());

const links = new Set();
let pressed = 0;
for (const p of START) {
  where = p;
  await page.goto(BASE + p, { waitUntil: "networkidle" });
  for (const h of await page.locator('a[href^="/"]').evaluateAll((a) => a.map((x) => x.getAttribute("href")))) links.add(h.split("#")[0]);
  if (p !== "/tutor") for (const box of await page.locator('input[type=text]:visible, input:not([type]):visible, textarea:visible').all()) await box.fill("test").catch(() => {});
  const count = p === "/tutor" ? 0 : Math.min(await page.locator("button:visible").count(), 40); // the tutor page would spend the AI quota
  for (let i = 0; i < count; i++) {
    if (new URL(page.url()).pathname !== p) await page.goto(BASE + p, { waitUntil: "networkidle" });
    const b = page.locator("button:visible").nth(i);
    if (!(await b.isVisible().catch(() => false)) || (await b.isDisabled().catch(() => true))) continue;
    try { await b.click({ timeout: 2000 }); pressed++; } catch (e) { problems.push(`${p}: button ${i} could not be clicked`); }
  }
  if (await page.getByText("Something went wrong", { exact: false }).count()) problems.push(`${p}: error screen after clicking`);
}
for (const h of links) {
  const r = await ctx.request.get(BASE + h).catch(() => null);
  if (!r || r.status() >= 400) problems.push(`broken link ${h}: ${r?.status()}`);
}
await browser.close();
console.log([...new Set(problems)].slice(0, 20).join("\n"));
console.log(`${START.length} pages, ${links.size} links checked, ${pressed} buttons pressed, ${problems.length} problems`);
process.exit(problems.length ? 1 : 0);
