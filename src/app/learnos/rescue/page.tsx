import type { Metadata } from "next";
import Rescue from "@/components/learnos/Rescue";

export const metadata: Metadata = { title: "Learning Rescue Protocol" };

export default function Page() {
  return <Rescue />;
}
