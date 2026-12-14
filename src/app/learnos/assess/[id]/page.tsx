import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AssessRun } from "@/components/learnos/Assess";
import { ASSESSMENTS } from "@/content/learnos/curriculum";

export const generateStaticParams = () => ASSESSMENTS.map((a) => ({ id: a.id }));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: ASSESSMENTS.find((a) => a.id === id)?.title ?? "Assessment" };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!ASSESSMENTS.some((a) => a.id === id)) notFound();
  return <AssessRun id={id} />;
}
