import type { Question } from "../types";
import type { Track } from "./types";

const q = (text: string, options: string[], answer: number, why: string): Question => ({ q: text, options, answer, why });

/**
 * Progressive digital and practical skills, in the order they are usually learned.
 * Many lessons are 'unplugged': they can be done with paper, chalk and found materials, so a school without computers can still use them.
 * Original content: needs review by a teacher; the age band of each topic is a suggestion.
 */
export const SKILLS: Track = {
  id: "skills",
  title: "Digital & practical skills",
  blurb: "From using a computer safely to coding, data, AI literacy, STEM projects and starting a business.",
  emoji: "💻",
  subjects: [
    {
      id: "digital-basics", title: "1 · Digital basics", emoji: "🖱️",
      topics: [
        {
          id: "computer-parts-and-care", title: "Parts of a computer and how to care for it (Class 3+)",
          lesson: [
            "A computer takes in information (input), works on it (processing), shows results (output) and keeps things (storage).",
            "## Parts",
            "- Input: keyboard, mouse, touchscreen, microphone, camera.",
            "- Processing: the CPU, the 'brain' of the computer.",
            "- Output: screen, speaker, printer.",
            "- Storage: hard drive, memory card, flash drive, the cloud.",
            "## Caring for devices",
            "- Keep them dry, dust-free and out of direct sun. Switch off with the proper shut-down button.",
            "- Charge phones with the correct charger. Never pull a plug by the cable.",
          ],
          questions: [
            q("Which is an INPUT device?", ["screen", "speaker", "keyboard", "printer"], 2, "A keyboard sends information into the computer."),
            q("Which is an OUTPUT device?", ["mouse", "microphone", "camera", "screen"], 3, "A screen shows results."),
            q("What is the CPU?", ["the screen", "the brain that processes instructions", "a type of mouse", "a battery"], 1, "CPU stands for central processing unit."),
            q("Which is a storage device?", ["flash drive", "speaker", "mouse", "keyboard"], 0, "A flash drive keeps files."),
            q("How should you switch off a computer?", ["pull the plug", "use the shut-down option", "close the lid while it works", "hit it"], 1, "Shutting down properly protects your files."),
          ],
        },
        {
          id: "keyboard-and-mouse", title: "Keyboard, mouse and typing (Class 3+)",
          lesson: [
            "Typing with the correct fingers is faster and less tiring. You can practise on a paper keyboard drawn on card.",
            "## Home row",
            "- Rest your fingers on a s d f (left hand) and j k l ; (right hand). Thumbs rest on the space bar.",
            "- Feel the small bumps on f and j: they help you find the home row without looking.",
            "## Useful keys",
            "- Shift makes capital letters. Enter starts a new line. Backspace deletes the letter before the cursor.",
            "- Ctrl + C copy, Ctrl + V paste, Ctrl + Z undo, Ctrl + S save.",
            "## Mouse",
            "- Click once to select, double-click to open, right-click for a menu.",
          ],
          questions: [
            q("Which keys are the home row for the left hand?", ["q w e r", "a s d f", "z x c v", "1 2 3 4"], 1, "The left hand rests on a s d f."),
            q("Which shortcut copies?", ["Ctrl + V", "Ctrl + Z", "Ctrl + C", "Ctrl + S"], 2, "C for copy."),
            q("Which shortcut undoes your last action?", ["Ctrl + Z", "Ctrl + P", "Ctrl + X", "Ctrl + A"], 0, "Z for undo."),
            q("Which key makes a capital letter?", ["Enter", "Shift", "Tab", "Space"], 1, "Hold Shift with a letter."),
            q("What does Ctrl + S do?", ["saves your work", "shuts down", "searches", "sends"], 0, "S for save."),
          ],
        },
        {
          id: "files-and-folders", title: "Files, folders and saving work (Class 4+)",
          lesson: [
            "A file is one piece of saved work: a letter, a photo, a song. A folder holds files, like a drawer holds papers.",
            "## Good habits",
            "- Give files clear names: 'Maths-homework-fractions.docx', not 'new1'.",
            "- Keep one folder per subject. Save often with Ctrl + S.",
            "- Back up important work to a second place (flash drive or cloud). Devices can fail or be lost.",
            "## File types",
            "- .docx / .odt documents, .xlsx / .ods spreadsheets, .jpg / .png pictures, .pdf documents that look the same everywhere.",
          ],
          questions: [
            q("Which is the best file name?", ["new1", "stuff", "Maths-homework-fractions", "asdf"], 2, "A clear name makes it easy to find."),
            q("Why make a backup?", ["to waste space", "because devices can fail or be lost", "to slow the computer", "no reason"], 1, "A second copy protects your work."),
            q("A folder is used to", ["play music", "hold and organise files", "print", "type"], 1, "Folders organise files."),
            q("Which file type is usually a picture?", [".jpg", ".xlsx", ".docx", ".mp3"], 0, "JPG is a picture format."),
            q("How often should you save while working?", ["often, with Ctrl + S", "only at the end of the year", "never", "only if the teacher asks"], 0, "Frequent saving prevents loss."),
          ],
        },
        {
          id: "online-safety", title: "Staying safe online (Class 4+)",
          lesson: [
            "The internet is full of useful things and some dangers. These habits keep you safe.",
            "## Passwords",
            "- Use long passwords: three or four random words, such as 'mango-river-seven-kite'. Never share them and never reuse one password everywhere.",
            "## Personal information",
            "- Do not post your address, school, phone number or photos you would not show your grandparents.",
            "- Do not meet someone you only know online. Tell a trusted adult if someone makes you uncomfortable.",
            "## Scams and false information",
            "- If a message says you won a prize or asks for money or a code, it is probably a scam.",
            "- Check important claims with a second reliable source before you believe or share them.",
            "- Be kind online. Do not post or forward hurtful content.",
          ],
          questions: [
            q("Which is the strongest password?", ["12345", "password", "mango-river-seven-kite", "myname"], 2, "Long, random and unique."),
            q("A message says you won a prize and asks for your bank code. What do you do?", ["send the code", "ignore it, it is probably a scam", "share it with friends", "pay a fee"], 1, "Real prizes never ask for your secret codes."),
            q("Who can you tell if an online stranger makes you uncomfortable?", ["a trusted adult", "nobody", "the stranger", "everyone on social media"], 0, "Tell a trusted adult."),
            q("Which should you NOT post online?", ["your home address and phone number", "a drawing you made", "a school project title", "a joke that is kind"], 0, "Keep personal details private."),
            q("Before sharing a shocking news story you should", ["check it with a reliable second source", "share it immediately", "ignore all news", "delete your account"], 0, "False information spreads fast."),
          ],
        },
      ],
    },
    {
      id: "office-skills", title: "2 · Office productivity", emoji: "📄",
      topics: [
        {
          id: "documents-and-slides", title: "Documents and presentations (JSS)",
          lesson: [
            "A word processor (Microsoft Word, Google Docs, LibreOffice Writer) is used for letters, reports and essays. Free options exist: LibreOffice runs offline.",
            "## Good document habits",
            "- Use headings for sections, not just bigger text. Keep fonts simple (one or two) and readable (12 pt).",
            "- Check spelling, then read it aloud once. Add page numbers to long documents.",
            "## Presentations",
            "- One idea per slide. Few words, large text, a picture or diagram when it helps.",
            "- Speak to the audience; do not read the slide word for word.",
          ],
          questions: [
            q("How many main ideas should a slide have?", ["one", "ten", "as many as fit", "none"], 0, "One idea per slide is clearest."),
            q("A good body font size for a document is about", ["2 pt", "12 pt", "100 pt", "5 pt"], 1, "Around 12 pt is easy to read."),
            q("Why use heading styles?", ["to organise sections and navigate", "to make the file bigger", "for no reason", "to confuse readers"], 0, "Headings give structure."),
            q("Which free software offers a word processor offline?", ["LibreOffice", "none exist", "a calculator", "a clock"], 0, "LibreOffice Writer is free."),
            q("During a presentation you should", ["talk to the audience and use the slide as a guide", "read every word on the slide", "turn your back", "stay silent"], 0, "Slides support your talk."),
          ],
        },
        {
          id: "spreadsheets", title: "Spreadsheets: rows, columns and formulas (JSS)",
          lesson: [
            "A spreadsheet is a grid of cells. Columns have letters (A, B, C) and rows have numbers (1, 2, 3). Cell B3 is column B, row 3.",
            "## Formulas",
            "- A formula starts with =. =B2+B3 adds two cells. =SUM(B2:B6) adds all the cells from B2 to B6.",
            "- =AVERAGE(B2:B6) gives the mean. =MAX and =MIN give the biggest and smallest.",
            "- Formulas update by themselves when you change a number.",
            "## Uses",
            "- A class mark sheet, a small shop's sales, a household budget, a science experiment.",
          ],
          questions: [
            q("Which cell is in column C, row 4?", ["4C", "C4", "CC4", "C-4"], 1, "Column letter then row number: C4."),
            q("What does =SUM(B2:B6) do?", ["adds the cells B2 to B6", "multiplies them", "deletes them", "colours them"], 0, "SUM adds."),
            q("Every formula starts with", ["=", "#", "?", "@"], 0, "Typing = tells the spreadsheet a formula follows."),
            q("Which formula gives the mean of B2 to B6?", ["=AVERAGE(B2:B6)", "=MAX(B2:B6)", "=COUNT", "=TOTAL"], 0, "AVERAGE is the mean."),
            q("A good use of a spreadsheet is", ["a class mark sheet", "writing a poem", "painting a picture", "playing music"], 0, "It calculates and organises numbers."),
          ],
        },
      ],
    },
    {
      id: "coding-thinking", title: "3 · Coding and computational thinking", emoji: "🧩",
      topics: [
        {
          id: "algorithms-unplugged", title: "Algorithms: step-by-step instructions (Class 3+, no computer needed)",
          lesson: [
            "An algorithm is a list of exact steps to solve a problem. A recipe for jollof rice is an algorithm.",
            "## Activity: the robot game",
            "- One learner is the 'robot' and can only follow commands: forward 1, turn left, turn right. The other learner gives the commands to reach a target.",
            "- If the robot bumps into something, find the bug (the mistake in the algorithm) and fix it. This is called debugging.",
            "## Key ideas",
            "- Sequence: the order of steps matters. Making tea with the water before the cup gives a mess.",
            "- Decomposition: break a big problem into small ones.",
            "- Pattern: spot what repeats so you can use a loop.",
          ],
          questions: [
            q("An algorithm is", ["a list of exact steps to solve a problem", "a type of fruit", "a computer screen", "a game score"], 0, "Algorithms are step-by-step instructions."),
            q("Finding and fixing a mistake in instructions is called", ["debugging", "printing", "saving", "copying"], 0, "That is debugging."),
            q("Breaking a big problem into small parts is called", ["decomposition", "decoration", "deletion", "division only"], 0, "Decomposition."),
            q("Why does the ORDER of steps matter?", ["a different order can give a different result", "it does not matter", "computers like numbers", "it makes it faster"], 0, "Sequence changes the outcome."),
            q("A recipe is like an algorithm because it", ["gives ordered steps to reach a result", "uses electricity", "has a screen", "needs the internet"], 0, "Ordered steps lead to the result."),
          ],
        },
        {
          id: "loops-conditions-variables", title: "Loops, conditions and variables (JSS)",
          lesson: [
            "Programs are built from a few ideas, in any language: Scratch, Python, JavaScript.",
            "## Loops",
            "- A loop repeats instructions. 'Repeat 4 times: forward 10, turn 90°' draws a square.",
            "## Conditions",
            "- if / else lets a program choose. IF the score is 50 or more THEN print 'Pass' ELSE print 'Try again'.",
            "## Variables",
            "- A variable is a named box that holds a value: score = 10. Later, score = score + 5 makes it 15.",
            "## Example in Python",
            "- for i in range(3): print('Hello')  → prints Hello three times.",
          ],
          questions: [
            q("What does a loop do?", ["repeats instructions", "deletes a program", "prints in colour", "turns off the screen"], 0, "Loops repeat."),
            q("'IF score ≥ 50 THEN Pass ELSE Try again'. What happens when score = 40?", ["Pass", "Try again", "error", "nothing"], 1, "40 is less than 50, so the else part runs."),
            q("A variable is", ["a named box that stores a value", "a kind of loop", "a type of keyboard", "a bug"], 0, "Variables store values."),
            q("If score = 10 and then score = score + 5, what is score?", ["5", "10", "15", "105"], 2, "10 + 5 = 15."),
            q("'Repeat 4 times: forward 10, turn 90°' draws a", ["square", "circle", "triangle", "line"], 0, "Four equal sides and four right-angle turns make a square."),
          ],
        },
      ],
    },
    {
      id: "data-and-ai", title: "4 · Data and AI literacy", emoji: "📊",
      topics: [
        {
          id: "collecting-and-charting-data", title: "Collecting and presenting data (JSS)",
          lesson: [
            "Data is information we collect so we can answer a question. Good questions come first: 'How do learners in our class travel to school?'",
            "## Steps",
            "- Ask a clear question. Collect answers (a tally chart: ||||  = 4, with the fifth stroke crossing).",
            "- Organise in a table. Draw a chart: a bar chart for categories, a line graph for change over time, a pie chart for parts of a whole.",
            "- Read the chart and say what it shows, and what it does NOT show.",
            "## Beware",
            "- A small or unfair sample (asking only your friends) can mislead. Axes that do not start at zero can exaggerate differences.",
          ],
          questions: [
            q("Which chart is best for change over time?", ["line graph", "pie chart of one number", "a table of names", "a map"], 0, "Line graphs show change."),
            q("What is the first step in a data investigation?", ["ask a clear question", "draw a pie chart", "delete data", "guess"], 0, "A clear question guides what you collect."),
            q("In a tally chart, how is 5 shown?", ["four strokes with a fifth across them", "five circles", "the number 50", "a star"], 0, "Group strokes in fives to count fast."),
            q("Why can asking only your friends mislead?", ["they may not represent everyone", "friends lie", "it is too slow", "it is illegal"], 0, "The sample may be biased."),
            q("A bar chart is best for", ["comparing categories", "showing a story", "showing time only", "decoration"], 0, "Bars compare categories."),
          ],
        },
        {
          id: "what-is-ai", title: "What is AI, and how to use it wisely (JSS and SSS)",
          lesson: [
            "Artificial intelligence (AI) is software that learns patterns from large amounts of data. Chatbots, voice assistants, spam filters and photo apps use it.",
            "## What AI is good at",
            "- Spotting patterns, summarising text, translating, giving practice questions and explanations.",
            "## What to be careful about",
            "- AI can be confidently WRONG. It can make up facts or sources. Always check important answers in a textbook or reliable source.",
            "- AI can repeat unfairness found in its data.",
            "- Do not share personal information, passwords or private photos with AI tools.",
            "- Copying AI answers as your own work is cheating, and you learn nothing. Use it to understand, then write in your own words.",
            "## A good way to use an AI tutor",
            "- Ask it to explain a step you are stuck on, then try a similar question yourself.",
          ],
          questions: [
            q("AI can sometimes", ["be confidently wrong", "never make mistakes", "replace your teacher fully", "read your mind"], 0, "Always check important facts."),
            q("What should you do with an AI answer for an exam topic?", ["check it with your textbook or teacher", "copy it without checking", "ignore the textbook", "assume it is perfect"], 0, "Verify against reliable sources."),
            q("Which information should you NOT give to an AI tool?", ["your passwords and private details", "a maths question", "a history topic", "a request for a quiz"], 0, "Keep private information private."),
            q("A good use of AI for study is", ["asking it to explain a step, then trying a similar question yourself", "asking it to do all your homework", "copying essays", "using it during an exam against the rules"], 0, "Use it to learn, not to avoid learning."),
            q("AI learns by", ["finding patterns in large amounts of data", "being switched on", "magic", "sleeping"], 0, "It learns patterns from data."),
          ],
        },
      ],
    },
    {
      id: "stem-projects", title: "5 · STEM projects (low-cost, hands-on)", emoji: "🔬",
      topics: [
        {
          id: "simple-circuit", title: "Build a simple electric circuit (JSS)",
          lesson: [
            "You need: a torch battery or two, a small bulb, and some wire (or foil strips). Ask a teacher to help and never experiment with mains electricity.",
            "## Steps",
            "- Connect the bulb, battery and wire in a complete loop. The bulb lights.",
            "- A circuit must be COMPLETE and CLOSED for current to flow. A switch opens and closes it.",
            "## Investigate",
            "- Which materials let the bulb light (conductors: metal) and which do not (insulators: plastic, wood, rubber)?",
            "- Predict first, then test, then record in a table.",
            "## Safety",
            "- Never put wires into sockets. Never touch fallen power lines.",
          ],
          questions: [
            q("For a bulb to light, the circuit must be", ["a complete closed loop", "open", "broken", "in the dark"], 0, "Current flows only in a complete loop."),
            q("Which is a good conductor?", ["copper wire", "rubber", "wood", "plastic"], 0, "Metals conduct electricity."),
            q("What does a switch do?", ["opens or closes the circuit", "makes electricity", "adds light", "adds sound"], 0, "It breaks or completes the loop."),
            q("Which is an insulator?", ["plastic", "iron nail", "copper coin", "aluminium foil"], 0, "Plastic does not conduct."),
            q("Which is a safety rule?", ["never touch fallen power lines or put wires in sockets", "test with wall sockets", "use wet hands", "climb poles"], 0, "Mains electricity can kill."),
          ],
        },
        {
          id: "fair-test-plants", title: "A fair test: what do plants need? (Class 4+)",
          lesson: [
            "A fair test changes ONE thing at a time and keeps everything else the same.",
            "## Experiment",
            "- Plant bean seeds in 3 identical cups of soil. Put one in light with water, one in light without water, one in a dark cupboard with water.",
            "- Measure height every 2 days and write results in a table. Draw a line graph.",
            "## Variables",
            "- Independent variable: what you change (water or light). Dependent variable: what you measure (height). Controlled variables: what you keep the same (soil, cup, amount of seeds).",
            "## Conclusion",
            "- Say what happened, and use your data to explain why. Repeat to check results.",
          ],
          questions: [
            q("In a fair test you change", ["one thing at a time", "everything", "nothing", "only the weather"], 0, "Changing one thing shows its effect."),
            q("The thing you measure is the", ["dependent variable", "independent variable", "control cup", "conclusion"], 0, "It depends on what you changed."),
            q("Why keep the soil and cup the same?", ["so only the thing you test can explain the difference", "to waste soil", "to look neat", "no reason"], 0, "Control variables keep the test fair."),
            q("Which graph is best for plant height over days?", ["line graph", "pie chart", "map", "none"], 0, "Change over time."),
            q("Why repeat an experiment?", ["to check the results are reliable", "to get bored", "to waste time", "to change the question"], 0, "Repeats show whether results hold."),
          ],
        },
        {
          id: "water-filter-and-bridge", title: "Engineering challenges: a water filter and a bridge (JSS)",
          lesson: [
            "Engineers solve problems by following a cycle: ask, imagine, plan, create, test, improve.",
            "## Challenge 1: clean muddy water (a demonstration, not for drinking)",
            "- Cut the bottom off a plastic bottle. Layer cloth, sand, small stones in the neck. Pour muddy water through.",
            "- The water looks clearer but is NOT safe to drink. Germs need boiling or chlorine to be removed.",
            "## Challenge 2: paper bridge",
            "- Span a 20 cm gap with one sheet of paper. How many coins can it hold? Fold it into a W-shape or tube to make it stronger, then test again.",
            "## Reflect",
            "- Record what you changed and the result. Improve and test again.",
          ],
          questions: [
            q("Is water that looks clear after a sand filter safe to drink?", ["not necessarily: germs may remain", "always safe", "yes if cold", "yes if it smells nice"], 0, "Boil or treat water to make it safe."),
            q("The engineering cycle ends with", ["test and improve", "give up", "sleep", "throw away"], 0, "Test, then improve."),
            q("Folding paper into a tube or W makes it stronger because", ["the shape spreads the load", "paper gets heavier", "magic", "it becomes metal"], 0, "Shape affects strength."),
            q("In the bridge test what do you measure?", ["how many coins it holds", "how colourful it is", "how old the paper is", "the weather"], 0, "Load held is the measurement."),
            q("Why record what you changed each time?", ["to know what caused the improvement", "to fill the page", "to waste ink", "no reason"], 0, "It tells you what worked."),
          ],
        },
      ],
    },
    {
      id: "enterprise", title: "6 · Entrepreneurship and digital creativity", emoji: "🏪",
      topics: [
        {
          id: "profit-and-small-business", title: "Profit, loss and planning a small business (JSS and SSS)",
          lesson: [
            "A business sells goods or services to earn more than it spends.",
            "## Key ideas",
            "- Cost: money spent to make or buy. Revenue: money received from sales. Profit = revenue − costs. If costs are bigger, it is a loss.",
            "- Selling price = cost + profit margin. If a bag of rice costs you Le 80 and you sell it at Le 100, profit is Le 20.",
            "## Plan a simple business",
            "- Who are my customers? What problem do I solve? What will it cost? What price? How will they hear about me?",
            "- Start small and test with a few real customers before you spend a lot.",
            "- Keep records of what you spend and earn every day.",
          ],
          questions: [
            q("Profit =", ["revenue − costs", "costs − revenue", "revenue + costs", "price only"], 0, "Profit is what is left after costs."),
            q("You buy rice at Le 80 and sell it at Le 100. Your profit per bag is", ["Le 20", "Le 180", "Le 80", "Le 100"], 0, "100 − 80 = 20."),
            q("If costs are higher than revenue, the business makes", ["a loss", "a profit", "a miracle", "a tax"], 0, "Costs above revenue is a loss."),
            q("Why keep daily records?", ["to know if you really make a profit", "to make the book heavy", "no reason", "because shops must"], 0, "Records show real profit or loss."),
            q("A smart first step for a new business is to", ["test with a few real customers", "borrow a lot immediately", "ignore customers", "copy a price blindly"], 0, "Test small before spending big."),
          ],
        },
        {
          id: "digital-creativity-design", title: "Digital creativity: posters and simple design (JSS)",
          lesson: [
            "Good design helps people understand quickly. You can use free tools such as Canva, Inkscape, GIMP or even paper and markers.",
            "## Principles",
            "- Contrast: dark text on light background (or the reverse) so it is easy to read.",
            "- Hierarchy: the most important message is biggest. Then supporting details smaller.",
            "- Alignment and spacing: line things up, leave empty space.",
            "- Use two fonts at most and a few colours that go well together.",
            "## Respect",
            "- Only use pictures you made or are free to use. Say where images come from. Never use someone's photo to mislead.",
          ],
          questions: [
            q("The most important message on a poster should be", ["the biggest and clearest", "the smallest", "hidden", "the same size as everything"], 0, "Visual hierarchy guides the eye."),
            q("Which gives the best readability?", ["dark text on a light background", "yellow text on a white background", "light grey on white", "red on red"], 0, "High contrast helps reading."),
            q("How many fonts should a simple poster use?", ["two at most", "ten", "as many as possible", "none"], 0, "Too many fonts looks messy."),
            q("Which pictures can you use?", ["ones you made or are free to use with credit", "any picture from the internet without asking", "someone's private photos", "none ever"], 0, "Respect copyright and privacy."),
            q("White space on a poster is", ["useful, it helps readers focus", "a waste", "an error", "forbidden"], 0, "Empty space improves clarity."),
          ],
        },
      ],
    },
  ],
};
