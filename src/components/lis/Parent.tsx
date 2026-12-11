"use client";
import { useState } from "react";
import { parentNote } from "@/lib/lis/parent";
import { decodeProfile } from "@/lib/lis/share";
import { useLis, useLisReady } from "@/lib/lis/store";
import type { LisProfile } from "@/lib/lis/engine";

export default function Parent() {
  const mine = useLis();
  const ready = useLisReady();
  const [code, setCode] = useState("");
  const [other, setOther] = useState<LisProfile | null>(null);
  const [err, setErr] = useState<string | null>(null);
  if (!ready) return <div className="skeleton h-48" aria-label="Loading" />;
  const p = other ?? mine;
  const n = parentNote(p);

  return (
    <div className="grid gap-4">
      <section className="card no-print p-5">
        <h2 className="text-lg font-extrabold">Whose progress?</h2>
        <p className="text-sm text-muted">{other ? "Showing the child's code you pasted." : "Showing the learner using this device. If your child sent you a progress code, paste it here."}</p>
        <label htmlFor="pcode" className="mt-2 block font-semibold">Progress code</label>
        <textarea id="pcode" className="input mt-1 h-20 font-mono text-xs" value={code} onChange={(e) => setCode(e.target.value)} placeholder="LIS1.…" />
        <div className="mt-2 flex gap-2">
          <button className="btn" disabled={!code.trim()} onClick={() => { const d = decodeProfile(code); if (d.ok) { setOther(d.profile); setErr(null); } else setErr(d.error); }}>Show summary</button>
          {other && <button className="btn btn-ghost" onClick={() => { setOther(null); setCode(""); }}>Back to this device</button>}
        </div>
        {err && <p className="mt-2 text-sm text-warn" role="alert">{err}</p>}
      </section>

      <article className="card p-5" aria-labelledby="pn-h">
        <h2 id="pn-h" className="text-xl font-extrabold">Progress note: {n.name}</h2>
        <p className="mt-2">{n.headline}</p>
        {n.going.length > 0 && (<><h3 className="mt-4 font-bold">What is going well</h3><ul className="mt-1 list-disc pl-5 text-sm">{n.going.map((x, i) => <li key={i}>{x}</li>)}</ul></>)}
        {n.support.length > 0 && (<><h3 className="mt-4 font-bold">Where some help would make a difference</h3><ul className="mt-1 list-disc pl-5 text-sm">{n.support.map((x, i) => <li key={i}>{x}</li>)}</ul></>)}
        <h3 className="mt-4 font-bold">How you can help at home</h3>
        <ul className="mt-1 list-disc pl-5 text-sm">{n.home.map((x, i) => <li key={i}>{x}</li>)}</ul>
        <p className="mt-4 text-xs text-muted">This note describes skills checked in Skul SL only. It is not an exam result or a prediction. A teacher knows your child best, so please speak to them about anything here.</p>
      </article>
      <button className="btn btn-ghost no-print" onClick={() => window.print()}>Print this note</button>
    </div>
  );
}
