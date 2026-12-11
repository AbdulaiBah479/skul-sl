import type { Question } from "../types";
import type { Track } from "./types";

const q = (text: string, options: string[], answer: number, why: string): Question => ({ q: text, options, answer, why });

/** Career exploration, robotics and transition support (higher education, TVET, work). Draft: needs review by a guidance counsellor. */
export const FUTURES: Track = {
  id: "futures",
  title: "Robotics, careers and what comes next",
  blurb: "Robotics basics, exploring careers, and planning the move from school to university, TVET or work.",
  emoji: "🚀",
  subjects: [
    {
      id: "robotics", title: "Robotics basics", emoji: "🤖",
      topics: [
        {
          id: "what-is-a-robot", title: "What is a robot? Sense, think, act (JSS)",
          lesson: [
            "A robot is a machine that can sense its surroundings, make a decision and then act on it, usually by following a program.",
            "## The three parts",
            "- **Sense:** sensors collect information (light, sound, distance, touch).",
            "- **Think:** a controller (a small computer) follows the program and decides what to do.",
            "- **Act:** motors, wheels, lights or speakers carry out the decision.",
            "## Example",
            "- A robot vacuum senses a wall with a distance sensor, the controller decides to turn, and the motors turn the wheels.",
            "## No kit? No problem",
            "- Act it out in class: one learner is the sensor, one is the controller who follows written rules, one is the motor who moves. This is called unplugged robotics.",
          ],
          questions: [
            q("Which part of a robot works like our eyes and ears?", ["motors", "sensors", "wheels", "the battery"], 1, "Sensors collect information from the surroundings."),
            q("Which part follows the program and decides what to do?", ["the controller", "the wheel", "the speaker", "the wire"], 0, "The controller is the robot's small computer."),
            q("A motor that turns a wheel is part of which step?", ["sense", "think", "act", "charge"], 2, "Motors carry out the action."),
            q("A machine that only follows a fixed path and never senses anything is", ["a full robot", "not really sensing, so it is less like a robot", "a computer virus", "a sensor"], 1, "Sensing is a key part of a robot."),
            q("Which is the correct order?", ["act, think, sense", "sense, think, act", "think, act, sense", "act, sense, think"], 1, "A robot senses, thinks, then acts."),
          ],
        },
        {
          id: "robot-programs", title: "Giving a robot instructions (JSS)",
          lesson: [
            "A robot only does exactly what its program says, so instructions must be clear and in the right order.",
            "## Sequence, loop, condition",
            "- **Sequence:** do steps one after another: forward, forward, turn left.",
            "- **Loop:** repeat steps: repeat 4 times (forward, turn right) draws a square.",
            "- **Condition:** if the sensor sees a wall then turn, else go forward.",
            "## Debugging",
            "- When a robot does the wrong thing, the fault is almost always in the instructions. Test one step at a time and fix the first mistake.",
          ],
          questions: [
            q("Why must robot instructions be clear?", ["the robot guesses what you mean", "it does exactly what the program says", "robots read minds", "to save paper"], 1, "Robots follow instructions literally."),
            q("Which program draws a square?", ["repeat 4 times: forward, turn right", "forward once", "turn left forever", "repeat 3 times: forward"], 0, "A square has 4 equal sides and 4 turns."),
            q("'If the sensor sees a wall then turn' is a", ["sequence", "loop", "condition", "variable"], 2, "It decides using an if."),
            q("A robot goes the wrong way. What is the best first step?", ["buy a new robot", "check the instructions one step at a time", "shout at it", "ignore it"], 1, "Debugging means finding the first mistake."),
            q("Repeating a set of steps several times is called a", ["loop", "wire", "sensor", "bug"], 0, "That is a loop."),
          ],
        },
      ],
    },
    {
      id: "careers", title: "Exploring careers", emoji: "🧭",
      topics: [
        {
          id: "interests-and-strengths", title: "Interests, strengths and careers (JSS and SSS)",
          lesson: [
            "Choosing a future path starts with knowing yourself and knowing what is out there.",
            "## Know yourself",
            "- **Interests:** what do you enjoy? **Strengths:** what do you do well? **Values:** what matters to you (helping people, earning well, creativity)?",
            "## Know the options",
            "- Many careers need school subjects you are studying now: nursing and medicine (sciences), engineering (maths and physics), teaching (any subject plus English), farming and agribusiness (biology, geography), business (maths, economics).",
            "- Talk to people who do the job. Ask what they study, what a day is like and what they wish they had known.",
            "## Make it a plan",
            "- Write two or three careers that fit you, the subjects they need and one step you can take this term.",
          ],
          questions: [
            q("The first step in choosing a career is to", ["copy a friend", "think about your interests, strengths and values", "wait for luck", "pick the highest salary only"], 1, "Self-knowledge guides good choices."),
            q("Which subjects help most for engineering?", ["maths and physics", "only art", "only history", "no subjects needed"], 0, "Engineering relies on maths and physics."),
            q("A good way to learn about a job is to", ["guess", "talk to someone who does it", "ignore it", "read nothing"], 1, "People in the job know what it is really like."),
            q("What should a career plan include?", ["only a dream job name", "careers that fit you, subjects needed and a next step", "nothing written", "a complaint"], 1, "A plan turns an idea into action."),
            q("Your 'values' means", ["what matters to you in work and life", "your exam number", "your height", "your school fees"], 0, "Values are what you care about."),
          ],
        },
      ],
    },
    {
      id: "transition", title: "After school: university, TVET and work", emoji: "🎓",
      topics: [
        {
          id: "routes-after-school", title: "The routes after SSS (SSS)",
          lesson: [
            "After senior secondary school there are several good routes. The right one depends on your results, interests, money and goals.",
            "## Routes",
            "- **University or college:** a degree or diploma. Entry depends on your WASSCE results and the course requirements. Check the exact requirements with each institution.",
            "- **TVET (technical and vocational training):** hands-on skills such as electrical work, plumbing, carpentry, tailoring, ICT and agriculture. It can lead to work or self-employment, but TVET has had low status and limited funding in Sierra Leone, and only about 15 to 20 senior secondary schools were reported to offer technical subjects. Some certificates may not be accepted for university entry, so ask the institution before you choose.",
            "- **Work and apprenticeship:** learn on the job, build experience and save for further study.",
            "- **Starting a small business:** needs a plan, some capital and customers.",
            "## Prepare early",
            "- In SSS2 start checking entry requirements. Keep your documents safe, build a study plan and look for scholarships.",
            "- Requirements and fees change, so always confirm with the official institution. Sources: MBSSE addendum on technical and vocational streams (2023) and the MBSSE TVET sector diagnostic.",
          ],
          questions: [
            q("TVET stands for", ["Technical and Vocational Education and Training", "Teacher Value Exam Test", "Total Virtual Education Tools", "Training of Very Educated Teachers"], 0, "TVET is technical and vocational education and training."),
            q("Which route is mainly hands-on skills for work?", ["TVET", "only a degree", "no route", "retaking Class 1"], 0, "TVET trains practical skills."),
            q("Who should you ask to confirm entry requirements and fees?", ["a rumour on social media", "the official institution", "nobody", "a stranger"], 1, "Requirements change, so ask the source."),
            q("When should you start preparing for the next step?", ["the day after results", "early, from SSS2", "never", "after leaving school for 10 years"], 1, "Early planning gives time to improve and apply."),
            q("A good plan after school considers", ["only what friends do", "your results, interests, money and goals", "nothing", "only the weather"], 1, "Personal fit matters."),
          ],
        },
      ],
    },
  ],
};
