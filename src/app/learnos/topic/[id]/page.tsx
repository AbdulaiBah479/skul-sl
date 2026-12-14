import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TopicView from "@/components/learnos/TopicView";
import { TOPICS } from "@/content/learnos/curriculum";

export const generateStaticParams = () => TOPICS.map((t) => ({ id: t.id }));

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: TOPICS.find((t) => t.id === id)?.name ?? "Topic" };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!TOPICS.some((t) => t.id === id)) notFound();
  return <TopicView id={id} />;
}
