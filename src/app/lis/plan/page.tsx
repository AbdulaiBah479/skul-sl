import Link from "next/link";
import Planner from "@/components/lis/Planner";

export const metadata = { title: "Study plan" };

export default function Page() {
  return (
    <div>
      <p className="text-sm"><Link href="/lis">← Learning Intelligence</Link></p>
      <h1 className="mt-1 text-2xl font-extrabold">Study plan</h1>
      <div className="mt-3"><Planner /></div>
    </div>
  );
}
