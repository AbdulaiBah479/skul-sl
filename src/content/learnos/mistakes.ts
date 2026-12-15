/*
 * The mistake detective. For a wrong option, the slip that produces exactly that number.
 * Written by hand, not generated. Options with no clear single slip are left out on purpose.
 * A note says what *probably* happened; only the learner or a teacher can confirm it.
 */
export const MISTAKES: Record<string, Record<number, string>> = {
  "f-d1": { 0: "You added the top numbers and the bottom numbers: 3 + 1 over 4 + 2.", 2: "You multiplied the two fractions instead of adding them.", 3: "You took one half away instead of adding it." },
  "f-d2": { 0: "You found one half of 12, not two thirds.", 2: "You took 3 away from 12, but the 3 means three equal parts.", 3: "You turned the fraction upside down and used three halves." },
  "f-p1": { 0: "You added the bottom numbers too. The pieces are still sevenths.", 2: "You multiplied the top numbers instead of adding them.", 3: "You took away instead of adding." },
  "f-p2": { 0: "You added the top numbers and the bottom numbers.", 2: "You took one sixth away instead of adding it.", 3: "You added the tops but multiplied the bottoms, without changing the tops to match." },
  "f-p4": { 0: "You added the top numbers and the bottom numbers.", 2: "You changed fifths to tenths but kept the 3 as it was.", 3: "This equals 4/10: the 3 was not changed when the fifths became tenths." },

  "n-d1": { 0: "You added 3 and 8 and kept the minus sign.", 2: "The size is right but the sign is not: 8 steps right from −3 goes past zero.", 3: "The minus sign on the 3 was left out." },
  "n-d2": { 0: "You kept a minus sign. Two negatives multiplied give a positive.", 2: "You added the two numbers instead of multiplying.", 3: "You added 2 and 5 instead of multiplying." },
  "n-p1": { 0: "You added 5 and 2 and kept the minus sign.", 2: "The sign is wrong: you are still below zero.", 3: "The minus sign on the 5 was left out." },
  "n-p2": { 0: "You moved right. Subtracting 3 moves further left.", 2: "You worked out 4 − 3 and left out the first minus sign.", 3: "You left out both minus signs and added." },
  "n-p4": { 0: "You moved colder. A rise means counting upwards.", 2: "The minus sign on the 2 was left out.", 3: "The size is right but it rose past zero." },

  "o-d1": { 0: "You added first: (2 + 3) × 4. Multiplying comes before adding.", 2: "You multiplied all three numbers.", 3: "You added all three numbers." },
  "o-d2": { 0: "You took 6 from 18 before dividing. Dividing comes first." },
  "o-p1": { 0: "You added before dividing: (7 + 8) ÷ 2.", 2: "You added 7 and 8 and left out the division." },
  "o-p2": { 2: "You ignored the brackets and did 9 − (4 × 6).", 3: "You ignored the brackets and did (9 × 6) − 4." },
  "o-p4": { 0: "You added before squaring: (3 + 4)².", 2: "4² means 4 × 4, not 4 × 2." },

  "e-d1": { 1: "You added 7 to 12. To undo adding 7, take 7 away.", 2: "You worked out 7 − 12 instead of 12 − 7.", 3: "You multiplied 12 by 7." },
  "e-d2": { 0: "You took 3 away, but 3x means 3 times x, so divide.", 1: "You added 3. To undo multiplying, divide.", 3: "You multiplied by 3 instead of dividing." },
  "e-p1": { 0: "You added 9. To undo adding 9, take 9 away.", 2: "You worked out 9 − 15 instead of 15 − 9." },
  "e-p2": { 0: "You added 4 to 3.", 2: "You took 3 from 4.", 3: "You divided by 4. To undo dividing, multiply." },
  "e-p4": { 0: "“Gets 8 more” means adding, not taking away.", 2: "That says 8 times the number, not 8 more.", 3: "20 is the total, so it belongs after the equals sign." },

  "a-d1": { 1: "You multiplied 3 and 2. Adding like terms adds the numbers.", 2: "The number is right, but adding does not square the letter.", 3: "You multiplied 3x by 2x instead of adding." },
  "a-d2": { 0: "You added 3 to 11 instead of taking it away.", 2: "You halved 11 and left out the + 3.", 3: "You added 3 to 11 and stopped before dividing by 2." },
  "a-p1": { 0: "You added all three, but the last one is taken away.", 2: "The number is right but the letter was dropped.", 3: "Adding like terms does not make a power." },
  "a-p2": { 0: "You took 4 from 14. To undo − 4, add 4.", 2: "That is 3x. There is one more step: divide by 3.", 3: "You multiplied 18 by 3 instead of dividing." },
  "a-p4": { 0: "Only the x was multiplied by 3. The 4 must be too.", 2: "Only the 4 was multiplied by 3. The x must be too.", 3: "You added 3 and 4 instead of multiplying." },
};

export const mistakeFor = (id: string, given: string): string | null => MISTAKES[id]?.[Number(given)] ?? null;
