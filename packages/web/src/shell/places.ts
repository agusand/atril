import { placesOf } from "../study/session-state.ts";
import type { BookReading, Section, Span, StudySession } from "../study/study-session.ts";
import { texts } from "../texts.ts";

const list = new Intl.ListFormat("es", { type: "conjunction" });

/** What a place of the reading is called: its page, its section, or the piece of the text. */
export function nameOfPlace(session: StudySession, place: string | null): string | null {
  const { reading, prompts } = session;
  if (reading === null || place === null) return null;
  if (reading.kind === "book") {
    const leaf = reading.leaves.find(({ id }) => id === place);
    if (leaf === undefined) return null;
    const section = reading.sections[leaf.section];
    return leaf.page === null ? `«${section?.number || section?.title}»` : texts.onPage(leaf.page);
  }
  const passage = reading.passages.find(({ name }) => name === place);
  return passage === undefined ? texts.aQuestion(prompts.guide.findIndex(({ reference }) => reference === place) + 1) : `«${passage.name}»`;
}

/** The same place as a title: without the article or the quotation marks that it needs inside a sentence. */
export function labelOfPlace(session: StudySession, place: string | null): string | null {
  const { reading, prompts } = session;
  if (reading?.kind !== "text") return nameOfPlace(session, place)?.replace(/^«|»$/g, "") ?? null;
  return reading.passages.find(({ name }) => name === place)?.name ?? texts.texto.task(prompts.guide.findIndex(({ reference }) => reference === place) + 1);
}

export function indexOfPlace(session: StudySession, place: string | null): number {
  return Math.max(0, placesOf(session).indexOf(place ?? ""));
}

/** The pages of a stretch of the reading. */
export function pagesOf({ leaves, sections }: BookReading, { from, to }: Span): string {
  const [first, last] = [leaves[from], leaves[to]];
  if (first === undefined || last === undefined) return "";
  if (first.page === null || last.page === null) return sections[first.section]?.number || sections[first.section]?.title || "";
  return first.page === last.page ? texts.page(first.page) : texts.pages(first.page, last.page);
}

/** Sections of one of the books, and its pages if it has them, with those that follow each other shortened: "1 a 3", "4 y 6 a 8". */
export function toRead(reading: BookReading, book: number): string {
  const sections = reading.sections.filter((section) => section.book === book);
  const [first, last] = [sections[0], sections.at(-1)];
  if (first === undefined || last === undefined) return "";
  const runs: Section[][] = [];
  for (const section of sections) {
    const run = runs.at(-1);
    const before = run?.at(-1);
    if (run !== undefined && before !== undefined && reading.leaves[before.to + 1]?.section === reading.sections.indexOf(section) && follows(before.number, section.number)) run.push(section);
    else runs.push([section]);
  }
  const names = runs.flatMap((run) => (run.length > 2 ? [`${run[0]?.number} a ${run.at(-1)?.number}`] : run.map(({ number, title }) => number || title)));
  const what = texts.sections(sections.length, list.format(names));
  return reading.leaves[first.from]?.page == null ? what : `${what}, ${pagesOf(reading, { from: first.from, to: last.to })}`;
}

/** What a step has to read, in one line: "Goldstein secciones 2.1 a 2.3, págs. 34 a 45." */
export function materialOf({ reading, optional }: StudySession): string {
  if (reading?.kind === "book") return reading.books.map(({ authors, title }, i) => `${authors[0]?.split(" ").at(-1) ?? title}, ${toRead(reading, i)}.`).join(" ");
  if (reading?.kind === "text") return texts.ruta.text;
  return optional ? texts.ruta.optional : "";
}

/** Whether a number comes right after another: 3 after 2, or 2.4 after 2.3. */
function follows(before: string, after: string): boolean {
  const [a, b] = [before.split("."), after.split(".")];
  return a.length === b.length && a.slice(0, -1).join() === b.slice(0, -1).join() && Number(b.at(-1)) === Number(a.at(-1)) + 1;
}
