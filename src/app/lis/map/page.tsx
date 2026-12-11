import Link from "next/link";
import MapView from "@/components/lis/MapView";
import { CURRICULUM_VERSION, OBJECTIVES } from "@/content/lis";

export const metadata = { title: "Skills map" };

export default function Page() {
  return (
    <div>
      <p className="text-sm"><Link href="/lis">← Learning Intelligence</Link></p>
      <h1 className="mt-1 text-2xl font-extrabold">Skills map</h1>
      <p className="mt-1 text-sm text-muted">{OBJECTIVES.length} core skills in Maths and English, from Nursery to SSS3, each with what it builds on. Open any skill to practise it or start a rescue plan.</p>
      <p className="mt-2 rounded-xl bg-soft p-3 text-sm" role="note">
        <strong>Draft map ({CURRICULUM_VERSION}).</strong> The skills and their order were written to cover common foundations. They have <strong>not yet been checked against the current MBSSE and WAEC syllabuses</strong>, which can change. Treat it as a learning aid until a qualified teacher has reviewed it.
      </p>
      <div className="mt-3"><MapView /></div>
    </div>
  );
}
