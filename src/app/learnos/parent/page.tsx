import type { Metadata } from "next";
import { Parent } from "@/components/learnos/Family";

export const metadata: Metadata = { title: "Parent view" };

export default function Page() {
  return <Parent />;
}
