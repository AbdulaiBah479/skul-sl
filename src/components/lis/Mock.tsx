"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getObjective, SUBJECTS } from "@/content/lis";
import type { CoreSubject, StageId } from "@/content/lis/types";
import { MOCK_SIZES, buildMock, secsPerQuestion, weakSkills, type MockItem } from "@/lib/lis/exam";
import { addMock, mockStore } from "@/lib/lis/extras";
import { dayNum } from "@/lib/lis/engine";
import { useLis } from "@/lib/lis/store";
import ItemRunner from "./ItemRunner";
import Celebrate from "./Celebrate";

const STAGE_OPTS: [StageId, string][] = [["upper", "Class 4 to 6"], ["jss", "JSS1 to JSS3"], ["sss", "SSS1 to SSS3"]];

/** A timed practice paper. The timer shows time left but never cuts a question short: the learner finishes the paper, and a late finish is recorded. */
export default function Mock() {
  const p = useLis();
  const history = mockStore.use();
  const [subject, setSubject] = useState<CoreSubject>("maths");
  const [stage, setStage] = useState<StageId>(p.stage === "sss" || p.stage === "jss" || p.stage === "upper" ? p.stage : "jss");
  const [size, setSize] = useState<number>(10);
  const [items, setItems] = useState<MockItem[] | null>(null);
  const [left, setLeft] = useState(0);
  const start = useRef(0);
  const [res, setRes] = useState<{ score: number; n: number; secs: number; limit: number; weak: string[] } | null>(null);

  useEffect(() => {
    if (!items || res) return;
    const t = setInterval(() => setLeft(Math.max(0, items.length * secsPerQuestion - Math.round((Date.now() - start.current) / 1000))), 1000);
    return () => clearInterval(t);
  }, [items, res]);

  if (res) {
    const late = res.secs > res.limit;
    return (
      <div className="card fade-in p-5" role="status">
        <Celebrate show={res.score / res.n >= 0.67} />
        <h2 className="text-xl font-extrabold">Paper finished</h2>
        <p className="mt-1">Score: <strong>{res.score}</strong> out of {res.n} ({Math.round((res.score / res.n) * 100)}%). Time used: {Math.floor(res.secs / 60)} min {res.secs % 60} s of {Math.floor(res.limit / 60)} min{late ? " (over time, so practise a little faster)" : ""}.</p>
        {res.weak.length > 0 ? (
          <>
            <h3 className="mt-3 font-bold">Skills to revise</h3>
            <ul className="mt-1 list-disc pl-5 text-sm">{res.weak.map((id) => <li key={id}><Link href={`/lis/practice/${id}`}>{getObjective(id)?.title}</Link></li>)}</ul>
          </>
        ) : <p className="mt-2 text-sm">No weak skills showed up in this paper. Try a longer one.</p>}
        <p className="mt-3 text-xs text-muted">This is a practice paper made from the draft skills map. It is not a real exam and is not a prediction of your results. It stays on this device.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="btn" onClick={() => { setRes(null); setItems(null); }}>Another paper</button>
          <Link href="/lis" className="btn btn-ghost no-underline">Back to my plan</Link>
        </div>
      </div>
    );
  }

  if (items) {
    const m = Math.floor(left / 60), s = String(left % 60).padStart(2, "0");
    return (
      <div className="grid gap-3">
        <p className="card p-3 text-sm" aria-live="off"><strong>Time left: {m}:{s}</strong>. Take your time on each question. The clock never stops you.</p>
        <ItemRunner
          items={items}
          onDone={(sc, n, missed) => {
            const byObj: Record<string, [number, number]> = {};
            const missedQ = new Set(missed.map((x) => x.q));
            for (const it of items) { const e = byObj[it.obj] ?? [0, 0]; byObj[it.obj] = [e[0] + (missedQ.has(it.q) ? 0 : 1), e[1] + 1]; }
            const secs = Math.round((Date.now() - start.current) / 1000), limit = n * secsPerQuestion;
            addMock({ d: dayNum(), subject, stage, secs, limit, score: sc, n, byObj });
            setRes({ score: sc, n, secs, limit, weak: weakSkills(byObj) });
          }}
        />
      </div>
    );
  }

  const last = history.slice(-5).reverse();
  return (
    <div className="grid gap-3">
      <div className="card grid gap-3 p-5">
        <h2 className="text-lg font-extrabold">Set up your paper</h2>
        <p className="text-sm text-muted">Mixed questions from the skills in the draft map, timed at {secsPerQuestion} seconds a question. It shows how you cope with time and which skills to revise.</p>
        <label className="grid gap-1 text-sm font-semibold">Subject
          <select className="rounded-xl border border-line bg-card p-3" value={subject} onChange={(e) => setSubject(e.target.value as CoreSubject)}>{SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select>
        </label>
        <label className="grid gap-1 text-sm font-semibold">Level
          <select className="rounded-xl border border-line bg-card p-3" value={stage} onChange={(e) => setStage(e.target.value as StageId)}>{STAGE_OPTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        </label>
        <label className="grid gap-1 text-sm font-semibold">Questions
          <select className="rounded-xl border border-line bg-card p-3" value={size} onChange={(e) => setSize(Number(e.target.value))}>{MOCK_SIZES.map((n) => <option key={n} value={n}>{n} questions ({Math.round((n * secsPerQuestion) / 60)} minutes)</option>)}</select>
        </label>
        <button className="btn" onClick={() => { const it = buildMock(subject, stage, size); start.current = Date.now(); setLeft(it.length * secsPerQuestion); setItems(it); }}>Start the paper</button>
      </div>
      {last.length > 0 && (
        <div className="card p-4">
          <h3 className="font-bold">My recent papers</h3>
          <ul className="mt-2 grid gap-1 text-sm">{last.map((r, i) => <li key={i}>{r.subject}: {r.score}/{r.n} in {Math.floor(r.secs / 60)} min {r.secs % 60} s</li>)}</ul>
        </div>
      )}
    </div>
  );
}
