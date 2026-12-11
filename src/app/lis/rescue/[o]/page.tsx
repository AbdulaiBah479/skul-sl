import Link from "next/link";
import { notFound } from "next/navigation";
import Rescue from "@/components/lis/Rescue";
import { OBJECTIVES, getObjective } from "@/content/lis";

export const dynamicParams = false;
export function generateStaticParams() {
  return OBJECTIVES.map((o) => ({ o: o.id }));
}
type P = { params: Promise<{ o: string }> };
export async function generateMetadata({ params }: P) {
  const { o } = await params;
  return { title: `Rescue plan: ${getObjective(o)?.title ?? ""}` };
}

export default async function Page({ params }: P) {
  const { o } = await params;
  if (!getObjective(o)) notFound();
  return (
    <div>
      <p className="text-sm"><Link href="/lis">← Learning Intelligence</Link></p>
      <h1 className="sr-only">Learning Rescue Protocol</h1>
      <div className="mt-2"><Rescue objId={o} /></div>
    </div>
  );
}
