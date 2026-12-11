import Link from "next/link";
import SchoolAdmin from "@/components/lis/SchoolAdmin";

export const metadata = { title: "School space" };

export default function Page() {
  return (
    <div>
      <p className="text-sm"><Link href="/lis">← Learning Intelligence</Link></p>
      <h1 className="mt-1 text-2xl font-extrabold">School space</h1>
      <p className="mt-1 mb-3 text-sm text-muted">For school leaders and teachers. Everything here is stored on this device. Learners join with a code, so no accounts or learner data go to a server.</p>
      <p className="mb-3 text-sm"><Link href="/lis/head">Headteacher overview: all classes side by side</Link></p>
      <SchoolAdmin />
    </div>
  );
}
