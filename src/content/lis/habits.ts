import type { Question } from "../types";
import type { Track } from "./types";

const q = (text: string, options: string[], answer: number, why: string): Question => ({ q: text, options, answer, why });

/** Learning-how-to-learn: evidence-based study strategies, written for learners from about Class 4 upwards. */
export const HABITS_TRACK: Track = {
  id: "habits",
  title: "Learn how to learn",
  blurb: "Five study habits that research shows work: recall, spacing, explaining, planning and reflecting.",
  emoji: "🧠",
  subjects: [
    {
      id: "study-habits", title: "Study habits", emoji: "🧠",
      topics: [
        {
          id: "active-recall", title: "Active recall: test yourself",
          lesson: [
            "Reading your notes again and again feels easy, but it is a weak way to learn. Trying to REMEMBER is much stronger.",
            "## How to do it",
            "- Close the book. Write or say everything you can remember about the topic.",
            "- Then open the book and check. Fix what you missed.",
            "- Turn headings into questions and answer them from memory.",
            "- Use flashcards: question on one side, answer on the other.",
            "## Why it works",
            "- Pulling an idea out of your memory makes the memory stronger. It also shows you honestly what you do not know yet.",
            "## For younger learners",
            "- After a lesson, tell a grown-up three things you learned without looking at the book.",
          ],
          questions: [
            q("Which is the strongest way to study?", ["read the page five times", "close the book and write what you remember", "copy the notes neatly", "highlight everything"], 1, "Retrieving from memory builds stronger memory than re-reading."),
            q("Why does testing yourself help?", ["it is quicker to forget", "it strengthens memory and shows what you do not know", "it makes the teacher happy", "it replaces sleep"], 1, "Recall strengthens memory and reveals gaps."),
            q("What should you do AFTER you try to remember?", ["throw the notes away", "check your notes and fix what you missed", "stop studying", "memorise only what you got right"], 1, "Checking gives feedback."),
            q("Which is an example of active recall?", ["listening to music", "using flashcards", "re-reading the textbook", "tidying your desk"], 1, "Flashcards make you retrieve the answer."),
            q("Re-reading your notes many times usually feels", ["hard but works well", "easy but helps less than it seems", "impossible", "painful"], 1, "It feels easy, which is why we are fooled into thinking we know it."),
          ],
        },
        {
          id: "spaced-practice", title: "Spaced practice: little and often",
          lesson: [
            "Studying a topic once for four hours is much less effective than four sessions of one hour on different days.",
            "## The forgetting curve",
            "- We forget fast at first. A short review just before you forget makes the memory last longer each time.",
            "## How to do it",
            "- Review a new topic after 1 day, then 3 days, then 7 days, then 2 weeks.",
            "- Mix older topics into your practice (interleaving), not only today's topic.",
            "- Start revising for exams weeks ahead, not the night before.",
            "## In Skul SL",
            "- Flashcards and rescue-plan reviews use this schedule for you.",
          ],
          questions: [
            q("Which plan helps you remember longest?", ["4 hours in one night", "1 hour on 4 different days", "none, just hope", "studying only the easiest topic"], 1, "Spreading practice over days beats cramming."),
            q("When should you review a new topic first?", ["after a year", "after about a day", "never", "in the exam room"], 1, "A review after a day catches early forgetting."),
            q("What is interleaving?", ["mixing different topics in your practice", "studying one topic for hours", "sleeping while studying", "copying"], 0, "Mixing topics improves your ability to choose the right method."),
            q("Why is cramming the night before weak?", ["the memory fades quickly", "it is too short", "it is illegal", "teachers dislike it"], 0, "Memories from cramming fade fast."),
            q("A good gap schedule for reviews is", ["1 day, 3 days, 7 days", "all in one hour", "once a year", "never"], 0, "Growing gaps strengthen memory."),
          ],
        },
        {
          id: "self-explanation", title: "Explain it to yourself and others",
          lesson: [
            "If you can explain an idea in your own words, you probably understand it. If you cannot, you have found something to learn.",
            "## How to do it",
            "- After reading a step, ask: why is this true? how does it connect to what I already know?",
            "- Explain a worked example aloud, step by step, saying WHY each step is done.",
            "- Teach a friend or a younger sibling. Use simple words and examples.",
            "## If you get stuck",
            "- The place where your explanation breaks down is the thing to study next.",
          ],
          questions: [
            q("What does explaining an idea in your own words show?", ["whether you really understand it", "how fast you read", "your handwriting", "nothing"], 0, "Explaining reveals understanding."),
            q("A good self-explanation question is", ["why is this step true?", "what colour is the page?", "how many pages are left?", "who wrote this?"], 0, "'Why' questions build understanding."),
            q("If you cannot explain a step, you should", ["pretend you can", "study that step more", "skip the topic forever", "stop learning"], 1, "That is the gap to fix."),
            q("Teaching a friend helps because", ["you must organise and simplify the idea", "friends pay you", "it replaces homework", "it is quicker than sleep"], 0, "Teaching forces you to organise your understanding."),
            q("When explaining a worked example you should say", ["only the answer", "each step and why it works", "nothing", "a different problem"], 1, "The reasons matter more than the answer."),
          ],
        },
        {
          id: "planning-and-goals", title: "Planning your study",
          lesson: [
            "A plan turns 'I should study' into 'I will do this, at this time'.",
            "## Make a simple plan",
            "- List your subjects and the exam or test dates.",
            "- Decide small goals: 'Today I will master fractions: read, 10 questions, check mistakes.'",
            "- Put study in your day at a fixed time and place with the phone away.",
            "- Study in blocks of 25 minutes, then rest 5 minutes (Pomodoro).",
            "- Start with the hardest or weakest topic when you are fresh.",
            "## Check your plan",
            "- At the end of the week ask: did I do it? what got in the way? what will I change?",
          ],
          questions: [
            q("Which is a good study goal?", ["study maths", "do 10 fractions questions and check my mistakes today", "be clever", "pass everything"], 1, "A specific, small, checkable goal works best."),
            q("A Pomodoro block is", ["25 minutes of work then a 5-minute break", "5 hours without rest", "a kind of pizza", "a test"], 0, "Short focused blocks with breaks."),
            q("Which topic should you usually study first?", ["the one you find hardest or weakest while you are fresh", "the one you already know", "none", "the easiest forever"], 0, "Spend fresh energy on the weakest areas."),
            q("What should you do with your phone while studying?", ["keep it next to you with notifications on", "put it away or on silent", "watch videos", "play games"], 1, "Distractions cost focus."),
            q("Why review your plan each week?", ["to see what worked and change what did not", "to waste time", "because teachers say so", "to feel bad"], 0, "Reviewing helps you improve your plan."),
          ],
        },
        {
          id: "reflection-and-mistakes", title: "Learning from mistakes",
          lesson: [
            "Mistakes are information. They show exactly where to work.",
            "## After a test or practice",
            "- For every wrong answer write: What did I answer? What is correct? Why did I go wrong? (careless, did not know, misread?)",
            "- Group your mistakes. If the same kind keeps appearing, it is a gap to fix with a rescue plan.",
            "- Redo the question a few days later without looking.",
            "## A growth mindset",
            "- 'I cannot do this' becomes 'I cannot do this YET'. Ability grows with good practice.",
          ],
          questions: [
            q("What is the best way to use a wrong answer?", ["ignore it", "find out why it was wrong and redo it later", "hide the paper", "blame the teacher"], 1, "Mistakes show where to work."),
            q("The same kind of mistake keeps appearing. What does that suggest?", ["a gap that needs targeted practice", "bad luck", "the test was unfair", "you should quit"], 0, "A pattern shows a gap in understanding."),
            q("Which phrase shows a growth mindset?", ["I am just bad at maths", "I cannot do this yet", "it is pointless", "maths is not for me"], 1, "'Yet' means you can improve."),
            q("A careless mistake is when you", ["knew it but slipped, for example in a sign or by misreading", "had never heard of the topic", "were absent for a month", "had no pen"], 0, "Careless errors need checking habits, not new learning."),
            q("When should you redo a question you got wrong?", ["a few days later without looking at the answer", "never", "while looking at the answer", "only in the exam"], 0, "It tests whether the fix has stuck."),
          ],
        },
      ],
    },
  ],
};
