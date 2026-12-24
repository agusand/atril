import type { Content, Part } from "academic-content";

/** A title that can be read on its own for each thing about which something can be recorded, by typed reference. */
export function titlesOf({ activities, evaluations, concepts, works }: Content): Map<string, string> {
  const titles = new Map<string, string>();
  for (const { id, title, prompts = [] } of activities.values()) {
    titles.set(`activity:${id}`, title);
    for (const prompt of prompts) titles.set(`prompt:${id}/${prompt.id}`, `${title}: ${prompt.text.trim()}`);
  }
  for (const { id, title, questions } of evaluations.values()) {
    for (const question of questions) titles.set(`question:${id}/${question.id}`, `${title}: ${question.prompt.trim()}`);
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
