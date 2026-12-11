import Link from "next/link";
import Head from "@/components/lis/Head";

export const metadata = { title: "Headteacher overview" };

export default function Page() {
  return (
    <div>
      <p className="text-sm"><Link href="/lis/school">← For schools</Link></p>
      <h1 className="mt-1 text-2xl font-extrabold">Headteacher overview</h1>
      <p className="mt-1 text-sm text-muted">All the classes whose progress codes are on this device, side by side. Learners use nicknames only.</p>
      <div className="mt-3"><Head /></div>
    </div>
  );
}
