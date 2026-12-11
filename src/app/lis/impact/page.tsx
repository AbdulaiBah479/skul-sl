import Link from "next/link";
import Impact from "@/components/lis/Impact";

export const metadata = { title: "Measured progress" };

export default function Page() {
  return (
    <div>
      <p className="text-sm"><Link href="/lis">← Learning Intelligence</Link></p>
      <h1 className="mt-1 mb-3 text-2xl font-extrabold">Measured progress</h1>
      <Impact />
      <p className="mt-3 text-sm text-muted">No pass-rate or exam-result claim is made. Results in exams depend on many things. LIS reports only what it measures, and what it measures comes from the check-ups and reviews you do.</p>
    </div>
  );
}
