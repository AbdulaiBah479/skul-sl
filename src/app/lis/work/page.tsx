import Link from "next/link";
import MyWork from "@/components/lis/MyWork";

export const metadata = { title: "My work" };

export default function Page() {
  return (
    <div>
      <p className="text-sm"><Link href="/lis">← Learning Intelligence</Link></p>
      <h1 className="mt-1 mb-3 text-2xl font-extrabold">My school work</h1>
      <MyWork />
    </div>
  );
}
