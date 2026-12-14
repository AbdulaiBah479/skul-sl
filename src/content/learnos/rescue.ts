import { mc, short, tf, type ConceptId, type Lesson, type Question } from "./types";

export interface Concept {
  id: ConceptId;
  name: string;
  short: string;
  /** Where the idea is usually first taught. Indicative only, to be validated against current MBSSE materials. */
  firstTaught: string;
  whyItMatters: string;
  teacherTip: string;
  homeTip: string;
  diagnostic: Question[];
  lesson: Lesson;
  practice: Question[];
  /** Two separate sets, so a second try never repeats the first. */
  verify: [Question[], Question[]];
}

/** Order matters: it is the order in which ideas build on each other. */
export const PREREQUISITES: ConceptId[] = ["fractions", "negatives", "order", "equations"];
export const PATH: ConceptId[] = [...PREREQUISITES, "algebra"];

export const CONCEPTS: Record<ConceptId, Concept> = {
  fractions: {
    id: "fractions",
    name: "Fractions",
    short: "fractions",
    firstTaught: "Class 4 to 6",
    whyItMatters: "Algebra often asks you to share, scale and combine parts, such as x/2 + x/4.",
    teacherTip: "Use fraction strips or folded paper. Ask the learner to show why halves must become quarters before adding.",
    homeTip: "Share a loaf or an orange into equal parts and ask how many parts make a half.",
    diagnostic: [
      mc("f-d1", "What is 3/4 + 1/2?", ["4/6", "5/4", "3/8", "1/4"], 1, "Make the bottom numbers the same first: 1/2 = 2/4. Then 3/4 + 2/4 = 5/4."),
      mc("f-d2", "What is 2/3 of 12?", ["6", "8", "9", "18"], 1, "One third of 12 is 4. Two thirds is 2 × 4 = 8."),
    ],
    lesson: {
      title: "Adding fractions: make the pieces the same size",
      minutes: 6,
      idea: [
        "The bottom number (denominator) tells you how many equal pieces the whole is cut into. The top number (numerator) tells you how many pieces you have.",
        "You can only add pieces that are the same size. So first make the bottom numbers the same, then add the top numbers.",
      ],
      visual: { type: "bars", rows: [
        { label: "1/2", parts: 2, filled: 1 },
        { label: "2/4 (the same amount as 1/2)", parts: 4, filled: 2 },
        { label: "1/4", parts: 4, filled: 1 },
        { label: "1/2 + 1/4 = 3/4", parts: 4, filled: 3 },
      ] },
      steps: [
        { do: "Start with 1/2 + 1/4.", because: "The pieces are different sizes: halves and quarters." },
        { do: "Change 1/2 into 2/4.", because: "Multiplying top and bottom by 2 cuts each piece in two. The amount stays the same." },
        { do: "Add the tops: 2/4 + 1/4 = 3/4.", because: "The pieces now match, so you only count them. The bottom number stays 4." },
      ],
      checks: [
        short("f-c1", "Fill the gap: 1/3 = ?/6. Type the missing number.", ["2"], "Multiply top and bottom by 2: 1/3 = 2/6.", "What do you multiply 3 by to get 6?"),
        tf("f-c2", "True or false: 1/5 + 2/5 = 3/10.", false, "The pieces are both fifths, so only the tops are added: 3/5."),
      ],
    },
    practice: [
      mc("f-p1", "What is 2/7 + 3/7?", ["5/14", "5/7", "6/7", "1/7"], 1, "Same bottom number, so add the tops: 5/7.", "The pieces are already the same size."),
      mc("f-p2", "What is 1/2 + 1/6?", ["2/8", "2/3", "1/3", "2/12"], 1, "1/2 = 3/6, so 3/6 + 1/6 = 4/6 = 2/3.", "Turn the half into sixths."),
      short("f-p3", "What is 1/3 + 1/4? Write it like a/b.", ["7/12"], "Twelfths work for both: 4/12 + 3/12 = 7/12.", "Which number is in both the 3 and 4 times tables?"),
      mc("f-p4", "Musa walks 3/5 of a kilometre, then 1/10 more. How far is that?", ["4/15 km", "7/10 km", "4/10 km", "2/5 km"], 1, "3/5 = 6/10, so 6/10 + 1/10 = 7/10 km.", "Change fifths into tenths."),
    ],
    verify: [
      [
        mc("f-v1", "What is 1/4 + 3/8?", ["4/12", "5/8", "4/8", "3/32"], 1, "1/4 = 2/8, so 2/8 + 3/8 = 5/8."),
        short("f-v2", "What is 3/4 of 20?", ["15"], "One quarter of 20 is 5. Three quarters is 15."),
        mc("f-v3", "What is 5/6 − 1/3?", ["4/3", "1/2", "4/6 − 1", "2/9"], 1, "1/3 = 2/6, so 5/6 − 2/6 = 3/6 = 1/2."),
        mc("f-v4", "Which fraction is equal to 4/6?", ["2/3", "3/4", "1/2", "6/4"], 0, "Divide top and bottom by 2: 4/6 = 2/3."),
      ],
      [
        mc("f-v5", "What is 2/5 + 3/10?", ["5/15", "7/10", "5/10", "6/50"], 1, "2/5 = 4/10, so 4/10 + 3/10 = 7/10."),
        short("f-v6", "What is 2/5 of 30?", ["12"], "One fifth of 30 is 6. Two fifths is 12."),
        mc("f-v7", "What is 7/8 − 1/4?", ["6/4", "5/8", "6/8", "3/8"], 1, "1/4 = 2/8, so 7/8 − 2/8 = 5/8."),
        mc("f-v8", "Which fraction is equal to 9/12?", ["2/3", "3/4", "4/5", "1/3"], 1, "Divide top and bottom by 3: 9/12 = 3/4."),
      ],
    ],
  },

  negatives: {
    id: "negatives",
    name: "Negative numbers",
    short: "negative numbers",
    firstTaught: "JSS1",
    whyItMatters: "Solving an equation often means subtracting past zero, or dividing by a negative.",
    teacherTip: "Draw a number line on the floor and let the learner step left and right before writing the sum.",
    homeTip: "Talk about owing and having money: owing Le 5 and then receiving Le 8 leaves Le 3.",
    diagnostic: [
      mc("n-d1", "What is −3 + 8?", ["−11", "5", "−5", "11"], 1, "Start at −3 and move 8 steps to the right. You land on 5."),
      mc("n-d2", "What is (−2) × (−5)?", ["−10", "10", "−7", "7"], 1, "A negative times a negative is positive: 10."),
    ],
    lesson: {
      title: "Negative numbers on the number line",
      minutes: 6,
      idea: [
        "Numbers below zero are negative. On a number line they sit to the left of zero.",
        "Adding a positive number moves you right. Subtracting a positive number moves you left.",
      ],
      visual: { type: "line", from: -6, to: 6, start: -4, jump: 6, label: "−4 + 6 = 2" },
      steps: [
        { do: "Put your finger on −4.", because: "That is where the sum starts." },
        { do: "Move 6 steps to the right.", because: "You are adding a positive 6." },
        { do: "Read where you land: 2.", because: "Four steps take you to zero, and two more take you to 2." },
      ],
      checks: [
        short("n-c1", "What is 2 − 7?", ["-5"], "Start at 2 and move 7 steps left: −5.", "Move left past zero."),
        tf("n-c2", "True or false: −8 is greater than −3.", false, "−8 is further left on the number line, so it is smaller."),
      ],
    },
    practice: [
      mc("n-p1", "What is −5 + 2?", ["−7", "−3", "3", "7"], 1, "Start at −5, move 2 right: −3.", "Move right two steps."),
      mc("n-p2", "What is −4 − 3?", ["−1", "−7", "1", "7"], 1, "Start at −4, move 3 left: −7.", "Subtracting moves further left."),
      short("n-p3", "What is 6 × (−3)?", ["-18"], "A positive times a negative is negative: −18.", "Decide the sign first."),
      mc("n-p4", "The night temperature was −2°C. It rose by 9 degrees. What is it now?", ["−11°C", "7°C", "11°C", "−7°C"], 1, "−2 + 9 = 7.", "Rising means moving right."),
    ],
    verify: [
      [
        mc("n-v1", "What is −9 + 4?", ["−13", "−5", "5", "13"], 1, "Start at −9, move 4 right: −5."),
        short("n-v2", "What is 3 − 10?", ["-7"], "Three steps reach zero and seven more reach −7."),
        mc("n-v3", "What is (−4) × (−6)?", ["−24", "24", "−10", "10"], 1, "Negative times negative is positive: 24."),
        mc("n-v4", "What is −20 ÷ 5?", ["4", "−4", "−15", "−100"], 1, "Negative divided by positive is negative: −4."),
      ],
      [
        mc("n-v5", "What is −7 + 12?", ["−19", "5", "−5", "19"], 1, "Start at −7, move 12 right: 5."),
        short("n-v6", "What is −6 − 5?", ["-11"], "Start at −6, move 5 left: −11."),
        mc("n-v7", "What is (−3) × 7?", ["21", "−21", "4", "−10"], 1, "Negative times positive is negative: −21."),
        mc("n-v8", "What is −18 ÷ (−3)?", ["−6", "6", "−15", "54"], 1, "Negative divided by negative is positive: 6."),
      ],
    ],
  },

  order: {
    id: "order",
    name: "Order of operations",
    short: "order of operations",
    firstTaught: "JSS1",
    whyItMatters: "To solve an equation you undo operations in reverse order, so you must know the order first.",
    teacherTip: "Ask the learner to circle the part they will work out first, and say why, before calculating.",
    homeTip: "Ask: three bags of 4 mangoes and 2 loose ones, how many? Then write it as 2 + 3 × 4.",
    diagnostic: [
      mc("o-d1", "What is 2 + 3 × 4?", ["20", "14", "24", "9"], 1, "Multiply before adding: 3 × 4 = 12, then 2 + 12 = 14."),
      mc("o-d2", "What is 18 − 6 ÷ (1 + 2)?", ["4", "16", "9", "17"], 1, "Brackets first: 3. Then 6 ÷ 3 = 2. Then 18 − 2 = 16."),
    ],
    lesson: {
      title: "Which part comes first?",
      minutes: 5,
      idea: [
        "When a sum has more than one operation, there is an agreed order, so that everyone gets the same answer.",
        "Brackets first, then powers, then multiplying and dividing, then adding and subtracting. Where two are equal, work from left to right.",
      ],
      visual: { type: "ladder", steps: ["Brackets", "Powers", "Multiply and divide", "Add and subtract"] },
      steps: [
        { do: "Look at 5 + 2 × (7 − 3).", because: "Find the brackets before doing anything." },
        { do: "Brackets: 7 − 3 = 4.", because: "Brackets are at the top of the ladder." },
        { do: "Multiply: 2 × 4 = 8.", because: "Multiplying comes before adding." },
        { do: "Add: 5 + 8 = 13.", because: "Adding is last." },
      ],
      checks: [
        short("o-c1", "What is 10 − 2 × 3?", ["4"], "2 × 3 = 6 first, then 10 − 6 = 4.", "Multiply first."),
        tf("o-c2", "True or false: (4 + 1) × 3 equals 4 + 1 × 3.", false, "The first is 15. The second is 7."),
      ],
    },
    practice: [
      mc("o-p1", "What is 7 + 8 ÷ 2?", ["7.5", "11", "15", "9"], 1, "8 ÷ 2 = 4, then 7 + 4 = 11.", "Divide first."),
      mc("o-p2", "What is (9 − 4) × 6?", ["15", "30", "−15", "50"], 1, "Brackets: 5. Then 5 × 6 = 30.", "Start inside the brackets."),
      short("o-p3", "What is 20 − 12 ÷ 4 × 2?", ["14"], "12 ÷ 4 = 3, 3 × 2 = 6, then 20 − 6 = 14.", "Divide and multiply from left to right."),
      mc("o-p4", "What is 3 + 4²?", ["49", "19", "11", "14"], 1, "Powers first: 4² = 16. Then 3 + 16 = 19.", "Work out the square first."),
    ],
    verify: [
      [
        mc("o-v1", "What is 4 + 5 × 3?", ["27", "19", "12", "60"], 1, "5 × 3 = 15, then 4 + 15 = 19."),
        short("o-v2", "What is (12 − 4) ÷ 2?", ["4"], "Brackets: 8. Then 8 ÷ 2 = 4."),
        mc("o-v3", "What is 30 − 6 × 4?", ["96", "6", "54", "20"], 1, "6 × 4 = 24, then 30 − 24 = 6."),
        mc("o-v4", "What is 2 × 5²?", ["100", "50", "20", "27"], 1, "5² = 25, then 2 × 25 = 50."),
      ],
      [
        mc("o-v5", "What is 9 + 12 ÷ 3?", ["7", "13", "25", "24"], 1, "12 ÷ 3 = 4, then 9 + 4 = 13."),
        short("o-v6", "What is 3 × (8 − 6) + 1?", ["7"], "Brackets: 2. Then 3 × 2 = 6, and 6 + 1 = 7."),
        mc("o-v7", "What is 25 − 2 × 8?", ["184", "9", "15", "35"], 1, "2 × 8 = 16, then 25 − 16 = 9."),
        mc("o-v8", "What is 4² − 6?", ["2", "10", "4", "22"], 1, "4² = 16, then 16 − 6 = 10."),
      ],
    ],
  },

  equations: {
    id: "equations",
    name: "Basic equations",
    short: "basic equations",
    firstTaught: "JSS2",
    whyItMatters: "Algebra builds longer equations from the same balancing idea.",
    teacherTip: "Use a balance picture. Whatever is done to one side is done to the other, said aloud each time.",
    homeTip: "Play “I am thinking of a number”: add 4 to it and you get 10. What is it?",
    diagnostic: [
      mc("e-d1", "Solve: x + 7 = 12", ["x = 5", "x = 19", "x = −5", "x = 84"], 0, "Take 7 from both sides: x = 5."),
      mc("e-d2", "Solve: 3x = 21", ["x = 18", "x = 24", "x = 7", "x = 63"], 2, "Divide both sides by 3: x = 7."),
    ],
    lesson: {
      title: "Keeping the balance",
      minutes: 6,
      idea: [
        "An equation says two things are equal, like a balance that is level. The letter stands for a number you do not know yet.",
        "To find it, undo what was done to the letter, and do the same to both sides so the balance stays level.",
      ],
      visual: { type: "balance", left: "x + 4", right: "9", note: "Take 4 from both sides and x = 5." },
      steps: [
        { do: "Start with x + 4 = 9.", because: "Something plus 4 makes 9." },
        { do: "Subtract 4 from both sides.", because: "Subtracting 4 undoes adding 4." },
        { do: "x = 5. Check: 5 + 4 = 9.", because: "Putting the answer back in shows it is right." },
      ],
      checks: [
        short("e-c1", "Solve x − 3 = 8. Type the value of x.", ["11", "x=11"], "Add 3 to both sides: x = 11.", "Undo subtracting by adding."),
        tf("e-c2", "True or false: to solve 5x = 40, subtract 5 from both sides.", false, "5x means 5 times x, so divide both sides by 5."),
      ],
    },
    practice: [
      mc("e-p1", "Solve: x + 9 = 15", ["x = 24", "x = 6", "x = −6", "x = 9"], 1, "Subtract 9 from both sides: x = 6.", "What undoes adding 9?"),
      mc("e-p2", "Solve: x/4 = 3", ["x = 7", "x = 12", "x = 1", "x = 0.75"], 1, "Multiply both sides by 4: x = 12.", "What undoes dividing by 4?"),
      short("e-p3", "Solve 6x = 54. Type the value of x.", ["9", "x=9"], "Divide both sides by 6: x = 9.", "Divide both sides."),
      mc("e-p4", "Fatu has some pens. She gets 8 more and then has 20. Which equation fits?", ["x − 8 = 20", "x + 8 = 20", "8x = 20", "x + 20 = 8"], 1, "Unknown number plus 8 equals 20.", "“Gets 8 more” means add 8."),
    ],
    verify: [
      [
        mc("e-v1", "Solve: x − 6 = 10", ["x = 4", "x = 16", "x = −4", "x = 60"], 1, "Add 6 to both sides: x = 16."),
        short("e-v2", "Solve 4x = 36. Type the value of x.", ["9", "x=9"], "Divide both sides by 4: x = 9."),
        mc("e-v3", "Solve: x + 11 = 3", ["x = 14", "x = −8", "x = 8", "x = −14"], 1, "Subtract 11 from both sides: x = −8."),
        mc("e-v4", "Solve: x/5 = 6", ["x = 11", "x = 30", "x = 1.2", "x = 1"], 1, "Multiply both sides by 5: x = 30."),
      ],
      [
        mc("e-v5", "Solve: x + 14 = 22", ["x = 36", "x = 8", "x = −8", "x = 12"], 1, "Subtract 14 from both sides: x = 8."),
        short("e-v6", "Solve x − 9 = 4. Type the value of x.", ["13", "x=13"], "Add 9 to both sides: x = 13."),
        mc("e-v7", "Solve: 7x = 56", ["x = 49", "x = 8", "x = 63", "x = 7"], 1, "Divide both sides by 7: x = 8."),
        mc("e-v8", "Solve: x/3 = 9", ["x = 3", "x = 27", "x = 12", "x = 6"], 1, "Multiply both sides by 3: x = 27."),
      ],
    ],
  },

  algebra: {
    id: "algebra",
    name: "Algebraic expressions and equations",
    short: "algebra",
    firstTaught: "JSS3",
    whyItMatters: "Algebra is the gateway to science, business mathematics and the BECE papers that follow.",
    teacherTip: "Have the learner name each term, group the like ones, then solve in two steps, checking the answer.",
    homeTip: "Ask your child to explain one worked example to you. Explaining it helps them remember it.",
    diagnostic: [
      mc("a-d1", "Simplify: 3x + 2x", ["5x", "6x", "5x²", "6x²"], 0, "Three x and two x make five x."),
      mc("a-d2", "Solve: 2x + 3 = 11", ["x = 7", "x = 4", "x = 5.5", "x = 14"], 1, "2x = 8, so x = 4."),
    ],
    lesson: {
      title: "Two-step equations",
      minutes: 7,
      idea: [
        "Terms with the same letter can be collected together: 3x + 2x = 5x.",
        "In a two-step equation, undo the adding or subtracting first, then the multiplying or dividing.",
      ],
      visual: { type: "balance", left: "2x + 3", right: "11", note: "Take 3 from both sides, then halve both sides: x = 4." },
      steps: [
        { do: "Start with 2x + 3 = 11.", because: "Two x and three more make 11." },
        { do: "Subtract 3 from both sides: 2x = 8.", because: "Undo the adding first." },
        { do: "Divide both sides by 2: x = 4.", because: "Then undo the multiplying." },
        { do: "Check: 2 × 4 + 3 = 11.", because: "The two sides match." },
      ],
      checks: [
        short("a-c1", "Simplify 7y − 2y.", ["5y"], "Seven y take away two y is five y.", "Count the y terms."),
        tf("a-c2", "True or false: 4x + 3 can be written as 7x.", false, "4x and 3 are not like terms, so they cannot be combined."),
      ],
    },
    practice: [
      mc("a-p1", "Simplify: 6a + 4a − 3a", ["13a", "7a", "7", "a⁷"], 1, "6 + 4 − 3 = 7, so 7a.", "Work from left to right."),
      mc("a-p2", "Solve: 3x − 4 = 14", ["x = 10/3", "x = 6", "x = 18", "x = 54"], 1, "3x = 18, so x = 6.", "Add 4 to both sides first."),
      short("a-p3", "Solve 5x + 2 = 27. Type the value of x.", ["5", "x=5"], "5x = 25, so x = 5.", "Subtract 2, then divide."),
      mc("a-p4", "Expand: 3(x + 4)", ["3x + 4", "3x + 12", "x + 12", "3x + 7"], 1, "Multiply both terms inside the brackets by 3.", "The 3 multiplies everything inside."),
    ],
    verify: [
      [
        mc("a-v1", "Simplify: 8m − 3m + m", ["4m", "6m", "5m", "11m"], 1, "8 − 3 + 1 = 6, so 6m."),
        short("a-v2", "Solve 4x + 1 = 21. Type the value of x.", ["5", "x=5"], "4x = 20, so x = 5."),
        mc("a-v3", "Solve: 2x − 7 = 9", ["x = 1", "x = 8", "x = 16", "x = 2"], 1, "2x = 16, so x = 8."),
        mc("a-v4", "Expand: 5(x − 2)", ["5x − 2", "5x − 10", "x − 10", "5x + 10"], 1, "5 × x = 5x and 5 × −2 = −10."),
      ],
      [
        mc("a-v5", "Simplify: 2p + 9p − 5p", ["16p", "6p", "4p", "7p"], 1, "2 + 9 − 5 = 6, so 6p."),
        short("a-v6", "Solve 3x + 8 = 29. Type the value of x.", ["7", "x=7"], "3x = 21, so x = 7."),
        mc("a-v7", "Solve: 6x − 5 = 25", ["x = 20", "x = 5", "x = 30", "x = 10/3"], 1, "6x = 30, so x = 5."),
        mc("a-v8", "Expand: 4(2x + 1)", ["8x + 1", "8x + 4", "6x + 5", "2x + 4"], 1, "4 × 2x = 8x and 4 × 1 = 4."),
      ],
    ],
  },
};
