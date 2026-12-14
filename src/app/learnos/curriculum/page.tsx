import type { Metadata } from "next";
import Curriculum from "@/components/learnos/Curriculum";

export const metadata: Metadata = { title: "Curriculum explorer" };

export default function Page() {
  return <Curriculum />;
}
