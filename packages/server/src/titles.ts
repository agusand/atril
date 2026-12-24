import type { Content, Evaluation, Part, Phase, Program } from "academic-content";

/**
 * What each thing about which something can be recorded is called, by typed reference, and each evaluation. A prompt or a question is
 * called all that it asks, without its activity or evaluation, so that it only changes with its own words. A problem is called its name, in
 * the first line, and then all that it asks: see `nameIn`.
 */
export function titlesOf({ programs, activities, evaluations, exercises, concepts, works }: Content): Map<string, string> {
  const titles = new Map<string, string>();
  for (const { id, title, route, alternativeRoutes = [] } of programs.values()) {
    titles.set(`program:${id}`, title);
    for (const phase of phasesOf([route, ...alternativeRoutes])) titles.set(`phase:${id}/${phase.id}`, phase.title);
  }
  for (const { id, title, prompts = [] } of activities.values()) {
    titles.set(`activity:${id}`, title);
    for (const prompt of prompts) titles.set(`prompt:${id}/${prompt.id}`, prompt.text.trim());
  }
  for (const { id, title, questions } of evaluations.values()) {
    titles.set(`evaluation:${id}`, title);
    for (const question of questions) titles.set(`question:${id}/${question.id}`, wordsOf(question));
  }
  for (const { id, title, statement } of exercises.values()) {
    titles.set(`exercise:${id}`, [title.trim().replace(/\s+/g, " "), ...(statement === undefined ? [] : [statement.trim()])].join("\n\n"));
  }
  for (const { id, name } of concepts.values()) titles.set(`concept:${id}`, name);
  for (const work of works.values()) {
    for (const edition of work.editions) {
      const path = `${work.id}/${edition.id}`;
      const book = `${edition.title ?? work.title} (${edition.designation ?? edition.id})`;
      titles.set(`edition:${path}`, book);
      const add = (part: Part): void => {
        titles.set(`part:${path}/${part.id}`, `${book}: ${[part.number, part.title].filter(Boolean).join(" ") || part.id}`);
        part.parts?.forEach(add);
      };
      edition.contents?.forEach(add);
    }
  }
  return titles;
}

function phasesOf(routes: readonly Program["route"][]): Phase[] {
  return routes.flatMap((route) => route?.stages ?? []).flatMap(({ phases = [] }) => phases);
}

/** With its choices, because an answer can be only one of them, in an order that does not say which is right. */
function wordsOf(question: Evaluation["questions"][number]): string {
  if (question.type !== "multiple-choice") return question.prompt.trim();
  const choices = [...question.correctOptions, ...question.distractors.map(({ text }) => text)].map((choice) => `- ${choice.trim()}`);
  return `${question.prompt.trim()}\n\n${choices.sort().join("\n")}`;
}
