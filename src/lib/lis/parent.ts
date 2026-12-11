// Plain-language progress note for a parent or caregiver. No scores or rankings, no jargon, and always something to do at home.
import { getObjective } from "../../content/lis/index";
import { HABITS, statusMap, summarise, type LisProfile } from "./engine";

export interface ParentNote {
  name: string;
  headline: string;
  going: string[]; // things going well
  support: string[]; // things that need help
  home: string[]; // what to do at home
  checked: number;
}

export function parentNote(p: LisProfile): ParentNote {
  const st = statusMap(p);
  const sum = summarise(p);
  const name = p.nick || "Your child";
  const title = (id: string) => getObjective(id)!.title;
  const going = sum.strengths.slice(-4).map((id) => `${title(id)}: ${getObjective(id)!.can}`);
  const support = [...sum.needs]
    .sort((a, b) => Number(st[b] === "struggling") - Number(st[a] === "struggling"))
    .slice(0, 4)
    .map((id) => `${title(id)} (${st[id] === "struggling" ? "needs extra help" : "nearly there"})`);
  for (const c of p.cases.filter((c) => c.phase === "escalated")) support.unshift(`${title(c.obj)}: worked on twice and still needs a teacher's help`);

  const home: string[] = [];
  if (sum.tested === 0) home.push("Ask them to take the short check-up in Skul SL so we know where to start. It is not a test, and there is no pass or fail.");
  if (sum.needs.length) home.push("Ask them to explain one of the topics above to you in their own words. If they get stuck, that is where to help.");
  home.push("Ask for 10 to 15 minutes of study a day rather than one long session once a week. Short and regular works better.");
  home.push("Praise effort and improvement, not just marks. Mistakes show us exactly what to practise next.");
  const habitDays = Object.values(p.habits).filter((h) => h.length).length;
  if (habitDays < 3) home.push(`Encourage one study habit: ${HABITS[0].label.toLowerCase().replace(/^i /, "")}.`);

  const headline =
    sum.tested === 0
      ? `${name} has not started the check-up yet.`
      : sum.struggling === 0 && sum.escalated === 0
        ? `${name} is making steady progress: ${sum.mastered} of ${sum.tested} skills checked are secure.`
        : `${name} has ${sum.mastered} of ${sum.tested} skills secure and ${sum.needs.length} to work on. This is normal and the plan below will help.`;
  return { name, headline, going, support, home, checked: sum.tested };
}
