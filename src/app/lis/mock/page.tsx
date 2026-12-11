import Link from "next/link";
import Mock from "@/components/lis/Mock";

export const metadata = { title: "Timed practice paper" };

export default function Page() {
  return (
    <div>
      <p className="text-sm"><Link href="/lis">← Learning Intelligence</Link></p>
      <h1 className="mt-1 text-2xl font-extrabold">Timed practice paper</h1>
      <div className="mt-3"><Mock /></div>
    </div>
  );
}
