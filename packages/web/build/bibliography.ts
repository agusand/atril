import { cellsOf, codesIn } from "./career.ts";
import type { LibraryBook } from "../src/study/study-session.ts";
import { renderInline } from "./markdown.ts";

/** A book as the bibliography of a career names it. Nothing is completed: a title that is not there is null. */
export interface PlannedBook extends Pick<LibraryBook, "id" | "title" | "authors" | "edition" | "own"> {
  /** The stages that read it. None if one only has it, to consult. */
  stages: readonly string[];
  chapters: NonNullable<LibraryBook["chapters"]>;
}

/** What is read, in order. What is only a second look or a reference is not of the route. */
const READ = ["Tronco", "Destinos", "Ramas"];

export function booksOfPlan(bibliography: string): PlannedBook[] {
  const read = READ.flatMap((section) => rowsOf(bibliography, new RegExp(`^${section}$`))).map(([name = "", where = "", , chapters = ""]): PlannedBook => (
    { ...namedIn(name), stages: codesIn(where), chapters: certaintyOf(chapters), own: null }));
  const books = new Map(read.map((book) => [book.id, book]));
  for (const [name = "", , known = "", check = ""] of rowsOf(bibliography, /^Tus \d+ libros$/)) {
    const mine = namedIn(name);
    const own = { isSure: !known.includes("Pendiente de confirmación"), known: renderInline(`${known}.`), check: renderInline(check.replace(/^\p{Lu}(?=\p{Ll})/u, (letter) => letter.toLowerCase())) };
    const planned = [...books.values()].find((book) => isSameBook(book, mine));
    if (planned === undefined) books.set(mine.id, { ...mine, stages: [], chapters: "unchecked", own });
    else books.set(planned.id, { ...planned, own });
  }
  return [...books.values()];
}

export function idOfBook(authors: readonly string[], title: string | null): string {
  return (title === null ? authors.join(" ") : `${authors[0] ?? ""} ${title}`).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export const surnameOf = (author: string): string => author.split(" ").at(-1)?.toLowerCase() ?? "";

/** By its author and its title, which one of the two can have shorter. */
export function isSameBook(one: Pick<LibraryBook, "title" | "authors">, other: Pick<LibraryBook, "title" | "authors">): boolean {
  const [a, b] = [one, other].map(({ title }) => title?.toLowerCase());
  return a !== undefined && b !== undefined && (a.endsWith(b) || b.endsWith(a)) && surnameOf(one.authors[0] ?? "") === surnameOf(other.authors[0] ?? "");
}

/** The rows of the table under a heading, without its first two. */
function rowsOf(text: string, heading: RegExp): string[][] {
  const section = text.split(/^## /m).find((each) => heading.test(each.split("\n")[0]?.trim() ?? "")) ?? "";
  return section.split("\n").filter((line) => line.startsWith("|")).slice(2).map(cellsOf);
}

/** "Goldstein, Poole, Safko, *Classical Mechanics*, 3.ª ed." or, when nobody wrote down the title, "Livi–Politi, 2.ª ed." */
function namedIn(cell: string): Pick<PlannedBook, "id" | "title" | "authors" | "edition"> {
  const text = cell.replace(/ \(propio[^)]*\)/, "");
  const [whole = "", name, volume] = /\*([^*]+)\*(?: (I{1,3}|IV)\b)?/.exec(text) ?? [];
  const title = name === undefined ? null : [name, volume].filter(Boolean).join(" ");
  const at = text.indexOf(whole);
  const [before, after] = title === null ? [text.split(",")[0] ?? "", text.slice(text.indexOf(",") + 1)] : [text.slice(0, at), text.slice(at + whole.length)];
  // One of them begins with the title.
  const [people, rest] = before === "" ? [after.replace(/^[,;]\s*/, "").split(",")[0] ?? "", ""] : [before, after];
  const authors = people.split(/, |–|,$/).map((author) => author.trim()).filter(Boolean);
  return { id: idOfBook(authors, title), title, authors, edition: rest.replace(/^[\s,;]+/, "").trim() };
}

/** A is an index that somebody opened, B a second-hand list and N that nobody checked it. */
function certaintyOf(chapters: string): PlannedBook["chapters"] {
  const marks = new Set(chapters.match(/\b[ABN]\b/g));
  if (marks.size > 1) return "partly";
  return marks.has("A") ? (chapters === "A" ? "checked" : "partly") : marks.has("B") ? "second-hand" : "unchecked";
}
