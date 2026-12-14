import type { Metadata } from "next";
import { TeacherHome } from "@/components/learnos/Teacher";

export const metadata: Metadata = { title: "Teacher dashboard" };

export default function Page() {
  return <TeacherHome />;
}
