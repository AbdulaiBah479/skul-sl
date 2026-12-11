import Link from "next/link";
import ReportCard from "@/components/lis/ReportCard";

export const metadata = { title: "My learning report" };

export default function Page() {
  return (
    <div>
      <p className="text-sm no-print"><Link href="/lis/profile">← My profile</Link></p>
      <h1 className="mt-1 text-2xl font-extrabold no-print">My learning report</h1>
      <div className="mt-3"><ReportCard /></div>
    </div>
  );
}
