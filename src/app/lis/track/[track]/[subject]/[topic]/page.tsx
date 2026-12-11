import Link from "next/link";
import { notFound } from "next/navigation";
import Lesson from "@/components/Lesson";
import Quiz from "@/components/Quiz";
import { allTrackTopics, trackTopic } from "@/content/lis";

export const dynamicParams = false;
export function generateStaticParams() {
  return allTrackTopics().map((x) => ({ track: x.track.id, subject: x.subject.id, topic: x.topic.id }));
}
type P = { params: Promise<{ track: string; subject: string; topic: string }> };
export async function generateMetadata({ params }: P) {
  const { track, subject, topic } = await params;
  return { title: trackTopic(track, subject, topic)?.topic.title ?? "Lesson" };
}

export default async function Page({ params }: P) {
  const { track, subject, topic } = await params;
  const r = trackTopic(track, subject, topic);
  if (!r) notFound();
  const flat = r.track.subjects.flatMap((s) => s.topics.map((t) => ({ s: s.id, t })));
  const i = flat.findIndex((x) => x.s === subject && x.t.id === topic);
  const next = flat[i + 1];
  return (
    <div>
      <p className="text-sm"><Link href={`/lis/track/${track}`}>← {r.track.title}</Link></p>
      <h1 className="mt-1 text-2xl font-extrabold leading-tight sm:text-3xl">{r.topic.title}</h1>
      <article className="card mt-3 p-5"><Lesson lines={r.topic.lesson} /></article>
      <h2 className="mt-6 mb-2 text-xl font-bold">Quiz</h2>
      <Quiz questions={r.topic.questions} scoreKey={`lis-${track}/${subject}/${topic}`} />
      {next && (
        <nav className="mt-6" aria-label="Next lesson">
          <Link href={`/lis/track/${track}/${next.s}/${next.t.id}`} className="btn no-underline">Next: {next.t.title} →</Link>
        </nav>
      )}
    </div>
  );
}
