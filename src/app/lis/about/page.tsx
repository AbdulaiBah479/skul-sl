import Link from "next/link";
import { CURRICULUM_VERSION, OBJECTIVES, STAGES } from "@/content/lis";

export const metadata = { title: "About the Learning Intelligence System" };


const MB = "https://mbsse.gov.sl/wp-content/uploads";
const SOURCE_GROUPS: { title: string; items: [string, string, string][] }[] = [
  { title: "Curriculum (Sierra Leone, MBSSE)", items: [
    ["Basic Education Curriculum Framework", `${MB}/2021/07/Basic-Education-Curriculum-Framework.pdf`, "Stages, outcomes, assessment."],
    ["Mathematics syllabuses, Class 1 to Form 3", `${MB}/2021/09/3.-Mathematics-Syllabuses.pdf`, "Used for the Maths strands."],
    ["Environmental Science, Class 1 to JSS 3", `${MB}/2021/09/4.-Science-Syllabus.pdf`, "Used for the Science topics."],
    ["Social Studies, Class 1 to Form 3", `${MB}/2021/09/2.-Social-Studies-Syllabuses.pdf`, "Used for the Social Studies topics."],
    ["ICT syllabuses", `${MB}/2021/09/18.-ICT-Syllabuses.pdf`, "Background for the digital-skills pathway."],
    ["National Senior Secondary Curriculum Framework", `${MB}/2022/06/National-Senior-Secondary-Curriculum-Framework.pdf`, "Streams and subjects at SSS."],
  ] },
  { title: "Careers, TVET and transition", items: [
    ["SSS addendum on technical and vocational streams", `${MB}/2023/09/SSS-Curriculum-Framework-Addendum-on-Tech-Voc-Education.pdf`, "Only about 15 to 20 schools offered technical subjects."],
    ["Diagnostic study of the TVET sector", `${MB}/2020/03/Diagnostic-Study-of-the-TVET-Sector-in-Sierra-Leoene.pdf`, "Strengths and gaps of TVET."],
    ["Why TVET has low status (Warwick, 2025)", "https://wrap.warwick.ac.uk/187100", "Interviews with young people."],
  ] },
  { title: "Evidence on learning technology in Sierra Leone", items: [
    ["Personalised EdTech in 20 primary schools (Frontiers in Education, 2023)", "https://doi.org/10.3389/feduc.2023.1069857", "A pilot in two districts. LIS has not repeated it."],
    ["EdTech Hub, Sierra Leone", "https://edtechhub.org/sierra-leone", "Projects and reports."],
    ["Districts of Teaching Excellence (EdTech Hub, 2025)", "https://docs.edtechhub.org/lib/DRFQRDJ9/download/HF4B334R/Beoku-Betts%20and%20Burgess%20-%202025%20-%20Districts%20of%20Teaching%20Excellence%20Sierra%20Leone.pdf", "Implementation lessons, not pupil outcomes."],
    ["Early-grade assessments and foundational learning (Brookings, 2022)", "https://www.brookings.edu/blog/education-plus-development/2022/09/26/early-grade-learning-assessments-spur-sierra-leone-to-strengthen-foundational-literacy-and-numeracy-skills/", "Context for the national foundational learning strategy."],
  ] },
  { title: "Exams (to confirm directly)", items: [
    ["WAEC Sierra Leone", "https://waecsl.org", "Official source for current WASSCE, BECE and NPSE requirements."],
    ["BECE English syllabus (Zenodo)", "https://zenodo.org/record/3745442", "An older programme document: check its date."],
  ] },
];

const LAYERS: [string, string][] = [
  ["Curriculum Intelligence", "Maps learning objectives, subjects, terms, topics and prerequisite knowledge from Nursery to SSS3."],
  ["Learner Intelligence", "Builds a learner profile from assessment and activity data, showing demonstrated strengths and areas needing support."],
  ["Learning Intelligence", "Teaches age-appropriate strategies such as active recall, spaced practice, self-explanation, planning and reflection."],
  ["Assessment Intelligence", "Uses check-ups, quizzes, projects, practice and mock exams to assess understanding and readiness."],
  ["Intervention Intelligence", "Recommends next steps: targeted lessons, remedial practice, revision, teacher support or additional assessment."],
];
const DIFF: [string, string][] = [
  ["Deliver content", "Connect content to learning objectives and prerequisite skills"],
  ["Track lesson completion", "Track demonstrated understanding and mastery"],
  ["Provide general practice", "Identify specific gaps and recommend targeted practice"],
  ["Prepare mainly near exams", "Build learning foundations and readiness over time"],
  ["Focus on student activity", "Support students, teachers and school-level intervention"],
];
const PHASES: [string, string][] = [
  ["1 · Discovery and curriculum validation", "Consult teachers, students, school leaders, parents and curriculum specialists. Map selected curriculum units and identify priority learning gaps."],
  ["2 · Prototype", "A lightweight student experience, baseline diagnostic, topic lessons and practice, a basic progress profile and a teacher review dashboard. (This app is at this stage.)"],
  ["3 · School pilot", "Pilot with a small cohort at partner schools. A practical start is one transition or exam class and one or two priority subjects, subject to school and partner agreement."],
  ["4 · Evaluate and improve", "Compare baseline and follow-up assessments, review retention and engagement, gather teacher and student feedback, and refine the intervention design."],
  ["5 · Expand responsibly", "Extend to more classes, subjects, digital skills and school partnerships based on evidence and operational capacity."],
];
const RISKS: [string, string, string][] = [
  ["Curriculum mismatch", "Use official curriculum references and review by qualified local educators; keep version numbers.", `The map is labelled ${CURRICULUM_VERSION} and says so on every page that shows it.`],
  ["Overpromising AI", "Start with validated rules and educator review; explain recommendations and keep humans in charge.", "Every recommendation is a written rule with a visible “Why”. The Rescue Protocol has no machine learning. The optional AI tutor is separate and labelled."],
  ["Student privacy", "Collect only necessary data, use consent and access controls, and set up child safeguarding and data governance.", "Progress stays on the learner's device. Nicknames only. Sharing is a choice, by code. No accounts, no server database, no tracking of children."],
  ["Digital exclusion", "Low-data materials, downloadable resources, school access and alternatives.", "Works offline after first visit, lessons are text, and the teacher view works from pasted codes or files."],
  ["Teacher workload", "Co-design with teachers and make dashboards concise and actionable.", "The dashboard lists reteach topics and learners who need a person first. It needs no set-up or accounts."],
  ["Content quality", "Subject specialists, editorial review, learner testing and a correction process.", "Content is original and unreviewed so far. A review checklist and an issue route are planned before any school pilot."],
];

export default function About() {
  return (
    <div className="grid gap-6">
      <div>
        <p className="text-sm"><Link href="/lis">← Learning Intelligence</Link></p>
        <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">Learning Intelligence System</h1>
        <p className="text-muted">A learner-centred educational ecosystem for Sierra Leone. Concept stage, built into Skul SL as a working prototype.</p>
      </div>

      <section aria-labelledby="sum"><h2 id="sum" className="text-xl font-bold">Executive summary</h2>
        <p className="mt-2">The Learning Intelligence System (LIS) is a learner-centred EdTech ecosystem designed to improve how students learn, how educators identify learning needs, and how schools respond to academic challenges. It supports learners from Nursery through Senior Secondary School, with structured curriculum pathways, foundational learning support, examination preparation, STEM experiences and progressive computer and digital skills.</p>
        <p className="mt-2">LIS goes beyond delivering lessons or practice questions. It connects curriculum, assessment, learner profiles, learning strategies and targeted interventions. Students should not only be taught content; they should be supported to understand, retain, apply and demonstrate what they have learned.</p>
      </section>

      <section aria-labelledby="prob"><h2 id="prob" className="text-xl font-bold">The problem</h2>
        <p className="mt-2">Persistent underperformance in public examinations is a visible symptom of deeper challenges in the learning journey.</p>
        <ul className="mt-2 list-disc pl-5">
          <li>Foundational gaps in literacy, numeracy and subject understanding build up over years.</li>
          <li>Many learners use passive study methods and have never been taught effective learning strategies.</li>
          <li>Curriculum resources, practice and exam preparation are fragmented across classes and subjects.</li>
          <li>Students often get support only after difficulties become serious.</li>
          <li>Access to devices, connectivity and quality digital resources is uneven.</li>
          <li>Academic learning and practical STEM, digital and career skills are not always connected in one continuous pathway.</li>
        </ul>
      </section>

      <section aria-labelledby="sol"><h2 id="sol" className="text-xl font-bold">The five intelligence layers</h2>
        <ul className="mt-2 grid gap-2">{LAYERS.map(([a, b]) => <li key={a} className="card p-3"><strong>{a}</strong><br /><span className="text-sm">{b}</span></li>)}</ul>
      </section>

      <section aria-labelledby="path"><h2 id="path" className="text-xl font-bold">Educational pathways</h2>
        <ul className="mt-2 grid gap-2">
          <li className="card p-3"><strong>Early childhood and primary (Nursery–Class 6).</strong> Foundational literacy and numeracy, language, mathematics, science and social learning, learning habits and digital awareness. <Link href="/lis/track/early">Nursery lessons</Link> · <Link href="/learn/primary">Primary lessons</Link></li>
          <li className="card p-3"><strong>Junior secondary (JSS1–3).</strong> Structured subjects, BECE-style practice, STEM projects, critical thinking, introductory coding and career exploration. <Link href="/learn/jss">JSS lessons</Link></li>
          <li className="card p-3"><strong>Senior secondary (SSS1–3).</strong> Subject pathways, WASSCE-style revision and mock-style practice, study planning and transition to higher education, TVET and work. <Link href="/learn/sss">SSS lessons</Link> · <Link href="/practice">Exam practice</Link></li>
          <li className="card p-3"><strong>Digital and practical skills (all levels).</strong> Digital awareness and keyboarding, office skills, coding, data skills, AI literacy, STEM projects, digital creativity and entrepreneurship. <Link href="/lis/track/skills">Skills pathway</Link></li>
          <li className="card p-3"><strong>Learning how to learn.</strong> Recall, spacing, self-explanation, planning and reflection. <Link href="/lis/habits">Study habits</Link></li>
        </ul>
        <p className="mt-2 rounded-xl bg-soft p-3 text-sm">Curriculum mapping and examination alignment must be verified against current official MBSSE and WAEC materials, including any ongoing curriculum or examination changes. LIS does not assume historical subject groupings or examination arrangements remain unchanged. The core skills map currently has {OBJECTIVES.length} skills in {STAGES.length} stages and is a draft ({CURRICULUM_VERSION}).</p>
        <div className="mt-3 rounded-xl border border-line p-3 text-sm">
          <h3 className="font-semibold">What the map was checked against</h3>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            <li>Maths, Class 1 to Form 3: the strands were compared with the MBSSE Basic Education Mathematics syllabus (effective December 2020). This was a strand-level check only, not a full line-by-line alignment.</li>
            <li>English, upper secondary: the grammar, reading and writing skills were compared with the MBSSE SSS1 English lesson plans (2020).</li>
            <li>Science (Environmental Science, Class 1 to JSS 3) and Social Studies (Class 1 to Form 3): topics follow the themes of the MBSSE outline syllabuses (2020). Again a theme-level check, not a line-by-line alignment.</li>
            <li>Not checked yet: the MBSSE basic-education English syllabus (not found online), the new Senior Secondary core Mathematics syllabus, the SSS science and social syllabuses, and current WAEC syllabuses. WASSCE 2026 is reported to run on both the old and new curricula, so this must be confirmed with MBSSE or WAEC.</li>
            <li>No teacher has reviewed the skills or the questions, and nothing has been tested with real learners. Treat every result as a guide for a teacher, not a grade.</li>
          </ul>
        </div>
      </section>

      <section aria-labelledby="lrp"><h2 id="lrp" className="text-xl font-bold">Signature innovation: the Learning Rescue Protocol</h2>
        <p className="mt-2">When a learner repeatedly struggles with a topic, LIS moves the learner and teacher through a structured cycle.</p>
        <ol className="mt-2 list-decimal pl-5">
          <li><strong>Detect</strong> a pattern of difficulty from assessment: two of the last three attempts under the mastery line, or a clear gap on the first check.</li>
          <li><strong>Diagnose</strong> likely prerequisite or conceptual gaps with focused questions on the skills underneath, to find the deepest missing step.</li>
          <li><strong>Teach</strong> with a targeted explanation, a worked example and guided practice, then say it back in your own words.</li>
          <li><strong>Reinforce</strong> with retrieval and spaced reviews 1, 3 and 7 days later.</li>
          <li><strong>Verify</strong> mastery with fresh questions that were kept back from practice. The mastery line is 2 out of 3.</li>
          <li><strong>Escalate</strong> to the teacher after two failed checks, or if the learner slips on a spaced review.</li>
        </ol>
        <p className="mt-2 text-sm">At prototype stage every recommendation is rules-based and explainable: a teacher can read exactly why a learner was told to do something. More adaptive or AI features should come only after validation, with safeguards and human oversight.</p>
      </section>

      <section aria-labelledby="who"><h2 id="who" className="text-xl font-bold">Users and beneficiaries</h2>
        <ul className="mt-2 list-disc pl-5">
          <li>Primary, junior secondary and senior secondary learners.</li>
          <li>Teachers and school leaders who need actionable information. <Link href="/lis/teacher">Teacher dashboard</Link></li>
          <li>Parents and caregivers who want clear, age-appropriate updates. <Link href="/lis/parent">Parent summary</Link></li>
          <li>Schools and education partners seeking structured learning support.</li>
          <li>Learners with limited connectivity or devices, through school-supported and offline-friendly approaches.</li>
        </ul>
      </section>

      <section aria-labelledby="diff"><h2 id="diff" className="text-xl font-bold">How LIS differs</h2>
        <p className="mt-2">LIS is not another video library, tutoring marketplace or past-paper repository. Its differentiator is the integration of a full learning pathway with learner diagnosis, learning-how-to-learn instruction, mastery assessment and timely intervention.</p>
        <div className="mt-2 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b border-line"><th className="p-2">Common digital learning</th><th className="p-2">LIS</th></tr></thead><tbody>{DIFF.map(([a, b]) => <tr key={a} className="border-b border-line"><td className="p-2">{a}</td><td className="p-2">{b}</td></tr>)}</tbody></table></div>
      </section>

      <section aria-labelledby="pilot"><h2 id="pilot" className="text-xl font-bold">Pilot and implementation plan</h2>
        <p className="mt-2">The vision is ambitious; the first pilot should be deliberately focused, to validate the learning model before wider expansion.</p>
        <ol className="mt-2 grid gap-2">{PHASES.map(([a, b]) => <li key={a} className="card p-3"><strong>{a}</strong><br /><span className="text-sm">{b}</span></li>)}</ol>
      </section>

      <section aria-labelledby="meas"><h2 id="meas" className="text-xl font-bold">Impact measurement</h2>
        <p className="mt-2">The pilot should set baselines and report transparently. These indicators are already measured in the app. See <Link href="/lis/impact">your measured progress</Link> and the class view in the <Link href="/lis/teacher">teacher dashboard</Link>.</p>
        <ul className="mt-2 list-disc pl-5">
          <li><strong>Learning gains:</strong> change between a baseline check-up and later check-ups on the same skills.</li>
          <li><strong>Mastery:</strong> the share of checked skills where the learner is secure.</li>
          <li><strong>Retention:</strong> performance on delayed reviews after the first teaching.</li>
          <li><strong>Learning habits:</strong> self-reported use of active recall, planning, revision and reflection.</li>
          <li><strong>Exam readiness:</strong> timed, syllabus-aligned practice. See <Link href="/practice">Exam practice</Link>.</li>
          <li><strong>Teacher usefulness:</strong> teacher-reported ability to find gaps and act. This needs a teacher survey in the pilot; the app cannot measure it alone.</li>
          <li><strong>Access and engagement:</strong> active days and the share of attempts made offline.</li>
        </ul>
        <p className="mt-2 rounded-xl bg-soft p-3 text-sm">No pass-rate or impact claim is made before evidence is collected. Examination outcomes depend on many factors, and LIS will not claim a causal effect without an appropriate evaluation design.</p>
      </section>

      <section aria-labelledby="sust"><h2 id="sust" className="text-xl font-bold">Sustainability and scale</h2>
        <p className="mt-2">Possible routes: school or institutional licensing, affordable family subscriptions, sponsored access for underserved learners, and partnerships with education organisations, foundations, employers and public-sector stakeholders. These must be tested with schools and families rather than assuming willingness to pay. Skul SL itself stays free for learners. Scale depends on curriculum quality, teacher adoption, content production, device and connectivity realities, safeguarding, data protection and a sustainable support model.</p>
      </section>

      <section id="sources" aria-labelledby="sources-h"><h2 id="sources-h" className="text-xl font-bold">Sources and evidence</h2>
        <p className="mt-2 text-sm text-muted">Documents used to shape the skills map and the pilot plan. A link here means the document was consulted, not that the map has been formally aligned to it.</p>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {SOURCE_GROUPS.map((g) => (
            <div key={g.title} className="card p-3">
              <h3 className="font-bold">{g.title}</h3>
              <ul className="mt-1 grid gap-1 text-sm">{g.items.map(([label, url, note]) => (
                <li key={url}><a href={url} target="_blank" rel="noopener noreferrer">{label}</a> <span className="text-muted">{note}</span></li>
              ))}</ul>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="risk"><h2 id="risk" className="text-xl font-bold">Risks and safeguards</h2>
        <div className="mt-2 overflow-x-auto"><table className="w-full text-left text-sm"><thead><tr className="border-b border-line"><th className="p-2">Risk</th><th className="p-2">Planned mitigation</th><th className="p-2">In this prototype</th></tr></thead><tbody>{RISKS.map(([a, b, c]) => <tr key={a} className="border-b border-line align-top"><th scope="row" className="p-2">{a}</th><td className="p-2">{b}</td><td className="p-2">{c}</td></tr>)}</tbody></table></div>
      </section>

      <section aria-labelledby="honest"><h2 id="honest" className="text-xl font-bold">What is built, and what is not</h2>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          <div className="card p-3"><h3 className="font-bold">Working today</h3><ul className="mt-1 list-disc pl-5 text-sm"><li>{OBJECTIVES.length}-skill prerequisite map for Maths and English, with 6 questions per skill</li><li>Baseline check-up that looks underneath hard skills</li><li>Full Learning Rescue Protocol with spaced reviews and escalation</li><li>Learner profile, explained recommendations and measured indicators</li><li>Teacher dashboard and parent note from shareable codes, no accounts</li><li>Nursery, digital skills, STEM, AI literacy, enterprise and study-habits lessons</li><li>Robotics, career exploration and after-school routes (university, TVET, work)</li><li>Timed practice papers, a weekly study plan, and a teacher usefulness form (all stored on the device)</li><li>Offline use on the learner&apos;s own device</li></ul></div>
          <div className="card p-3"><h3 className="font-bold">Not yet</h3><ul className="mt-1 list-disc pl-5 text-sm"><li>Official MBSSE and WAEC alignment and teacher review of the content</li><li>Subjects beyond Maths, English, Science and Social Studies in the diagnosed map, and the senior secondary (SSS) science and social syllabuses</li><li>Live school accounts and a shared database (a deliberate privacy choice for now)</li><li>Validated question difficulty from real learners</li><li>A school pilot, teacher survey and any evidence of effect</li></ul></div>
        </div>
      </section>

      <section aria-labelledby="vision"><h2 id="vision" className="text-xl font-bold">Vision</h2>
        <p className="mt-2">An education system where no learner is invisible, no learning gap goes unnoticed and every student receives the support needed to succeed. LIS aims to move education from measuring how much content was delivered to understanding how much each learner has mastered, and what support will help them take the next step.</p>
      </section>
    </div>
  );
}
