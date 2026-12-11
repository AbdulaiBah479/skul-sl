import Link from "next/link";
import Parent from "@/components/lis/Parent";

export const metadata = { title: "Parent summary" };

export default function Page() {
  return (
    <div>
      <p className="text-sm no-print"><Link href="/lis">← Learning Intelligence</Link></p>
      <h1 className="mt-1 mb-3 text-2xl font-extrabold no-print">Parent summary</h1>
      <Parent />
    </div>
  );
}
