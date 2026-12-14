import type { Metadata } from "next";
import { Admin } from "@/components/learnos/Family";

export const metadata: Metadata = { title: "School overview" };

export default function Page() {
  return <Admin />;
}
