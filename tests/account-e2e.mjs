// Browser checks for the device-only account, login and school-notes screens against a running production server.
//   npm run build && npx next start -p 3200 && node tests/account-e2e.mjs
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require("playwright-core")); } catch { ({ chromium } = require("playwright")); }
const BASE = process.env.BASE || "http://localhost:3200";
let pass = 0;
const errors = [];
const ok = (cond, name) => { if (!cond) throw new Error("FAILED: " + name); pass++; console.log("  ✓", name); };
const browser = await chromium.launch({ channel: "msedge", headless: true });
const ctx = await browser.newContext({ viewport: { width: 390, height: 800 } });
const q = await ctx.newPage();
q.on("pageerror", (e) => errors.push(`pageerror at ${q.url()}: ${e.message.slice(0, 120)}`));
q.on("console", (m) => m.type() === "error" && !/Failed to load resource/.test(m.text()) && errors.push("console: " + m.text().slice(0, 160)));
const go = (p) => q.goto(BASE + p, { waitUntil: "networkidle" });

await go("/account");
ok(await q.getByRole("tab", { name: "Create account" }).getAttribute("aria-selected") === "true", "with no accounts the page opens on Create account");
// bad nickname
await q.locator("#nick").fill("me@example.com");
await q.getByRole("button", { name: "Create my account" }).click();
ok(await q.getByRole("alert").filter({ hasText: /email/ }).count() > 0, "an email address as a nickname is refused");
// PIN mismatch
await q.locator("#nick").fill("Mr Kamara");
await q.locator("#pin").fill("1234");
await q.locator("#pin2").fill("9999");
await q.getByRole("button", { name: "Create my account" }).click();
ok(await q.getByRole("alert").filter({ hasText: /not the same/ }).count() > 0, "mismatched PINs are refused");
// teacher account
await q.locator('label:has(input[value="teacher"])').click();
await q.locator("#school").fill("Test Academy");
await q.locator("#pin2").fill("1234");
await q.getByRole("button", { name: "Create my account" }).click();
await q.getByRole("heading", { name: "Welcome, Mr Kamara!" }).waitFor();
ok(true, "a teacher account is created with a welcome message");
await q.getByRole("button", { name: "Continue" }).click();
ok(await q.getByText("Logged in").count() > 0 && await q.getByRole("link", { name: "Account: Mr Kamara" }).count() > 0, "the account page and the header show who is logged in");
// notes: add a note with a file
await q.getByRole("link", { name: "Add and read notes" }).click();
await q.getByRole("button", { name: /Add a note/ }).click();
await q.getByRole("button", { name: "Save note" }).click();
ok(await q.getByRole("alert").filter({ hasText: /title/ }).count() > 0, "saving a note with no title is refused");
await q.locator("#nt").fill("Fractions week 3");
await q.locator('input[type=file]').setInputFiles({ name: "run.exe", mimeType: "application/octet-stream", buffer: Buffer.from("x") });
ok(await q.getByRole("alert").filter({ hasText: /not allowed/ }).count() > 0, "an .exe file is refused");
await q.locator("#nx").fill("Revise equivalent fractions before Friday.");
await q.locator('input[type=file]').setInputFiles({ name: "worksheet.txt", mimeType: "text/plain", buffer: Buffer.from("Question 1: simplify 4/8") });
await q.getByRole("button", { name: "Save note" }).click();
await q.getByRole("heading", { name: "Fractions week 3" }).waitFor();
ok(await q.getByRole("link", { name: "Download" }).count() === 1 && await q.getByText("worksheet.txt").count() > 0, "a saved note shows its text and a download link");
await go("/notes");
ok(await q.getByRole("heading", { name: "Fractions week 3" }).count() > 0, "the note is still there after reloading the page");
await q.getByRole("button", { name: "Science" }).click();
ok(await q.getByText("No notes for this subject").count() > 0, "the subject filter hides notes from other subjects");
await q.getByRole("button", { name: "All" }).click();
// log out, then log in again
await go("/account");
await q.getByRole("button", { name: "Log out" }).click();
await q.getByRole("tab", { name: "Log in" }).waitFor();
ok(await q.getByRole("tab", { name: "Log in" }).getAttribute("aria-selected") === "true", "after logging out the page offers Log in");
await q.getByRole("button", { name: /Mr Kamara/ }).click();
await q.locator("#lpin").fill("0000");
await q.getByRole("button", { name: "Log in" }).click();
ok(await q.getByRole("alert").filter({ hasText: /not right/ }).count() > 0, "a wrong PIN is refused with the tries left");
await q.locator("#lpin").fill("1234");
await q.getByRole("button", { name: "Log in" }).click();
await q.getByText("Logged in").waitFor();
ok(true, "the right PIN logs in");
// a learner cannot add notes
await q.getByRole("button", { name: "Log out" }).click();
await q.getByRole("tab", { name: "Create account" }).click();
await q.locator("#nick").fill("Aminata");
await q.getByRole("button", { name: "Create my account" }).click();
await q.getByRole("heading", { name: "Welcome, Aminata!" }).waitFor();
await go("/notes");
ok(await q.getByRole("button", { name: /Add a note/ }).count() === 0 && await q.getByText(/Only teachers and school leaders/).count() > 0, "a learner can read notes but not add them");
ok(await q.getByRole("heading", { name: "Fractions week 3" }).count() > 0, "a learner can see the teacher's note");
// the learning profile took the learner's nickname
await go("/lis");
ok(await q.getByText("Aminata's plan").count() > 0, "a new learner account names the learning profile");
// LIS tab bar
ok(await q.getByRole("navigation", { name: "Learning Intelligence" }).getByRole("link", { name: "Plan" }).getAttribute("aria-current") === "page", "the Learning Intelligence tab bar marks the current tab");
await q.getByRole("navigation", { name: "Learning Intelligence" }).getByRole("link", { name: "Map" }).click();
await q.waitForURL(/\/lis\/map/);
ok(await q.getByRole("navigation", { name: "Learning Intelligence" }).getByRole("link", { name: "Map" }).getAttribute("aria-current") === "page", "the tab bar follows to the next page");
// delete account
await go("/account");
await q.getByRole("button", { name: "Delete this account" }).click();
await q.getByRole("button", { name: "Yes, delete" }).click();
await q.getByRole("tab", { name: "Log in" }).waitFor();
ok(await q.getByRole("button", { name: /Aminata/ }).count() === 0, "a deleted account is gone from the login list");
await browser.close();
if (errors.length) { console.error("JS errors:\n" + errors.join("\n")); process.exit(1); }
console.log(`\n${pass} account and notes browser checks passed, 0 JS errors`);
