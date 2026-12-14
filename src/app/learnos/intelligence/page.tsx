import type { Metadata } from "next";
import Intelligence from "@/components/learnos/Intelligence";

export const metadata: Metadata = { title: "Learning intelligence" };

export default function Page() {
  return <Intelligence />;
}
