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
const plot = (x: number, y: number, wrong: string[], why: string): Item => ({
  q: "What are the coordinates of point A?",
  visual: { kind: "plot", x, y, range: 5 },
  options: [`(${x}, ${y})`, ...wrong],
  answer: 0,
  why,
});
const order = (q: string, items: string[], why: string): Item => ({ q, options: [], answer: 0, why, order: { items } });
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
VISUAL_SETS.push(
  {
    id: "plot-coords", obj: "m-coordinates", title: "Graph: read coordinates", blurb: "Go along x first, then up or down y.",
    items: [
      plot(3, 2, ["(2, 3)", "(-3, 2)", "(3, -2)"], "Go 3 along the x-axis, then 2 up the y-axis, so the point is (3, 2). x always comes first."),
      plot(-2, 4, ["(2, 4)", "(4, -2)", "(-4, 2)"], "Go 2 to the left (x = -2), then 4 up (y = 4), so the point is (-2, 4)."),
      plot(-3, -1, ["(3, 1)", "(-1, -3)", "(3, -1)"], "Go 3 to the left and 1 down, so the point is (-3, -1)."),
    ],
  },
  {
    id: "order-numbers", obj: "m-decimals", title: "Put in order: numbers", blurb: "Tap from the smallest to the largest.",
    items: [
      order("Put these decimals in order, smallest first.", ["0.125", "0.25", "0.5", "0.75"], "Compare place by place: 0.125 < 0.25 < 0.5 < 0.75. Writing them as 0.125, 0.250, 0.500, 0.750 makes it easier to see."),
      order("Put these fractions in order, smallest first.", ["1/4", "1/3", "1/2", "3/4"], "As decimals they are 0.25, 0.33, 0.5 and 0.75. A bigger bottom number with the same top number means a smaller piece."),
      order("Put these numbers in order, smallest first.", ["-7", "-2", "0", "5"], "On a number line, numbers further left are smaller. -7 is the furthest left, then -2, then 0, then 5."),
    ],
  },
  {
    id: "order-equation", obj: "m-equations", title: "Put in order: solving equations", blurb: "Tap the steps in the order you would do them.",
    items: [
      order("Solve 2x + 3 = 11. Put the steps in order.", ["Subtract 3 from both sides", "Now 2x = 8", "Divide both sides by 2", "So x = 4"], "Undo the + 3 first, then undo the × 2. Do the same to both sides each time."),
      order("Solve 3x - 4 = 14. Put the steps in order.", ["Add 4 to both sides", "Now 3x = 18", "Divide both sides by 3", "So x = 6"], "Undo the - 4 by adding 4, then undo the × 3 by dividing by 3."),
      order("Solve x/2 + 1 = 5. Put the steps in order.", ["Subtract 1 from both sides", "Now x/2 = 4", "Multiply both sides by 2", "So x = 8"], "Undo the + 1 first, then undo the ÷ 2 by multiplying by 2."),
    ],
  },
  {
    id: "order-water", obj: "s-water", title: "Put in order: water", blurb: "Tap the steps in the order they happen.",
    items: [
      order("Put the water cycle in order.", ["Water evaporates from the sea", "Vapour cools and condenses into clouds", "Rain falls", "Water runs back to rivers and the sea"], "The Sun heats water, it rises as vapour, cools into clouds, falls as rain and flows back to the sea."),
      order("Put the steps for making water safe to drink in order.", ["Collect the water", "Filter out the dirt", "Boil it", "Cool it and keep it in a clean, covered container"], "Remove the dirt first, then boil to kill germs, then store it safely so it does not get dirty again."),
      order("Put these in order as ice is heated.", ["Ice is a solid", "Heat makes it melt into water", "More heat makes the water boil", "The steam is a gas"], "Solid, then liquid, then gas: the state changes as heat is added."),
    ],
  },
);
export const getVisualSet = (id: string) => VISUAL_SETS.find((s) => s.id === id);
