"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import {
  MASTERY, dayNum, diagnosticItems, findRoot, finishTeaching, finishVerify, freshItems, masteryOf, openCaseFor, probesFor,
  reopenCase, setRoot, startCase, statusMap, verifyTargets, type RescueCase,
} from "@/lib/lis/engine";
import { logResult, updateLis, useLis, useLisReady } from "@/lib/lis/store";
import { getObjective } from "@/content/lis";
import ItemRunner from "./ItemRunner";
import { ObjTitle, StatusPill } from "./Bits";
import Celebrate from "./Celebrate";
import Mascot from "./Mascot";

const STEPS = ["Find the gap", "Learn it", "Check it", "Keep it"] as const;
const STEP_OF = { diagnose: 0, teach: 1, verify: 2, resolved: 3, escalated: 2 } as const;

function Steps({ phase }: { phase: RescueCase["phase"] }) {
  const at = STEP_OF[phase];
  return (
    <ol className="flex flex-wrap gap-2 text-sm" aria-label="Rescue plan steps">
      {STEPS.map((s, i) => (
        <li key={s} aria-current={i === at ? "step" : undefined} className={`rounded-full px-3 py-1 font-semibold ${i < at ? "bg-good" : i === at ? "bg-brand text-brand-ink" : "border border-line text-muted"}`}>
          {i + 1}. {s}
        </li>
      ))}
    </ol>
  );
}

export default function Rescue({ objId }: { objId: string }) {
  const p = useLis();
  const ready = useLisReady();
  const o = getObjective(objId)!;
  const status = masteryOf(p.obj[objId]);
  const last = [...p.cases].reverse().find((x) => x.obj === objId);
  const c = openCaseFor(p, objId) ?? (last && last.phase === "resolved" && status !== "struggling" ? last : undefined);
  const [verdict, setVerdict] = useState<{ passed: boolean; cycles: number } | null>(null);

  if (!ready) return <div className="skeleton h-48" aria-label="Loading" />;

  if (!c) {
    return (
      <div className="card p-5">
        <h2 className="text-xl font-extrabold">Rescue plan: {o.title}</h2>
        <p className="mt-1 flex items-center gap-2 text-sm">Where you are now: <StatusPill m={status} /></p>
        <p className="mt-3 text-sm">A rescue plan is a short route to fix a tricky topic: <strong>find the gap</strong> (often one step below), <strong>learn it</strong> with a worked example, <strong>check it</strong> on fresh questions, and <strong>keep it</strong> with reviews over the next week.</p>
        <button className="btn mt-4" onClick={() => updateLis((x) => startCase(x, objId, dayNum()))}>Start the rescue plan</button>
      </div>
    );
  }

  if (verdict) {
    return (
      <div className="card fade-in p-5" role="status">
        <h3 className="text-xl font-bold">{verdict.passed ? "You have it! 🎉" : "Not quite there yet"}</h3>
        <p className="mt-1 text-sm">
          {verdict.passed
            ? "You solved new questions on your own. That is real mastery. Short reviews over the next week will keep it."
            : verdict.cycles >= 2
              ? "That was the second try. Your teacher will be able to see that you need support, and that is fine."
              : "Do not worry. We will go over it once more, slowly."}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn" onClick={() => setVerdict(null)}>Continue</button>
          <Link href="/lis" className="btn btn-ghost no-underline">Back to my plan</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      <div className="card p-4">
        <h2 className="text-xl font-extrabold">Rescue plan: {o.title}</h2>
        <div className="mt-2"><Steps phase={c.phase} /></div>
      </div>
      {c.phase === "diagnose" && <Diagnose objId={objId} />}
      {c.phase === "teach" && <Teach c={c} />}
      {c.phase === "verify" && <Verify c={c} onVerdict={(passed) => setVerdict({ passed, cycles: c.cycles + 1 })} />}
      {c.phase === "resolved" && <Resolved c={c} />}
      {c.phase === "escalated" && (
        <div className="card p-5">
          <h3 className="text-lg font-bold">Time to bring in your teacher 🧑‍🏫</h3>
          <p className="mt-1 text-sm">{c.note ?? "This topic is still not secure after targeted help."} That is not a failure: it means a person can help in a way an app cannot.</p>
          <ul className="mt-2 list-disc pl-5 text-sm">
            <li>Show your teacher this topic: <strong><ObjTitle id={c.root ?? c.obj} /></strong>.</li>
            <li>Share your progress code from your profile so they can see what you tried.</li>
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/lis/profile" className="btn no-underline">Share with my teacher</Link>
            <button className="btn btn-ghost" onClick={() => updateLis((x) => reopenCase(x, objId, dayNum()))}>I have had help: try again</button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Step 1: probe the skills underneath, nearest first, to find the deepest gap. */
function Diagnose({ objId }: { objId: string }) {
  const p = useLis();
  const probes = useMemo(() => probesFor(objId, statusMap(p)), [objId]); // fixed for this session
  const [pos, setPos] = useState(0);
  const [probed, setProbed] = useState<Record<string, boolean>>({});
  const [found, setFound] = useState<string | null>(null);
  const cur = probes[pos];
  const items = useMemo(() => (cur ? diagnosticItems(cur).slice(0, 2) : []), [cur]);

  if (probes.length === 0 && !found) {
    return (
      <div className="card p-5">
        <p>Everything underneath this skill already looks secure, so the gap is in the topic itself. Let us learn it properly.</p>
        <button className="btn mt-3" onClick={() => updateLis((x) => setRoot(x, objId, objId, dayNum()))}>Go to the lesson</button>
      </div>
    );
  }
  if (found) {
    return (
      <div className="card fade-in p-5" role="status">
        <h3 className="text-lg font-bold">We found where it starts 🔍</h3>
        <p className="mt-1">{found === objId ? "The gap is in this topic itself." : <>The missing step is <strong><ObjTitle id={found} /></strong>. We will fix that first, then come back.</>}</p>
        <button className="btn mt-3" onClick={() => updateLis((x) => setRoot(x, objId, found, dayNum()))}>Learn it now</button>
      </div>
    );
  }
  const o = getObjective(cur)!;
  return (
    <div className="grid gap-2">
      <p className="text-sm text-muted">Quick look underneath: {pos + 1} of {probes.length}. These are the building blocks of this topic. <strong>{o.title}</strong></p>
      <ItemRunner
        key={cur}
        items={items}
        label={o.title}
        onDone={(s, n) => {
          logResult(cur, "diag", s, n);
          const next = { ...probed, [cur]: s === n };
          setProbed(next);
          if (pos + 1 >= probes.length) setFound(findRoot(objId, next));
          else setPos(pos + 1);
        }}
      />
    </div>
  );
}

/** Step 2: targeted explanation, worked example, guided practice, then say it back in your own words. */
function Teach({ c }: { c: RescueCase }) {
  const root = getObjective(c.root ?? c.obj)!;
  const [stage, setStage] = useState<"read" | "practise" | "explain">("read");
  const items = useMemo(() => diagnosticItems(root.id), [root.id]);
  const [practice, setPractice] = useState<{ s: number; n: number } | null>(null);

  if (stage === "read") {
    return (
      <div className="card p-5">
        <h3 className="text-lg font-bold">Learn: {root.title}</h3>
        {c.cycles > 0 && <p className="mt-1 rounded-lg bg-soft p-2 text-sm">Let us look at it again, slowly. Read the worked example, then say each step out loud.</p>}
        <ul className="mt-3 grid list-disc gap-1 pl-5">{root.teach.map((t, i) => <li key={i}>{t}</li>)}</ul>
        <div className="mt-4 rounded-xl bg-soft p-3">
          <p className="font-semibold">Worked example: {root.worked.problem}</p>
          <ol className="mt-1 list-decimal pl-5 text-sm">{root.worked.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
        </div>
        {root.lesson && (
          <p className="mt-3 text-sm"><Link href={`/learn/${root.lesson.join("/")}`}>Open the full lesson →</Link></p>
        )}
        <button className="btn mt-4" onClick={() => setStage("practise")}>Now try some with help</button>
      </div>
    );
  }
  if (stage === "practise") {
    return (
      <div className="grid gap-2">
        <p className="text-sm text-muted">Guided practice. Read the explanation after each answer, even when you are right.</p>
        <ItemRunner
          items={items}
          label={root.title}
          onDone={(s, n) => {
            logResult(root.id, "practice", s, n);
            setPractice({ s, n });
            setStage("explain");
          }}
        />
      </div>
    );
  }
  return (
    <div className="card fade-in p-5">
      <h3 className="text-lg font-bold">Say it back</h3>
      {practice && <p className="text-sm text-muted">Guided practice: {practice.s} of {practice.n} correct.</p>}
      <p className="mt-2">Close your book. In your own words, tell yourself (or a friend) <strong>how to do “{root.title}”</strong> step by step, and <strong>why</strong> each step works.</p>
      <p className="mt-2 text-sm text-muted">If you get stuck, that is the exact part to read again.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button className="btn btn-ghost" onClick={() => setStage("read")}>Read it again</button>
        <button className="btn" onClick={() => updateLis((x) => finishTeaching(x, c.obj, dayNum()))}>I am ready for the check</button>
      </div>
    </div>
  );
}

/** Step 3: fresh questions the learner has not practised. Passing every target resolves the case. */
function Verify({ c, onVerdict }: { c: RescueCase; onVerdict: (passed: boolean) => void }) {
  const targets = verifyTargets(c);
  const [pos, setPos] = useState(0);
  const [results, setResults] = useState<boolean[]>([]);
  const cur = targets[pos];
  const items = useMemo(() => freshItems(cur), [cur]);
  const o = getObjective(cur)!;
  return (
    <div className="grid gap-2">
      <p className="text-sm text-muted">The check: new questions, no hints before you answer. {targets.length > 1 ? `Part ${pos + 1} of ${targets.length}: ` : ""}<strong>{o.title}</strong>. You need {Math.ceil(MASTERY * 3)} out of 3.</p>
      <ItemRunner
        key={cur}
        items={items}
        label={o.title}
        onDone={(s, n) => {
          logResult(cur, "verify", s, n);
          const next = [...results, s / n >= MASTERY];
          setResults(next);
          if (pos + 1 >= targets.length) {
            const passed = next.every(Boolean);
            onVerdict(passed);
            updateLis((x) => finishVerify(x, c.obj, passed, dayNum()));
          } else setPos(pos + 1);
        }}
      />
    </div>
  );
}

function Resolved({ c }: { c: RescueCase }) {
  const pending = c.reviews.filter((r) => !r.done).sort((a, b) => a.due - b.due);
  const today = dayNum();
  return (
    <div className="card fade-in p-5" role="status">
      <Celebrate show />
      <div className="flex items-center gap-3"><Mascot size={56} mood="cheer" /><h3 className="text-xl font-bold">Topic rescued ✅</h3></div>
      <p className="mt-1 text-sm">Now keep it. Short reviews after a gap lock it into long-term memory.</p>
      {c.note && <p className="mt-2 rounded-lg bg-soft p-2 text-sm">{c.note}</p>}
      {pending.length > 0 && (
        <ul className="mt-3 grid gap-1 text-sm">
          {pending.map((r, i) => (
            <li key={i} className="flex justify-between rounded-lg border border-line p-2">
              <span><ObjTitle id={r.obj} /></span>
              <span className="text-muted">{r.due <= today ? "due now" : `in ${r.due - today} day(s)`}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {pending.some((r) => r.due <= today) && <Link href={`/lis/review/${pending.find((r) => r.due <= today)!.obj}`} className="btn no-underline">Do a review now</Link>}
        <Link href="/lis" className="btn btn-ghost no-underline">Back to my plan</Link>
      </div>
    </div>
  );
}
