"use client";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { MASTERY, diagnosticItems, statusMap } from "@/lib/lis/engine";
import { logResult, updateLis, useLis } from "@/lib/lis/store";
import { STAGES, SUBJECTS, getObjective, objectivesFor, type CoreSubject, type StageId } from "@/content/lis";
import ItemRunner from "./ItemRunner";
import { ObjTitle, StatusPill } from "./Bits";

const MAX_QUEUE = 12;

type State =
  | { t: "setup" }
  | { t: "run"; subject: CoreSubject; queue: string[]; pos: number; session: Record<string, number> }
  | { t: "done"; queue: string[]; session: Record<string, number> };

export default function Diagnostic() {
  const p = useLis();
  const [subject, setSubject] = useState<CoreSubject>("maths");
  const [stage, setStage] = useState<StageId | "">("");
  const [state, setState] = useState<State>({ t: "setup" });
  const status = useRef(statusMap(p));
  status.current = statusMap(p);
  const chosen = (stage || p.stage) as StageId;

  const start = () => {
    updateLis((x) => ({ ...x, stage: chosen }));
    const queue = objectivesFor(subject, chosen).map((o) => o.id);
    setState({ t: "run", subject, queue, pos: 0, session: {} });
  };

  const cur = state.t === "run" ? state.queue[state.pos] : null;
  const items = useMemo(() => (cur ? diagnosticItems(cur) : []), [cur]);

  if (state.t === "setup") {
    return (
      <div className="card p-5">
        <h2 className="text-lg font-bold">Choose what to check</h2>
        <p className="mt-1 text-sm text-muted">3 short questions on each skill. If a skill is tricky, LIS also looks at the skills underneath it to find where the gap really starts. There is no pass or fail.</p>
        <fieldset className="mt-4">
          <legend className="font-semibold">Subject</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {SUBJECTS.map((s) => (
              <button key={s.id} type="button" className="chip" aria-pressed={subject === s.id} onClick={() => setSubject(s.id)}>{s.emoji} {s.title}</button>
            ))}
          </div>
        </fieldset>
        <label className="mt-4 block font-semibold" htmlFor="stage">Which class are you in?</label>
        <select id="stage" className="input mt-2" value={chosen} onChange={(e) => setStage(e.target.value as StageId)}>
          {STAGES.map((s) => <option key={s.id} value={s.id}>{s.title} ({s.classes})</option>)}
        </select>
        <p className="mt-2 text-xs text-muted">Struggling? Choose a lower stage. Doing well? Try the next one up.</p>
        <button className="btn mt-4" onClick={start}>Start the check-up</button>
      </div>
    );
  }

  if (state.t === "run" && cur) {
    const o = getObjective(cur)!;
    const total = state.queue.length;
    return (
      <div className="grid gap-3">
        <p className="text-sm text-muted">Skill {state.pos + 1} of {total}: <strong>{o.title}</strong></p>
        <ItemRunner
          key={cur}
          items={items}
          label={o.title}
          onDone={(correct, n) => {
            logResult(cur, "diag", correct, n);
            const session = { ...state.session, [cur]: correct / n };
            let queue = state.queue;
            if (correct / n < MASTERY) {
              // look underneath a skill that was hard: its not-yet-secure prerequisites join the check
              for (const q of o.prereqs) {
                if (queue.length >= MAX_QUEUE) break;
                if (!queue.includes(q) && status.current[q] !== "mastered") queue = [...queue, q];
              }
            }
            const pos = state.pos + 1;
            setState(pos >= queue.length ? { t: "done", queue, session } : { t: "run", subject: state.subject, queue, pos, session });
          }}
        />
      </div>
    );
  }

  const st = status.current;
  const need = state.t === "done" ? state.queue.filter((id) => st[id] === "struggling" || st[id] === "developing") : [];
  return (
    <div className="card fade-in p-5" role="status">
      <h2 className="text-xl font-extrabold">Check-up finished 🎉</h2>
      <ul className="mt-3 grid gap-2">
        {state.t === "done" && state.queue.map((id) => (
          <li key={id} className="flex items-center justify-between gap-2 rounded-xl border border-line p-2 text-sm">
            <span><ObjTitle id={id} /></span>
            <StatusPill m={st[id]} />
          </li>
        ))}
      </ul>
      {need.length > 0 ? (
        <p className="mt-3 text-sm">Some skills need support. Open your plan to start a <strong>rescue plan</strong>. It finds the missing step underneath and fixes it.</p>
      ) : (
        <p className="mt-3 text-sm">Everything checked looks secure. Try the next stage up, or a different subject.</p>
      )}
      <p className="mt-2 text-xs text-muted">Take the check-up again in a few weeks. The change between your first and later check-ups is your measured progress.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Link href="/lis" className="btn no-underline">Open my plan</Link>
        <button className="btn btn-ghost" onClick={() => setState({ t: "setup" })}>Check something else</button>
      </div>
    </div>
  );
}
