import Link from "next/link";
import MapView from "@/components/lis/MapView";
import { CURRICULUM_VERSION, OBJECTIVES } from "@/content/lis";

export const metadata = { title: "Skills map" };

export default function Page() {
  return (
    <div>
      <p className="text-sm"><Link href="/lis">← Learning Intelligence</Link></p>
      <h1 className="mt-1 text-2xl font-extrabold">Skills map</h1>
      <p className="mt-1 text-sm text-muted">{OBJECTIVES.length} core skills in Maths, English, Science and Social Studies, each with what it builds on. Open any skill to practise it or start a rescue plan.</p>
      <p className="mt-2 rounded-xl bg-soft p-3 text-sm" role="note">
        <strong>Draft map ({CURRICULUM_VERSION}).</strong> The skills and their order were written to cover common foundations. Topics were compared with the MBSSE syllabus themes at strand level only. They are <strong>not yet fully aligned to the MBSSE and WAEC syllabuses</strong>, which can change, and no teacher has reviewed them. Treat the map as a learning aid. <Link href="/lis/about#sources">See the sources</Link>.
      </p>
      <div className="mt-3"><MapView /></div>
    </div>
  );
}
