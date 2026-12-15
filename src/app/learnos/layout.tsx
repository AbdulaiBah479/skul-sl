import type { Metadata } from "next";
import { Inter, Kalam } from "next/font/google";
import Shell from "@/components/learnos/Shell";
import "./learnos.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-los", display: "swap" });
// the teacher's handwriting
const hand = Kalam({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-hand", display: "swap" });

export const metadata: Metadata = {
  title: { default: "LearnOS — The Learning Operating System", template: "%s · LearnOS" },
  description: "No learner left behind. No learning gap left undiscovered. A prototype for Sierra Leone that finds the missing idea behind a learner's mistakes and helps them master it.",
};

export default function LearnOsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`los ${inter.variable} ${hand.variable}`}>
      <Shell>{children}</Shell>
    </div>
  );
}
