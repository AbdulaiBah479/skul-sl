import type { Metadata } from "next";
import { AssessList } from "@/components/learnos/Assess";

export const metadata: Metadata = { title: "Assessments" };

export default function Page() {
  return <AssessList />;
}
