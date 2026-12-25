import type { Content } from "academic-content";
import { bookIdOf, editionOfBook } from "../src/study/shelves.ts";
import type { Erratum, LibraryBook, Program } from "../src/study/study-session.ts";
import { availabilityOf, editionOf, partOf, printingsOf, shortNameOf, type Edition } from "./catalogue.ts";
import { renderBlock, renderInline } from "./markdown.ts";
import type { OwnBook } from "./own-books.ts";

/**
 * Every book of the programs, once: those of their readings, in the order in which they are read and with those that can take their place,
 * and those that only a planned stage names. After them, those that the person has and no program reads.
 */
export function buildLibrary(content: Content, programs: readonly Program[], own: readonly OwnBook[] = []): LibraryBook[] {
  const stages = programs.flatMap((program) => program.stages);
  const written = new Set(stages.flatMap(({ phases }) => phases.flatMap(({ steps }) => steps.flatMap(({ activity, reading }) => [
    ...(reading?.kind === "book" ? reading.books.map(({ id }) => id) : []),
    ...(content.activities.get(activity)?.resources ?? []).filter(({ role }) => role === "alternative").map(({ edition }) => bookIdOf(edition)),
  ]))));
  const all = new Set([...written, ...stages.flatMap(({ works }) => works.map(({ book }) => book))]);
  const read = [...all].map((id) => ({ id, ...editionOf(content, editionOfBook(id)) }));
  const toConsult = own.filter((book) => !read.some(({ work }) => work.id === book.work));
  return [
    ...read.map(({ id, work, edition }): LibraryBook => ({
      id, title: edition.title ?? work.title, isTitleUnsure: work.titleToConfirm ?? false, authors: work.authors ?? [],
      edition: renderInline(edition.designation ?? ""), note: renderBlock(edition.note ?? ""), short: shortNameOf(content, work),
      isWritten: written.has(id), url: edition.url ?? null, terms: renderInline(edition.access?.terms ?? ""), ...availabilityOf(edition), own: ownOf(own.find((book) => book.work === work.id)), errata: errataOf(edition),
    })),
    ...toConsult.map((book): LibraryBook => {
      const id = idOf(book);
      return { id, title: book.title, isTitleUnsure: false, authors: book.authors, edition: "", note: "", short: book.authors[0] ?? book.title, isWritten: false, url: null, terms: "", isFree: false, language: null, own: ownOf(book), errata: [] };
    }),
  ];
}

function ownOf(book: OwnBook | undefined): LibraryBook["own"] {
  return book === undefined ? null : { isSure: book.isSure, known: renderInline(book.known), check: renderInline(book.check) };
}

/** Never that of a book of the catalogue, which has a "_". */
function idOf({ authors, title }: OwnBook): string {
  return [...authors.slice(0, 1), title].join(" ").normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function errataOf(edition: Edition): Erratum[] {
  return (edition.errata ?? []).map(({ parts = [], pages, says, correction, printings }) => ({
    page: pages?.from ?? null, section: parts.map((id) => partOf(edition, id).number ?? "").filter(Boolean).join(", "),
    says: says === undefined ? null : renderInline(says), correction: renderInline(correction), printings: printingsOf({ printings }),
  })).sort((a, b) => (a.page ?? 0) - (b.page ?? 0));
}
