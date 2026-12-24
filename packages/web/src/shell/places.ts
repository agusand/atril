import { sayParts } from "../study/parts.ts";
import type { Book, BookLayout, Notebook, Section, Span, Step } from "../study/study-session.ts";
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

/** What one goes to read, as one says it: "Feynman I, capítulo 12". What has no book is called by its title. */
export function nameOfReading({ reading, title }: Pick<Step, "reading" | "title">): string {
  return reading?.kind === "book" ? reading.books.map(({ short }, i) => `${short}, ${sayParts(partsOf(reading, i))}`).join("; ") : title;
}

/** Of a reading, a problem or a phase. */
export function nameOf(subject: Notebook): string {
  return "activity" in subject ? nameOfReading(subject) : subject.title;
}

/** The book with which a step begins, and what is read of it. Null when there is nothing to take from the shelf. */
export function mainBookOf({ reading }: Pick<Step, "reading">): { book: Book; where: string } | null {
  const book = reading?.kind === "book" ? reading.books[0] : undefined;
  return reading?.kind !== "book" || book === undefined ? null : { book, where: sayParts(partsOf(reading, 0)) };
}

const partsOf = ({ sections }: BookLayout, book: number): readonly Section[] => sections.filter((section) => section.book === book);
