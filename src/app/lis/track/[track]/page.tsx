import Link from "next/link";
import { notFound } from "next/navigation";
import { BestScore } from "@/components/ProgressBadge";
import { TRACKS, getTrack } from "@/content/lis";

export const dynamicParams = false;
export function generateStaticParams() {
  return TRACKS.map((t) => ({ track: t.id }));
}
type P = { params: Promise<{ track: string }> };
export async function generateMetadata({ params }: P) {
  const { track } = await params;
  return { title: getTrack(track)?.title ?? "Pathway" };
}

export default async function Page({ params }: P) {
  const { track } = await params;
  const t = getTrack(track);
  if (!t) notFound();
  return (
    <div>
      <p className="text-sm"><Link href="/lis">← Learning Intelligence</Link></p>
      <h1 className="mt-1 text-2xl font-extrabold">{t.emoji} {t.title}</h1>
      <p className="mt-1 text-muted">{t.blurb}</p>
      {t.id === "early" && <p className="mt-2 rounded-xl bg-soft p-3 text-sm">These lessons are for a grown-up and a young child to read together. They were written for Skul SL and still need review by an early-years teacher.</p>}
      {t.subjects.map((s) => (
        <section key={s.id} className="mt-5" aria-labelledby={`s-${s.id}`}>
          <h2 id={`s-${s.id}`} className="text-lg font-bold">{s.emoji} {s.title}</h2>
          <ul className="mt-2 grid gap-2">
            {s.topics.map((tp) => (
              <li key={tp.id}>
                <Link href={`/lis/track/${t.id}/${s.id}/${tp.id}`} className="card flex items-center justify-between gap-2 p-3 no-underline hover:border-brand">
                  <span className="font-semibold">{tp.title}</span>
                  <BestScore k={`lis-${t.id}/${s.id}/${tp.id}`} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
