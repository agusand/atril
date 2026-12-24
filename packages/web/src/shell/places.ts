import { sayParts, surnameOf } from "../study/parts.ts";
import type { BookLayout, Span, Step } from "../study/study-session.ts";
import { texts } from "../texts.ts";

/** What a place of the reading is called: its page, its section, or the piece of the text. */
export function nameOfPlace(session: Step, place: string | null): string | null {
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
export function labelOfPlace(session: Step, place: string | null): string | null {
  const { reading, prompts } = session;
  if (reading?.kind !== "text") return nameOfPlace(session, place)?.replace(/^«|»$/g, "") ?? null;
  return reading.passages.find(({ name }) => name === place)?.name ?? texts.texto.task(prompts.guide.findIndex(({ reference }) => reference === place) + 1);
}

/** The pages of a stretch of the reading. */
export function pagesOf({ leaves, sections }: BookLayout, { from, to }: Span): string {
  const [first, last] = [leaves[from], leaves[to]];
  if (first === undefined || last === undefined) return "";
  if (first.page === null || last.page === null) return sections[first.section]?.number || sections[first.section]?.title || "";
  return first.page === last.page ? texts.page(first.page) : texts.pages(first.page, last.page);
}

/** What is read of one of the books, and its pages if it has them: "secciones 4 y 6 a 8, págs. 14 a 31". */
export function toRead(reading: BookLayout, book: number): string {
  const sections = reading.sections.filter((section) => section.book === book);
  const [first, last] = [sections[0], sections.at(-1)];
  if (first === undefined || last === undefined) return "";
  const what = sayParts(sections);
  return reading.leaves[first.from]?.page == null ? what : `${what}, ${pagesOf(reading, { from: first.from, to: last.to })}`;
}

/** What a step has to read, in one line: "Goldstein secciones 2.1 a 2.3, págs. 34 a 45." */
export function materialOf({ reading, optional }: Pick<Step, "reading" | "optional">): string {
  if (reading?.kind === "book") return reading.books.map(({ authors, title }, i) => `${authors[0] === undefined ? title : surnameOf(authors[0])}, ${toRead(reading, i)}.`).join(" ");
  if (reading?.kind === "text") return texts.ruta.text;
  return optional ? texts.ruta.optional : "";
}
