import type { Metadata } from "next";
import School from "@/components/learnos/School";

export const metadata: Metadata = { title: "School and library" };

export default function Page() {
  return <School />;
}
