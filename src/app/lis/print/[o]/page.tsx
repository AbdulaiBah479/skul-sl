import Link from "next/link";
import { notFound } from "next/navigation";
import PrintButton from "@/components/lis/PrintButton";
import { OBJECTIVES, STAGES, getObjective, CURRICULUM_VERSION } from "@/content/lis";

export const dynamicParams = false;
export function generateStaticParams() {
  return OBJECTIVES.map((o) => ({ o: o.id }));
}
type P = { params: Promise<{ o: string }> };
export async function generateMetadata({ params }: P) {
  const { o } = await params;
  return { title: `Worksheet: ${getObjective(o)?.title ?? ""}` };
}

/** A printable worksheet for teachers with no projector or devices: the six questions, space to write, and an answer key on its own page. */
export default async function Page({ params }: P) {
  const { o } = await params;
  const obj = getObjective(o);
  if (!obj) notFound();
  const stage = STAGES.find((s) => s.id === obj.stage);
  return (
    <div className="worksheet">
      <p className="no-print text-sm"><Link href="/lis/map">← Skills map</Link></p>
      <div className="no-print mt-2 flex flex-wrap items-center gap-2"><PrintButton label="Print worksheet" /><span className="text-sm text-muted">Page 1 is for learners. Page 2 is the answer key for the teacher.</span></div>
      <h1 className="mt-4 text-2xl font-extrabold">{obj.title}</h1>
      <p className="text-sm">{stage?.classes} · Name: ______________________ Class: ________ Date: __________</p>
      <p className="mt-1 text-sm"><strong>I can:</strong> {obj.can}</p>
      <ol className="mt-4 grid gap-4">
        {obj.items.map((it, i) => (
          <li key={i} className="break-inside-avoid">
            <p className="font-semibold">{it.q}</p>
            <ul className="mt-1 grid grid-cols-2 gap-x-4 text-sm">{it.options.map((op, k) => <li key={k}>☐ {"ABCD"[k]}. {op}</li>)}</ul>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm">Score: ______ / {obj.items.length}</p>
      <section className="mt-8 break-before-page">
        <h2 className="text-xl font-extrabold">Answer key: {obj.title}</h2>
        <ol className="mt-2 grid gap-2 text-sm">{obj.items.map((it, i) => <li key={i}><strong>{"ABCD"[it.answer]}. {it.options[it.answer]}</strong>. {it.why}</li>)}</ol>
        <h3 className="mt-4 font-bold">Teaching points</h3>
        <ul className="list-disc pl-5 text-sm">{obj.teach.map((t, i) => <li key={i}>{t}</li>)}</ul>
        <p className="mt-4 text-xs text-muted">Skul SL Learning Intelligence · skills map {CURRICULUM_VERSION}: a draft, not yet reviewed by a teacher.</p>
      </section>
    </div>
  );
}
