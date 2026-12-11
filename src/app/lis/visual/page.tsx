import Link from "next/link";
import VisualPractice from "@/components/lis/VisualPractice";

export const metadata = { title: "Picture and matching practice" };

export default function Page() {
  return (
    <div>
      <p className="text-sm"><Link href="/lis">← Learning Intelligence</Link></p>
      <h1 className="mt-1 text-2xl font-extrabold">Picture and matching practice</h1>
      <p className="mt-1 text-sm text-muted">Read fractions off a bar, find numbers on a number line and match words to their partners. Each set counts as practice on a skill in your map.</p>
      <div className="mt-3"><VisualPractice /></div>
    </div>
  );
}
