import { mc, short, tf, type ConceptId, type Question } from "./types";

/*
 * JSS3 demonstration map. This is our own draft mapping of topics and prerequisites.
 * It has NOT been approved by MBSSE and still has to be validated against current MBSSE materials.
 */
export type SubjectId = "maths" | "english";
export type SampleStatus = "mastered" | "developing" | "support" | "new";

export interface Topic {
  id: string;
  subject: SubjectId;
  name: string;
  objective: string;
  needs: string[];
  /** A topic backed by a rescue concept takes its live status from the learner's own answers. */
  concept?: ConceptId;
  /** Starting status for the sample learner. */
  sample: SampleStatus;
  notes?: { idea: string; example: string; try: Question[] };
  earlier?: boolean;
}

export const SUBJECTS: { id: SubjectId; name: string }[] = [
  { id: "maths", name: "Mathematics" },
  { id: "english", name: "English Language" },
];

export const TOPICS: Topic[] = [
  { id: "fractions", subject: "maths", name: "Fractions", objective: "Add, subtract and take fractions of amounts.", needs: [], concept: "fractions", sample: "new", earlier: true },
  { id: "decimals", subject: "maths", name: "Decimals and percentages", objective: "Move between fractions, decimals and percentages.", needs: ["Fractions"], sample: "developing", earlier: true,
    notes: { idea: "A decimal is another way to write a fraction of 10, 100 and so on. A percentage is a fraction of 100.", example: "1/4 = 0.25 = 25%.", try: [
      short("t-dec1", "Write 3/10 as a decimal.", ["0.3", ".3"], "Three tenths is 0.3."),
      mc("t-dec2", "What is 50% of 84?", ["34", "42", "50", "168"], 1, "50% is one half, and half of 84 is 42."),
    ] } },
  { id: "negatives", subject: "maths", name: "Negative numbers", objective: "Order and calculate with numbers below zero.", needs: [], concept: "negatives", sample: "new", earlier: true },
  { id: "order", subject: "maths", name: "Order of operations", objective: "Work out sums with several operations in the agreed order.", needs: ["Negative numbers"], concept: "order", sample: "new", earlier: true },
  { id: "equations", subject: "maths", name: "Basic equations", objective: "Solve one-step equations by keeping both sides equal.", needs: ["Order of operations", "Negative numbers"], concept: "equations", sample: "new", earlier: true },
  { id: "algebra", subject: "maths", name: "Algebraic expressions and equations", objective: "Simplify expressions and solve two-step equations.", needs: ["Fractions", "Negative numbers", "Order of operations", "Basic equations"], concept: "algebra", sample: "support" },
  { id: "ratio", subject: "maths", name: "Ratio and proportion", objective: "Share quantities in a given ratio.", needs: ["Fractions"], sample: "developing",
    notes: { idea: "A ratio compares parts. To share in a ratio, add the parts, find one part, then multiply.", example: "Share Le 20 in the ratio 2 : 3. There are 5 parts of Le 4 each, so the shares are Le 8 and Le 12.", try: [
      mc("t-rat1", "Share 30 oranges in the ratio 1 : 2. How many is the larger share?", ["10", "20", "15", "25"], 1, "3 parts of 10 each. The larger share is 2 parts: 20."),
      tf("t-rat2", "True or false: 4 : 6 is the same ratio as 2 : 3.", true, "Divide both numbers by 2."),
    ] } },
  { id: "geometry", subject: "maths", name: "Angles and triangles", objective: "Find missing angles on lines and in triangles.", needs: ["Basic equations"], sample: "mastered",
    notes: { idea: "Angles on a straight line add to 180°. The three angles of a triangle also add to 180°.", example: "If two angles of a triangle are 60° and 70°, the third is 50°.", try: [
      short("t-geo1", "A triangle has angles of 90° and 35°. What is the third angle, in degrees?", ["55", "55°"], "180 − 90 − 35 = 55."),
    ] } },
  { id: "statistics", subject: "maths", name: "Data and averages", objective: "Find the mean, median and mode of a small data set.", needs: ["Fractions", "Order of operations"], sample: "new" },

  { id: "agreement", subject: "english", name: "Subject and verb agreement", objective: "Choose the verb form that matches the subject.", needs: ["Parts of speech"], sample: "developing",
    notes: { idea: "A singular subject takes a singular verb. A plural subject takes a plural verb.", example: "The girl walks to school. The girls walk to school.", try: [
      mc("t-agr1", "Each of the boys ___ a book.", ["have", "has", "are having", "were"], 1, "“Each” is singular, so the verb is “has”."),
      tf("t-agr2", "True or false: “The news are good” is correct.", false, "“News” takes a singular verb: the news is good."),
    ] } },
  { id: "tenses", subject: "english", name: "Tenses", objective: "Use past, present and future tenses correctly in context.", needs: ["Subject and verb agreement"], sample: "mastered",
    notes: { idea: "The tense of a verb shows when something happens. Keep the same tense unless the time changes.", example: "Yesterday she went to the market. Tomorrow she will go again.", try: [
      mc("t-ten1", "By the time we arrived, the lesson ___.", ["starts", "had started", "will start", "is starting"], 1, "It happened before another past action, so use the past perfect."),
    ] } },
  { id: "comprehension", subject: "english", name: "Reading comprehension", objective: "Identify the main idea and supporting details of a passage.", needs: ["Vocabulary"], sample: "support",
    notes: { idea: "The main idea is what the whole passage is mostly about. Details support it.", example: "“The rains came early. Farmers planted rice sooner, and the streams filled.” Main idea: the early rains changed the season's work.", try: [
      mc("t-com1", "“Sia sweeps the compound, fetches water and reads to her brother before school.” What is the main idea?", ["Sia has a brother", "Sia does a lot before school", "Water is far away", "Reading is difficult"], 1, "All three details support how busy her morning is."),
    ] } },
  { id: "punctuation", subject: "english", name: "Punctuation", objective: "Use capital letters, commas, full stops and apostrophes.", needs: [], sample: "mastered" },
  { id: "essay", subject: "english", name: "Essay writing", objective: "Plan an essay with an introduction, body paragraphs and a conclusion.", needs: ["Punctuation", "Tenses"], sample: "new" },
];

export const LEVELS = [
  { id: "nursery", name: "Nursery and pre-primary", classes: ["Nursery 1 to 3"] },
  { id: "primary", name: "Primary", classes: ["Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6"] },
  { id: "jss", name: "Junior Secondary", classes: ["JSS1", "JSS2", "JSS3"] },
  { id: "sss", name: "Senior Secondary", classes: ["SSS1", "SSS2", "SSS3"] },
];

/** How one idea leans on an earlier one, across school years (indicative placement). */
export const PATHWAY = [
  { name: "Fractions", year: "Class 4–6", concept: "fractions" as ConceptId },
  { name: "Decimals", year: "Class 5 – JSS1", topic: "decimals" },
  { name: "Negative numbers", year: "JSS1", concept: "negatives" as ConceptId },
  { name: "Basic equations", year: "JSS2", concept: "equations" as ConceptId },
  { name: "Algebra", year: "JSS3", concept: "algebra" as ConceptId },
];

export interface Assessment { id: string; subject: SubjectId; title: string; when: string; minutes: number; questions: Question[] }

export const ASSESSMENTS: Assessment[] = [
  { id: "maths-check", subject: "maths", title: "Mathematics mixed check", when: "Friday (sample)", minutes: 6, questions: [
    mc("as-m1", "What is 25% of 60?", ["12", "15", "25", "35"], 1, "25% is one quarter, and a quarter of 60 is 15."),
    tf("as-m2", "True or false: −1 is greater than −10.", true, "−1 is further right on the number line."),
    short("as-m3", "Solve x + 8 = 20. Type the value of x.", ["12", "x=12"], "Subtract 8 from both sides."),
    mc("as-m4", "Simplify: 9k − 4k", ["5", "5k", "13k", "36k"], 1, "Nine k take away four k is five k."),
    short("as-m5", "What is 1/2 + 1/3? Write it like a/b.", ["5/6"], "3/6 + 2/6 = 5/6."),
  ] },
  { id: "english-check", subject: "english", title: "English grammar check", when: "Next Tuesday (sample)", minutes: 5, questions: [
    mc("as-e1", "Neither of the answers ___ correct.", ["are", "is", "were", "have been"], 1, "“Neither” is singular."),
    tf("as-e2", "True or false: “Its raining” is written correctly.", false, "It should be “It’s raining”, short for “it is”."),
    short("as-e3", "Write the past tense of “teach”.", ["taught"], "Teach, taught, taught."),
    mc("as-e4", "Choose the correct sentence.", ["The pupils was quiet.", "The pupils were quiet.", "The pupil were quiet.", "The pupils is quiet."], 1, "A plural subject takes “were”."),
  ] },
];
