import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LearnerProfile } from "@/components/learnos/Teacher";
import { EMPTY, classList } from "@/lib/learnos/model";

export const metadata: Metadata = { title: "Learner profile" };
export const generateStaticParams = () => classList(EMPTY).map((l) => ({ id: l.id }));

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!classList(EMPTY).some((l) => l.id === id)) notFound();
  return <LearnerProfile id={id} />;
}
