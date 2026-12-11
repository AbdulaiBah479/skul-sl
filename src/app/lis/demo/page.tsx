import Link from "next/link";
import DemoControl from "@/components/lis/DemoControl";

export const metadata = { title: "Try the demo" };

export default function Page() {
  return (
    <div>
      <p className="text-sm"><Link href="/lis">← Learning Intelligence</Link></p>
      <h1 className="mt-1 text-2xl font-extrabold">Try the demo</h1>
      <p className="mt-2">Loads a made-up learner (Fatmata) with an open rescue plan, plus two made-up classes of six learners. You can then see the learner view, the teacher dashboard and the headteacher overview without typing anything.</p>
      <ul className="mt-2 list-disc pl-5 text-sm">
        <li>Everything stays on this device. Nothing is sent anywhere.</li>
        <li>No real children are shown. All names and results are invented.</li>
        <li>Turn demo mode off at any time to clear the sample data.</li>
      </ul>
      <div className="mt-4"><DemoControl /></div>
    </div>
  );
}
