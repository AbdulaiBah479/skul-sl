import Link from "next/link";
import { notFound } from "next/navigation";
import Practice from "@/components/lis/Practice";
import { OBJECTIVES, getObjective } from "@/content/lis";

export const dynamicParams = false;
export function generateStaticParams() {
  return OBJECTIVES.map((o) => ({ o: o.id }));
}
type P = { params: Promise<{ o: string }> };
export async function generateMetadata({ params }: P) {
  const { o } = await params;
  return { title: `Review: ${getObjective(o)?.title ?? ""}` };
}

export default async function Page({ params }: P) {
  const { o } = await params;
  if (!getObjective(o)) notFound();
  return (
    <div>
      <p className="text-sm"><Link href="/lis">← Learning Intelligence</Link></p>
      <h1 className="mt-1 mb-3 text-2xl font-extrabold">Review</h1>
      <Practice objId={o} mode="review" />
    </div>
  );
}
