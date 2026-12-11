import Link from "next/link";
import Teacher from "@/components/lis/Teacher";

export const metadata = { title: "Teacher dashboard" };

export default function Page() {
  return (
    <div>
      <p className="text-sm"><Link href="/lis">← Learning Intelligence</Link></p>
      <h1 className="mt-1 mb-3 text-2xl font-extrabold">Teacher dashboard</h1>
      <Teacher />
    </div>
  );
}
