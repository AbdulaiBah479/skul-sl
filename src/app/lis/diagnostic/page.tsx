import Link from "next/link";
import Diagnostic from "@/components/lis/Diagnostic";

export const metadata = { title: "Check-up" };

export default function Page() {
  return (
    <div>
      <p className="text-sm"><Link href="/lis">← Learning Intelligence</Link></p>
      <h1 className="mt-1 mb-3 text-2xl font-extrabold">Check-up</h1>
      <Diagnostic />
    </div>
  );
}
