"use client";
import Link from "next/link";
import { useState } from "react";
import { STAGES, SUBJECTS, objectivesFor, type StageId } from "@/content/lis";
import { statusMap, summarise, dayNum } from "@/lib/lis/engine";
import { encodeProfile } from "@/lib/lis/share";
import { resetLis, restoreFromCode, updateLis, useLis, useLisReady } from "@/lib/lis/store";
import { ObjTitle, StatusPill } from "./Bits";

export default function ProfileView() {
  const p = useLis();
  const ready = useLisReady();
  const [consent, setConsent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [restore, setRestore] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  if (!ready) return <div className="skeleton h-64" aria-label="Loading" />;

  const st = statusMap(p);
  const sum = summarise(p);
  const code = consent ? encodeProfile(p) : "";
  const today = dayNum();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setMsg("Copy did not work on this device. Select the code and copy it by hand.");
    }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([code + "\n"], { type: "text/plain" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `skul-sl-progress-${(p.nick || "learner").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="grid gap-4">
      <section className="card p-5" aria-labelledby="me-h">
        <h2 id="me-h" className="text-lg font-extrabold">About me</h2>
        <label htmlFor="nick" className="mt-3 block font-semibold">Nickname</label>
        <input id="nick" className="input mt-1" maxLength={24} value={p.nick} placeholder="e.g. Star, Lion, Blue Bird" autoComplete="off" onChange={(e) => updateLis((x) => ({ ...x, nick: e.target.value.replace(/[<>]/g, "") }))} />
        <p className="mt-1 text-xs text-muted">Use a nickname, <strong>not your full name</strong>. Your teacher can still recognise you.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="stg" className="block font-semibold">My class</label>
            <select id="stg" className="input mt-1" value={p.stage} onChange={(e) => updateLis((x) => ({ ...x, stage: e.target.value as StageId }))}>
              {STAGES.map((s) => <option key={s.id} value={s.id}>{s.title} ({s.classes})</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="cls" className="block font-semibold">Class code (optional)</label>
            <input id="cls" className="input mt-1" maxLength={16} value={p.cls} placeholder="from your teacher, e.g. JSS3A" autoComplete="off" onChange={(e) => updateLis((x) => ({ ...x, cls: e.target.value.replace(/[<>]/g, "") }))} />
          </div>
        </div>
      </section>

      <section className="card p-5" aria-labelledby="skills-h">
        <h2 id="skills-h" className="text-lg font-extrabold">My skills</h2>
        <p className="text-sm text-muted">{sum.tested === 0 ? "Nothing checked yet." : `${sum.mastered} secure · ${sum.developing} getting there · ${sum.struggling} need support`}</p>
        {sum.tested === 0 && <Link href="/lis/diagnostic" className="btn mt-3 no-underline">Take the check-up</Link>}
        {SUBJECTS.map((s) => {
          const checked = STAGES.flatMap((g) => objectivesFor(s.id, g.id)).filter((o) => st[o.id] !== "unknown");
          if (!checked.length) return null;
          return (
            <div key={s.id} className="mt-3">
              <h3 className="font-bold">{s.emoji} {s.title}</h3>
              <ul className="mt-1 grid gap-1">
                {checked.map((o) => (
                  <li key={o.id} className="flex items-center justify-between gap-2 rounded-xl border border-line p-2 text-sm">
                    <Link href={st[o.id] === "mastered" ? `/lis/practice/${o.id}` : `/lis/rescue/${o.id}`} className="min-w-0">{o.title}</Link>
                    <StatusPill m={st[o.id]} />
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </section>

      {p.cases.length > 0 && (
        <section className="card p-5" aria-labelledby="cases-h">
          <h2 id="cases-h" className="text-lg font-extrabold">My rescue plans</h2>
          <ul className="mt-2 grid gap-2">
            {p.cases.map((c, i) => (
              <li key={i} className="rounded-xl border border-line p-3 text-sm">
                <Link href={`/lis/rescue/${c.obj}`} className="font-semibold"><ObjTitle id={c.obj} /></Link>
                <span className="ml-2 rounded-full bg-soft px-2 py-0.5 text-xs font-bold">{{ diagnose: "finding the gap", teach: "learning", verify: "ready for the check", resolved: "rescued", escalated: "needs my teacher" }[c.phase]}</span>
                {c.reviews.filter((r) => !r.done).length > 0 && <span className="ml-2 text-xs text-muted">{c.reviews.filter((r) => !r.done).length} review(s) planned, next {(() => { const n = Math.min(...c.reviews.filter((r) => !r.done).map((r) => r.due)); return n <= today ? "now" : `in ${n - today} day(s)`; })()}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="card p-5" aria-labelledby="share-h">
        <h2 id="share-h" className="text-lg font-extrabold">Share with my teacher or parent</h2>
        <p className="mt-1 text-sm">Your progress is only on this device. If you want your teacher or a parent to see it, you can make a <strong>progress code</strong> and give it to them. The code has your nickname, your results and your rescue plans. It has no real name, no phone number and no location. The code is <strong>not encrypted</strong>, so anyone who gets it can read it. Share it only with people you trust.</p>
        <label className="mt-3 flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-1 h-5 w-5" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          <span>I choose to share my progress with my teacher or a parent/guardian.</span>
        </label>
        {consent && (
          <div className="mt-3">
            <label htmlFor="code" className="font-semibold">Your progress code</label>
            <textarea id="code" readOnly className="input mt-1 h-28 font-mono text-xs" value={code} onFocus={(e) => e.currentTarget.select()} />
            <div className="mt-2 flex flex-wrap gap-2">
              <button className="btn" onClick={copy}>{copied ? "Copied ✓" : "Copy code"}</button>
              <button className="btn btn-ghost" onClick={download}>Download as a file</button>
              <Link href="/lis/parent" className="btn btn-ghost no-underline">See the parent summary</Link>
              <Link href="/lis/report" className="btn btn-ghost no-underline">My printable report</Link>
            </div>
            <p className="mt-2 text-xs text-muted">Make a new code each time you want to share your latest progress.</p>
          </div>
        )}
      </section>

      <section className="card p-5" aria-labelledby="data-h">
        <h2 id="data-h" className="text-lg font-extrabold">My data</h2>
        <label htmlFor="restore" className="mt-2 block font-semibold">Moving to a new phone? Restore from a code</label>
        <textarea id="restore" className="input mt-1 h-20 font-mono text-xs" value={restore} onChange={(e) => setRestore(e.target.value)} placeholder="Paste a progress code that starts with LIS1." />
        <button className="btn btn-ghost mt-2" disabled={!restore.trim()} onClick={() => {
          const r = restoreFromCode(restore);
          setMsg(r.ok ? "Restored. This device now shows that progress." : r.error);
          if (r.ok) setRestore("");
        }}>Restore</button>
        {msg && <p className="mt-2 text-sm" role="status">{msg}</p>}
        <div className="mt-4 border-t border-line pt-3">
          {!confirmReset ? (
            <button className="btn btn-ghost" onClick={() => setConfirmReset(true)}>Delete all my LIS progress</button>
          ) : (
            <div role="alert" className="rounded-xl bg-bad p-3 text-sm">
              <p>This removes your check-ups, rescue plans and habits from this device. It cannot be undone, and codes you have already given out still exist.</p>
              <div className="mt-2 flex gap-2">
                <button className="btn" onClick={() => { resetLis(); setConfirmReset(false); setMsg("Deleted."); }}>Yes, delete</button>
                <button className="btn btn-ghost" onClick={() => setConfirmReset(false)}>Cancel</button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
