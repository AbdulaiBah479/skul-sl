"use client";
import Link from "next/link";
import { useState } from "react";
import { TOPICS } from "@/content/learnos/curriculum";
import { CONCEPTS } from "@/content/learnos/rescue";
import * as M from "@/lib/learnos/model";
import { update, useLearn } from "@/lib/learnos/store";
import { toast } from "@/lib/toast";
import LessonBody, { lessonText } from "./LessonBody";
import Quiz from "./Quiz";
import { Glyph, Pill, Skeleton, download, useMounted } from "./ui";

export default function TopicView({ id }: { id: string }) {
  const s = useLearn();
  const mounted = useMounted();
  const [round, setRound] = useState(0);
  const t = TOPICS.find((x) => x.id === id)!;
  if (!mounted) return <Skeleton />;
  const concept = t.concept ? CONCEPTS[t.concept] : null;
  const questions = concept ? concept.lesson.checks : (t.notes?.try ?? []);
  const notes = concept ? lessonText(t.name, concept.lesson) : t.notes ? `LearnOS lesson notes: ${t.name}\n\n${t.notes.idea}\n\nExample: ${t.notes.example}\n\nThese notes have not yet been reviewed by a teacher.` : "";
  const retry = () => {
    update((v) => ({ ...v, answers: Object.fromEntries(Object.entries(v.answers).filter(([k]) => !questions.some((q) => q.id === k))) }));
    setRound(round + 1);
  };

  return (
    <div className="stack">
      <Link href="/learnos/curriculum" className="small">← Curriculum</Link>
      <div className="row between">
        <div>
          <h1>{t.name}</h1>
          <p className="muted">{t.objective}</p>
        </div>
        <Pill status={M.topicStatus(s, t)} />
      </div>
      {!concept && !t.notes ? (
        <p className="card">The lesson for this topic is coming soon.</p>
      ) : (
        <>
          {concept ? (
            <LessonBody lesson={concept.lesson} />
          ) : (
            <section className="card">
              <p className="eyebrow">Simple explanation</p>
              <p style={{ margin: "6px 0 12px" }}>{t.notes!.idea}</p>
              <p className="note"><strong>Example:</strong> {t.notes!.example}</p>
            </section>
          )}
          <h2>Knowledge check</h2>
          <Quiz
            key={`${id}-${round}`}
            questions={questions}
            answers={s.answers}
            doneLabel="Finish"
            onDone={() => {
              update((v) => ({ ...v, notesRead: [...new Set([...v.notesRead, id])] }));
              toast("Saved to your progress.");
            }}
          />
          <div className="row">
            <button className="btn ghost" onClick={retry}>Answer again</button>
            <button className="btn ghost" onClick={() => { download(`learnos-${id}-notes.txt`, notes); toast("Lesson notes downloaded."); }}><Glyph name="download" /> Download notes</button>
            {concept && <Link className="btn" href="/learnos/rescue">Go to Learning Rescue</Link>}
          </div>
        </>
      )}
    </div>
  );
}
