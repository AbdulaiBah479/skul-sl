import type { Item } from "../../lib/lis/engine";

/** Picture and matching practice. Each set is three short questions recorded as practice on one skill of the map. */
export interface VisualSet {
  id: string;
  obj: string;
  title: string;
  blurb: string;
  items: Item[];
}

const bar = (parts: number, shaded: number, wrong: string[]): Item => ({
  q: "What fraction of the bar is shaded?",
  visual: { kind: "fraction", parts, shaded },
  options: [`${shaded}/${parts}`, ...wrong],
  answer: 0,
  why: `${parts} equal parts, ${shaded} of them shaded, so the fraction is ${shaded}/${parts}. The bottom number counts all the equal parts.`,
});
const line = (min: number, max: number, step: number, mark: number, wrong: string[], why: string): Item => ({
  q: "What number does the arrow point to?",
  visual: { kind: "numberline", min, max, step, mark },
  options: [String(mark), ...wrong],
  answer: 0,
  why,
});
const match = (q: string, pairs: [string, string][], why: string): Item => ({ q, options: [], answer: 0, why, match: { pairs } });

export const VISUAL_SETS: VisualSet[] = [
  {
    id: "fraction-bars", obj: "m-fractions", title: "Fractions on a bar", blurb: "Read the shaded part of a bar.",
    items: [bar(8, 3, ["5/8", "3/5", "8/3"]), bar(5, 2, ["3/5", "2/3", "5/2"]), bar(6, 5, ["1/6", "6/5", "5/1"])],
  },
  {
    id: "line-negatives", obj: "m-negatives", title: "Number line: negative numbers", blurb: "Left of zero the numbers get smaller.",
    items: [
      line(-5, 5, 1, -3, ["3", "-2", "-4"], "The arrow is 3 steps to the left of 0, so it is -3."),
      line(-10, 10, 2, -6, ["6", "-4", "-8"], "Each step is 2. The arrow is 3 steps left of 0, so it is -6."),
      line(-5, 5, 1, 4, ["-4", "3", "5"], "The arrow is 4 steps to the right of 0, so it is 4."),
    ],
  },
  {
    id: "line-decimals", obj: "m-decimals", title: "Number line: decimals", blurb: "Count the small steps between whole numbers.",
    items: [
      line(0, 1, 0.1, 0.7, ["0.07", "7", "0.17"], "There are 10 steps from 0 to 1, each worth 0.1. The arrow is 7 steps along, so 0.7."),
      line(0, 1, 0.1, 0.3, ["0.03", "3", "0.13"], "Each step is 0.1. The arrow is 3 steps along, so 0.3."),
      line(0, 2, 0.5, 1.5, ["1.05", "0.15", "2.5"], "Each step is 0.5. Three steps along gives 1.5."),
    ],
  },
  {
    id: "match-shapes", obj: "m-shapes", title: "Match: shapes, angles and units", blurb: "Join each word to its partner.",
    items: [
      match("Match each shape to its number of sides.", [["Triangle", "3 sides"], ["Square", "4 sides"], ["Pentagon", "5 sides"], ["Hexagon", "6 sides"]], "Tri means three, quad means four, penta means five and hexa means six."),
      match("Match each angle name to its size.", [["Acute", "less than 90°"], ["Right", "exactly 90°"], ["Obtuse", "more than 90°"], ["Straight", "180°"]], "A right angle is a square corner. Smaller is acute, bigger (up to 180°) is obtuse."),
      match("Match each measure to its usual unit.", [["Length", "metre"], ["Mass", "kilogram"], ["Capacity", "litre"], ["Time", "second"]], "Length uses metres, mass uses kilograms, capacity uses litres and time uses seconds."),
    ],
  },
  {
    id: "match-body", obj: "s-body-senses", title: "Match: body and senses", blurb: "Join each body part to its job.",
    items: [
      match("Match each body part to the sense it gives us.", [["Eye", "sight"], ["Ear", "hearing"], ["Nose", "smell"], ["Tongue", "taste"]], "Each sense organ collects one kind of information and sends it to the brain."),
      match("Match each organ to its job.", [["Heart", "pumps blood"], ["Lungs", "take in air"], ["Stomach", "digests food"], ["Brain", "controls the body"]], "Organs work together. The heart moves blood, the lungs bring in oxygen, the stomach starts digestion."),
      match("Match each sense to something it helps you do.", [["Sight", "read a book"], ["Hearing", "listen to music"], ["Smell", "notice smoke"], ["Touch", "feel if water is hot"]], "Senses keep us safe as well as helping us learn."),
    ],
  },
  {
    id: "match-west-africa", obj: "ss-west-africa", title: "Match: West African capitals", blurb: "Join each country to its capital city.",
    items: [
      match("Match each country to its capital.", [["Sierra Leone", "Freetown"], ["Ghana", "Accra"], ["Nigeria", "Abuja"], ["Senegal", "Dakar"]], "Freetown, Accra, Abuja and Dakar are the capitals of these four countries."),
      match("Match each country to its capital.", [["Guinea", "Conakry"], ["Liberia", "Monrovia"], ["Mali", "Bamako"], ["The Gambia", "Banjul"]], "Sierra Leone's neighbours are Guinea and Liberia. Their capitals are Conakry and Monrovia."),
      match("Match each country to its capital.", [["Togo", "Lomé"], ["Burkina Faso", "Ouagadougou"], ["Sierra Leone", "Freetown"], ["Ghana", "Accra"]], "Lomé is the capital of Togo and Ouagadougou is the capital of Burkina Faso."),
    ],
  },
];
export const getVisualSet = (id: string) => VISUAL_SETS.find((s) => s.id === id);
