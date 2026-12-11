"use client";
import { useMemo, useState } from "react";
import { OBJECTIVES, SUBJECTS, getObjective } from "@/content/lis";
import { dayNum, dayToDate } from "@/lib/lis/engine";
import { schoolStore } from "@/lib/lis/extras";
import { SCHOOL_COLOURS, SCHOOL_EMOJI, assignmentReport, encodeAssignment, encodeSchool, type Assignment } from "@/lib/lis/school";
import { useClass } from "@/lib/lis/store";

const copy = (t: string) => navigator.clipboard?.writeText(t).catch(() => {});

/** For a school leader or teacher: make a school code (name, emoji, colour) and assignment codes, and see how the class is getting on. */
export default function SchoolAdmin() {
  const st = schoolStore.use();
  const profiles = useClass();
  const [name, setName] = useState(st.mine?.name ?? "");
  const [emoji, setEmoji] = useState<string>(st.mine?.emoji ?? "🏫");
  const [colour, setColour] = useState<string>(st.mine?.colour ?? SCHOOL_COLOURS[0]);
  const [subject, setSubject] = useState<string>("maths");
  const [picked, setPicked] = useState<string[]>([]);
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [msg, setMsg] = useState("");
  const list = useMemo(() => OBJECTIVES.filter((o) => o.subject === subject), [subject]);
  const today = dayNum();
  const code = st.mine ? encodeSchool(st.mine) : "";

  return (
    <div className="grid gap-3">
      <section className="card grid gap-3 p-5" aria-labelledby="sch-h">
        <h2 id="sch-h" className="text-lg font-extrabold">1. Your school</h2>
        <p className="text-sm text-muted">Give learners a school code. When they paste it on their own phone, your school name and colour appear in their app. No accounts, and nothing is uploaded.</p>
        <label className="grid gap-1 text-sm font-semibold">School name
          <input className="rounded-xl border border-line bg-card p-3" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Bo Government Secondary School" />
        </label>
        <fieldset><legend className="text-sm font-semibold">Badge</legend>
          <div className="mt-1 flex flex-wrap gap-2">{SCHOOL_EMOJI.map((e) => (
            <label key={e} className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border text-xl ${emoji === e ? "border-brand bg-good" : "border-line"}`}>
              <input type="radio" name="emoji" className="sr-only" checked={emoji === e} onChange={() => setEmoji(e)} /><span aria-hidden>{e}</span><span className="sr-only">Badge {e}</span>
            </label>))}</div>
        </fieldset>
        <fieldset><legend className="text-sm font-semibold">Colour</legend>
          <div className="mt-1 flex flex-wrap gap-2">{SCHOOL_COLOURS.map((c) => (
            <label key={c} className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-2 ${colour === c ? "border-ink" : "border-transparent"}`} style={{ background: c }}>
              <input type="radio" name="colour" className="sr-only" checked={colour === c} onChange={() => setColour(c)} /><span className="sr-only">Colour {c}</span>{colour === c && <span className="text-white" aria-hidden>✓</span>}
            </label>))}</div>
        </fieldset>
        <button className="btn" disabled={!name.trim()} onClick={() => schoolStore.set((s) => ({ ...s, mine: { name: name.trim(), emoji, colour } }))}>Save my school</button>
        {st.mine && (
          <div className="rounded-xl p-4 text-white" style={{ background: st.mine.colour }}>
            <p className="text-lg font-extrabold"><span aria-hidden>{st.mine.emoji}</span> {st.mine.name}</p>
            <p className="mt-1 text-sm opacity-90">Share this school code with your learners:</p>
            <p className="mt-1 break-all rounded-lg bg-black/25 p-2 font-mono text-xs" data-testid="school-code">{code}</p>
            <button className="mt-2 rounded-lg bg-white/90 px-3 py-2 text-sm font-bold text-black" onClick={() => { copy(code); setMsg("School code copied."); }}>Copy school code</button>
          </div>
        )}
      </section>

      <section className="card grid gap-3 p-5" aria-labelledby="asg-h">
        <h2 id="asg-h" className="text-lg font-extrabold">2. Give your class some work</h2>
        <label className="grid gap-1 text-sm font-semibold">Title
          <input className="rounded-xl border border-line bg-card p-3" maxLength={60} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Fractions week" />
        </label>
        <label className="grid gap-1 text-sm font-semibold">Subject
          <select className="rounded-xl border border-line bg-card p-3" value={subject} onChange={(e) => setSubject(e.target.value)}>{SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select>
        </label>
        <fieldset><legend className="text-sm font-semibold">Skills to practise (up to 12): {picked.length} chosen</legend>
          <ul className="mt-1 grid max-h-64 gap-1 overflow-y-auto rounded-xl border border-line p-2">{list.map((o) => (
            <li key={o.id}><label className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-lg px-2 has-[:checked]:bg-good">
              <input type="checkbox" className="h-5 w-5" checked={picked.includes(o.id)} onChange={() => setPicked((p) => p.includes(o.id) ? p.filter((x) => x !== o.id) : p.length < 12 ? [...p, o.id] : p)} />
              <span className="text-sm">{o.title}</span></label></li>))}</ul>
        </fieldset>
        <label className="grid gap-1 text-sm font-semibold">Due date (optional)
          <input type="date" className="rounded-xl border border-line bg-card p-3" value={due} onChange={(e) => setDue(e.target.value)} />
        </label>
        <button className="btn" disabled={!title.trim() || picked.length === 0} onClick={() => {
          const dueDay = due ? dayNum(new Date(due + "T12:00:00").getTime()) : null;
          const a: Assignment = { id: String(Date.now()).slice(-8), title: title.trim(), objs: picked, due: dueDay };
          schoolStore.set((s) => ({ ...s, made: [a, ...s.made].slice(0, 30) }));
          setTitle(""); setPicked([]); setDue(""); setMsg("Assignment created. Copy its code below and send it to your learners.");
        }}>Create assignment</button>
      </section>

      {msg && <p role="status" className="rounded-xl bg-soft p-3 text-sm">{msg}</p>}

      {st.made.length > 0 && (
        <section className="grid gap-2" aria-labelledby="mine-h">
          <h2 id="mine-h" className="text-lg font-extrabold">Your assignments</h2>
          {st.made.map((a) => {
            const r = assignmentReport(profiles, a, today);
            const c = encodeAssignment(a);
            return (
              <article key={a.id} className="card p-4">
                <h3 className="font-bold">{a.title}</h3>
                <p className="text-xs text-muted">{a.objs.length} skill(s){a.due ? ` · due ${dayToDate(a.due).toLocaleDateString()}` : ""}</p>
                <ul className="mt-1 list-disc pl-5 text-sm">{a.objs.map((id) => <li key={id}>{getObjective(id)?.title}</li>)}</ul>
                {profiles.length > 0 ? (
                  <p className="mt-2 rounded-lg bg-soft p-2 text-sm">Class ({r.learners}): <strong>{r.complete}</strong> finished, {r.started} started{r.overdue ? `, ${r.overdue} overdue` : ""}. Import learners&apos; progress codes on the <a href="/lis/teacher">teacher page</a> to refresh.</p>
                ) : <p className="mt-2 text-xs text-muted">Add learners&apos; progress codes on the teacher page to see how the class is doing.</p>}
                <p className="mt-2 break-all rounded-lg bg-soft p-2 font-mono text-xs">{c}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <button className="btn btn-ghost" onClick={() => { copy(c); setMsg("Assignment code copied."); }}>Copy assignment code</button>
                  <button className="btn btn-ghost" onClick={() => schoolStore.set((s) => ({ ...s, made: s.made.filter((x) => x.id !== a.id) }))}>Remove</button>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
