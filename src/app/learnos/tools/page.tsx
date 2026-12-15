import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "AI tutor and all tools" };

const TOOLS = [
  ["/tutor", "AI tutor", "Ask a question. Needs internet and the school's AI key to be switched on."],
  ["/lis", "Learning Intelligence System", "Skills map across four subjects, check-ups and rescue plans."],
  ["/lis/visual", "Picture practice", "Fraction bars, number lines, matching and ordering."],
  ["/lis/mock", "Timed practice papers", "Practise under exam time."],
  ["/lis/plan", "Study planner", "A weekly revision list from your own results."],
  ["/learn", "Lessons", "Open textbooks and subjects."],
  ["/practice", "Practice", "Quizzes across subjects."],
  ["/flashcards", "Flashcards", "Spaced revision cards."],
  ["/tools", "Study tools", "WASSCE calculator, timer, planner and more."],
  ["/library", "Textbook library", "Free books and resources."],
  ["/learnos/school", "School notes", "Upload and download class notes."],
  ["/", "Skul SL home", "Back to the full learning app."],
];

export default function Page() {
  return (
    <div className="stack">
      <div>
        <h1>AI tutor and all tools</h1>
        <p className="muted">Everything on the platform, in one place.</p>
      </div>
      <div className="grid g3">
        {TOOLS.map(([href, name, what]) => (
          <Link key={href} href={href} className="card">
            <h2>{name}</h2>
            <p className="small muted" style={{ marginTop: 6 }}>{what}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
