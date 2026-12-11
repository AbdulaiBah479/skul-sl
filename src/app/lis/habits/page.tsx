import Link from "next/link";
import Habits from "@/components/lis/Habits";
import { HABITS_TRACK } from "@/content/lis/habits";

export const metadata = { title: "Study habits" };

export default function Page() {
  return (
    <div>
      <p className="text-sm"><Link href="/lis">← Learning Intelligence</Link></p>
      <h1 className="mt-1 text-2xl font-extrabold">Study habits</h1>
      <p className="mt-1 text-sm text-muted">Learning how to learn is a skill. These five habits are backed by research. Learn them, then tick the ones you used today.</p>
      <ul className="mt-3 grid gap-2">
        {HABITS_TRACK.subjects[0].topics.map((t) => (
          <li key={t.id}><Link href={`/lis/track/habits/study-habits/${t.id}`} className="card block p-3 no-underline hover:border-brand font-semibold">{t.title}</Link></li>
        ))}
      </ul>
      <div className="mt-4"><Habits /></div>
    </div>
  );
}
