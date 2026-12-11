import type { Question } from "../types";
import type { Track } from "./types";

const q = (text: string, options: string[], answer: number, why: string): Question => ({ q: text, options, answer, why });

/**
 * Nursery – Class 1 foundations. Written to be read ALONG WITH a parent, older child or teacher.
 * Original content: needs review by an early-years teacher against the MBSSE early childhood framework before wide use.
 */
export const NURSERY: Track = {
  id: "early",
  title: "Nursery & Early Primary",
  blurb: "Letters, numbers, shapes and the world around us. Read together with a grown-up.",
  emoji: "🧸",
  subjects: [
    {
      id: "early-literacy", title: "Early literacy", emoji: "🔤",
      topics: [
        {
          id: "letters-and-sounds", title: "Letters and their sounds",
          lesson: [
            "Grown-up: read this slowly with the child and point to each letter. Let them say it back.",
            "## The alphabet",
            "- There are 26 letters: a b c d e f g h i j k l m n o p q r s t u v w x y z.",
            "- Every letter has a NAME and a SOUND. The letter b is called 'bee' and says /b/ as in ball.",
            "## Sounds to practise",
            "- a – apple, b – ball, c – cat, d – dog, m – mango, s – sun, t – tree.",
            "- Say the first sound of the child's own name. What letter is it?",
            "## Vowels",
            "- The vowels are a, e, i, o, u. Every word has at least one.",
          ],
          questions: [
            q("Which word starts with the sound /b/?", ["sun", "ball", "tree", "mango"], 1, "Ball starts with /b/."),
            q("Which letter comes after a?", ["c", "z", "b", "d"], 2, "a, b, c …"),
            q("Which word starts with /m/ as in mango?", ["moon", "dog", "cat", "fish"], 0, "Moon and mango both start with /m/."),
            q("Which of these is a vowel?", ["m", "o", "t", "s"], 1, "The vowels are a, e, i, o, u."),
            q("How many letters are in the alphabet?", ["20", "24", "26", "30"], 2, "There are 26 letters."),
          ],
        },
        {
          id: "my-first-words", title: "My first words",
          lesson: [
            "Grown-up: point to each word, say it, and ask the child to say it too.",
            "## Words I can read",
            "- Short words: cat, dog, sun, hat, pen, bag, cup, rice.",
            "- Sound them out: c – a – t, cat. Then say it fast.",
            "## Rhymes",
            "- Words that rhyme end the same: cat, hat, mat. Sun, run, fun.",
            "## Sentences",
            "- A sentence tells us something: 'I see a cat.' It starts with a big letter and ends with a dot.",
          ],
          questions: [
            q("Blend the sounds: s – u – n", ["sun", "sit", "sin", "nut"], 0, "s + u + n = sun."),
            q("Which word rhymes with cat?", ["dog", "hat", "cup", "sun"], 1, "Cat and hat both end with -at."),
            q("Which word is 'rice'?", ["rice", "ride", "mice", "nice"], 0, "r-i-c-e spells rice."),
            q("How does a sentence start?", ["with a small letter", "with a number", "with a big (capital) letter", "with a dot"], 2, "A sentence starts with a capital letter."),
            q("What goes at the end of 'I see a cat'?", ["a comma", "a full stop (dot)", "a question mark", "nothing"], 1, "Statements end with a full stop."),
          ],
        },
      ],
    },
    {
      id: "early-numeracy", title: "Early numeracy", emoji: "🔢",
      topics: [
        {
          id: "counting-to-20", title: "Counting to 20",
          lesson: [
            "Grown-up: count real things together: stones, fingers, mango seeds, steps.",
            "## Counting",
            "- 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20.",
            "- Touch each thing once as you say its number. The last number you say tells how many there are.",
            "## One more, one less",
            "- One more than 5 is 6. One less than 5 is 4.",
            "## Bigger and smaller",
            "- 12 is more than 8. 3 is less than 7.",
          ],
          questions: [
            q("What number comes after 9?", ["8", "10", "11", "19"], 1, "9, 10, 11 …"),
            q("What is one more than 5?", ["4", "6", "7", "5"], 1, "5 + 1 = 6."),
            q("What is one less than 10?", ["11", "8", "9", "1"], 2, "10 − 1 = 9."),
            q("Which is more: 12 or 8?", ["12", "8", "They are the same", "Cannot tell"], 0, "12 is more than 8."),
            q("Count: 🍎🍎🍎🍎 How many apples?", ["3", "4", "5", "6"], 1, "There are 4 apples."),
          ],
        },
        {
          id: "shapes-and-colours", title: "Shapes, colours and patterns",
          lesson: [
            "Grown-up: find these shapes around you: a plate, a book, a roof, a door.",
            "## Shapes",
            "- A circle is round, like a plate. It has no corners.",
            "- A square has 4 equal sides and 4 corners.",
            "- A triangle has 3 sides and 3 corners.",
            "- A rectangle has 4 sides: two long and two short.",
            "## Patterns",
            "- A pattern repeats: red, blue, red, blue, … What comes next? Red.",
          ],
          questions: [
            q("Which shape is round with no corners?", ["square", "circle", "triangle", "rectangle"], 1, "A circle is round."),
            q("How many sides does a triangle have?", ["2", "3", "4", "5"], 1, "Tri means three."),
            q("How many sides does a square have?", ["3", "4", "5", "6"], 1, "A square has 4 equal sides."),
            q("What comes next? red, blue, red, blue, __", ["blue", "green", "red", "yellow"], 2, "The pattern repeats: red comes next."),
            q("Which one is shaped like a door?", ["circle", "rectangle", "triangle", "star"], 1, "A door is usually a rectangle."),
          ],
        },
        {
          id: "adding-and-taking-away", title: "Adding and taking away (up to 10)",
          lesson: [
            "Grown-up: use stones, seeds or fingers. Let the child move them.",
            "## Adding",
            "- Adding means putting together. 2 stones and 3 stones make 5 stones: 2 + 3 = 5.",
            "## Taking away",
            "- Taking away means some go. 5 stones, take away 2, leaves 3: 5 − 2 = 3.",
            "## Story",
            "- Ama has 4 oranges. Her mother gives her 2 more. Now she has 6.",
          ],
          questions: [
            q("2 + 3 = ?", ["4", "5", "6", "23"], 1, "Put 2 and 3 together to make 5."),
            q("5 − 2 = ?", ["3", "7", "2", "4"], 0, "Take 2 away from 5 and 3 are left."),
            q("Ama has 4 oranges and gets 2 more. How many now?", ["2", "5", "6", "8"], 2, "4 + 2 = 6."),
            q("1 + 1 = ?", ["1", "2", "3", "11"], 1, "One and one more is two."),
            q("There are 6 birds. 1 flies away. How many are left?", ["7", "5", "6", "1"], 1, "6 − 1 = 5."),
          ],
        },
      ],
    },
    {
      id: "early-world", title: "My world", emoji: "🌍",
      topics: [
        {
          id: "my-body-and-health", title: "My body and staying healthy",
          lesson: [
            "Grown-up: ask the child to point to each part as you read it.",
            "## My body",
            "- I see with my eyes, hear with my ears, smell with my nose, taste with my tongue and feel with my skin. These are my five senses.",
            "## Staying healthy",
            "- Wash hands with soap before eating and after using the toilet.",
            "- Sleep under a treated mosquito net.",
            "- Drink clean, safe water and eat different kinds of food.",
            "- Brush teeth every day.",
          ],
          questions: [
            q("What do we see with?", ["ears", "eyes", "nose", "hands"], 1, "We see with our eyes."),
            q("When should we wash our hands with soap?", ["only on Sunday", "before eating and after the toilet", "never", "only when it rains"], 1, "Clean hands stop germs spreading."),
            q("Why do we sleep under a treated net?", ["to keep mosquitoes away", "to keep our shoes dry", "to hide", "for fun"], 0, "Mosquitoes can spread malaria."),
            q("How many senses do we have?", ["3", "4", "5", "10"], 2, "Sight, hearing, smell, taste and touch."),
            q("Which is safe to drink?", ["clean boiled or treated water", "dirty pond water", "water from a gutter", "salt water"], 0, "Clean water keeps us well."),
          ],
        },
        {
          id: "family-community-safety", title: "My family, my community and staying safe",
          lesson: [
            "Grown-up: talk about the child's own family and neighbourhood.",
            "## Family and community",
            "- A family can be big or small. We help each other at home.",
            "- A community is the people who live near us: neighbours, teachers, traders, nurses, drivers.",
            "## Staying safe",
            "- Hold a grown-up's hand when crossing the road. Look left and right first.",
            "- Never go anywhere with a stranger. Tell a trusted grown-up if something makes you feel scared.",
            "- Know your full name, your parent's name and where you live.",
          ],
          questions: [
            q("Who helps sick people in the community?", ["a nurse", "a baker", "a driver", "a tailor"], 0, "Nurses and doctors help sick people."),
            q("What should you do before crossing the road?", ["run across", "close your eyes", "look left and right and hold a grown-up's hand", "play in the road"], 2, "Look first and stay with a grown-up."),
            q("A stranger offers you a ride. What do you do?", ["say no and tell a trusted grown-up", "go with them", "give them your address", "keep it a secret"], 0, "Never go with a stranger; tell someone you trust."),
            q("Who are our neighbours?", ["people who live near us", "people on TV", "animals", "people far away"], 0, "Neighbours live close to us."),
            q("Who can you tell if something makes you feel scared?", ["a trusted grown-up", "nobody", "a stranger", "no one at all"], 0, "Always tell a trusted grown-up."),
          ],
        },
      ],
    },
  ],
};
