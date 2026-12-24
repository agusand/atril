import type { Content } from "academic-content";
import type { Book, Erratum, LibraryBook, Program } from "../src/study/study-session.ts";
import { isSameBook, type PlannedBook } from "./bibliography.ts";
import { COVERS, type Plans } from "./build-program.ts";
import { editionOf, editionOfBook, partOf, printingsOf, type Edition } from "./catalogue.ts";
import { renderInline } from "./markdown.ts";

/** Every book of the programs, once: those that their steps read, with what the catalogue says, and those that only a plan names. */
export function buildLibrary(content: Content, programs: readonly Program[], plans: Plans): LibraryBook[] {
  const read = new Map<string, LibraryBook>();
  for (const program of programs) {
    for (const { id: stage, steps } of program.stages) {
      for (const book of steps.flatMap(({ reading }) => (reading?.kind === "book" ? reading.books : []))) {
        const shelves = read.get(book.id)?.shelves ?? [];
        read.set(book.id, { ...writtenBook(content, book), shelves: add(shelves, { program: program.id, stage }) });
      }
    }
  }
  const library = [...read.values()];
  for (const program of programs) {
    for (const planned of plans.get(program.id)?.books ?? []) {
      const shelves = planned.stages.map((stage) => ({ program: program.id, stage }));
      const at = library.findIndex((book) => book.id === planned.id || isSameBook(book, planned));
      const known = library[at];
      if (known === undefined) library.push(plannedBook(planned, shelves));
      else library[at] = { ...known, own: known.own ?? planned.own, shelves: shelves.reduce(add, known.shelves) };
    }
  }
  return library;
}

type Shelves = LibraryBook["shelves"];
function add(shelves: Shelves, shelf: Shelves[number]): Shelves {
  return shelves.some(({ program, stage }) => program === shelf.program && stage === shelf.stage) ? shelves : [...shelves, shelf];
}

function writtenBook(content: Content, { id, title, authors, edition: designation, note, cover }: Book): Omit<LibraryBook, "shelves"> {
  const { edition } = editionOf(content, editionOfBook(id));
  const errata = (edition.errata ?? []).map((erratum) => erratumOf(edition, erratum)).sort((a, b) => (a.page ?? 0) - (b.page ?? 0));
  return { id, title, authors, edition: renderInline(designation), note, cover, errata, chapters: null, own: null, isWritten: true };
}

function erratumOf(edition: Edition, { parts = [], pages, says, correction, printings }: NonNullable<Edition["errata"]>[number]): Erratum {
  return {
    page: pages?.from ?? null, section: parts.map((id) => partOf(edition, id).number ?? "").filter(Boolean).join(", "),
    says: says === undefined ? null : renderInline(says), correction: renderInline(correction),
    printings: printingsOf({ printings }),
  };
}

function plannedBook({ id, title, authors, edition, chapters, own }: PlannedBook, shelves: Shelves): LibraryBook {
  const cover = [...id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0) % COVERS;
  return { id, title, authors, edition: renderInline(edition), note: "", cover, errata: [], chapters, own, isWritten: false, shelves };
}
