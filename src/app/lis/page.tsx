import Link from "next/link";
import LisHome from "@/components/lis/LisHome";
import { OBJECTIVES, TRACKS } from "@/content/lis";

export const metadata = { title: "Learning Intelligence System" };

const LAYERS: [string, string, string][] = [
  ["Curriculum Intelligence", "A map of skills from Nursery to SSS3 with what each one builds on.", "/lis/map"],
  ["Learner Intelligence", "Your profile: what is secure, what is getting there, what needs support.", "/lis/profile"],
  ["Learning Intelligence", "Study habits that work: recall, spacing, explaining, planning, reflecting.", "/lis/habits"],
  ["Assessment Intelligence", "Check-ups, fresh mastery checks and delayed reviews, not just lesson completion.", "/lis/diagnostic"],
  ["Intervention Intelligence", "The Learning Rescue Protocol: find the gap, fix it, prove it, keep it.", "/lis/map"],
];

export default function Lis() {
  return (
    <div className="grid gap-5">
      <section className="hero p-5 sm:p-7">
        <p className="text-sm font-semibold opacity-90">Understand every learner. Unlock every potential.</p>
        <h1 className="mt-1 text-[1.75rem] font-extrabold leading-tight sm:text-4xl">Learning Intelligence System</h1>
        <p className="mt-2 max-w-xl opacity-95">
          Skul SL does more than give you lessons. It finds the exact gap in what you know, helps you fix it, checks you really have it, and tells your teacher when you need a person.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link href="/lis/diagnostic" className="btn !bg-white !text-[#14231a] no-underline">Take the check-up</Link>
          <Link href="/lis/about" className="btn btn-ghost !border-white/60 !text-white no-underline">How it works</Link>
        </div>
      </section>

      <LisHome />

      <section aria-labelledby="layers-h">
        <h2 id="layers-h" className="mb-2 text-lg font-bold">Five layers, one system</h2>
        <ul className="grid gap-2">
          {LAYERS.map(([t, d, h], i) => (
            <li key={t}>
              <Link href={h} className="card flex items-start gap-3 p-3 no-underline hover:border-brand">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand font-bold text-brand-ink" aria-hidden>{i + 1}</span>
                <span><span className="block font-bold">{t}</span><span className="block text-sm text-muted">{d}</span></span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="paths-h">
        <h2 id="paths-h" className="mb-2 text-lg font-bold">Pathways</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          <li><Link href="/lis/map" className="card block h-full p-4 no-underline hover:border-brand"><span className="text-2xl" aria-hidden>🗺️</span><span className="block font-bold">Core skills map</span><span className="block text-sm text-muted">{OBJECTIVES.length} skills in Maths, English, Science and Social Studies (draft map)</span></Link></li>
          {TRACKS.map((t) => (
            <li key={t.id}><Link href={`/lis/track/${t.id}`} className="card block h-full p-4 no-underline hover:border-brand"><span className="text-2xl" aria-hidden>{t.emoji}</span><span className="block font-bold">{t.title}</span><span className="block text-sm text-muted">{t.blurb}</span></Link></li>
          ))}
          <li><Link href="/learn" className="card block h-full p-4 no-underline hover:border-brand"><span className="text-2xl" aria-hidden>📚</span><span className="block font-bold">Full lessons</span><span className="block text-sm text-muted">Primary, JSS, SSS, Technical and University lessons and quizzes</span></Link></li>
        </ul>
      </section>

      <section aria-labelledby="who-h">
        <h2 id="who-h" className="mb-2 text-lg font-bold">For teachers and parents</h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          <li><Link href="/lis/teacher" className="card block p-4 no-underline hover:border-brand"><span className="text-2xl" aria-hidden>🧑‍🏫</span><span className="block font-bold">Teacher dashboard</span><span className="block text-sm text-muted">See class gaps, who needs help and what to reteach. No accounts needed.</span></Link></li>
          <li><Link href="/lis/parent" className="card block p-4 no-underline hover:border-brand"><span className="text-2xl" aria-hidden>👪</span><span className="block font-bold">Parent summary</span><span className="block text-sm text-muted">Plain-language progress and how to help at home.</span></Link></li>
          <li><Link href="/lis/impact" className="card block p-4 no-underline hover:border-brand"><span className="text-2xl" aria-hidden>📈</span><span className="block font-bold">Measured progress</span><span className="block text-sm text-muted">Learning gains, mastery, retention and habits, reported honestly.</span></Link></li>
        </ul>
      </section>
    </div>
  );
}
