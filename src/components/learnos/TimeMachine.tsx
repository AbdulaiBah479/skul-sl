"use client";
import { useState } from "react";
import { CONCEPTS } from "@/content/learnos/rescue";
import type { ConceptId } from "@/content/learnos/types";
import * as M from "@/lib/learnos/model";

/** Newest first: the rewind walks from today's class back to the earliest idea. Class placement is indicative. */
const STOPS: { concept: ConceptId; year: string; name: string }[] = [
  { concept: "algebra", year: "JSS3, today", name: "Algebra" },
  { concept: "equations", year: "JSS2", name: "Basic equations" },
  { concept: "order", year: "JSS1", name: "Order of operations" },
  { concept: "negatives", year: "JSS1", name: "Negative numbers" },
  { concept: "fractions", year: "Class 4 to 6", name: "Fractions" },
];

export default function TimeMachine({ s }: { s: M.State }) {
  const [run, setRun] = useState(0);
  // the earliest class where the answers point to a weakness
  const origin = [...STOPS].reverse().find((x) => x.concept !== "algebra" && M.finding(s, x.concept) !== "secure");
  return (
    <section className="card" aria-labelledby="tm-h">
      <div className="row between">
        <div>
          <p className="eyebrow">Gap time machine</p>
          <h2 id="tm-h">{origin ? `Rewinding to where it may have started: ${origin.year}` : "Rewinding found no weak earlier idea"}</h2>
        </div>
        <button className="btn ghost no-print" onClick={() => setRun(run + 1)}>Replay</button>
      </div>
      <ol className="tm" key={run}>
        {STOPS.map((x, i) => {
          const f = x.concept === "algebra" ? "gap" : M.finding(s, x.concept);
          const isOrigin = origin?.concept === x.concept;
          return (
            <li key={x.concept} className={`${f} ${isOrigin ? "origin" : ""}`} style={{ animationDelay: `${0.25 + i * 0.55}s` }}>
              <span className="tm-year">{x.year}</span>
              <span className="tm-name">{x.name}</span>
              <span className="tm-mark">
                {x.concept === "algebra" ? "✗ going wrong" : f === "secure" ? "✓ 2 of 2 right" : `✗ ${M.score(s, CONCEPTS[x.concept].diagnostic)} of 2 right`}
              </span>
              {isOrigin && <span className="hand tm-note">Start here!</span>}
            </li>
          );
        })}
      </ol>
      <p className="small muted">A few answers give a lead, not proof. Class placement is indicative.</p>
    </section>
  );
}
