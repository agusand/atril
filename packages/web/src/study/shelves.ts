import { indexOfPlace, toRead } from "../shell/places.ts";
import { stepsOf } from "./address.ts";
import { hasRead } from "./home.ts";
import { progressOf, sessionOf, type Studies } from "./studies.ts";
import type { CareerStage, Erratum, LibraryBook, Program, Stage, StudySession } from "./study-session.ts";

/** Where one is in a book: the step that is reading it, and its page if it has pages. */
export interface Ribbon { step: StudySession; page: number | null }

/** The books that one is reading, by their identifier. If several steps read the same one, that of the last step that was open. */
export function ribbonsOf(programs: readonly Program[], studies: Studies, lasts: Readonly<Record<string, string>>): ReadonlyMap<string, Ribbon> {
  const open = stepsOf(programs).filter((step) => progressOf(step, studies) === "started" && hasRead(step, sessionOf(step, studies)));
  const last = (step: StudySession): number => (Object.values(lasts).includes(step.activity) ? 1 : 0);
  return new Map(open.sort((a, b) => last(a) - last(b)).flatMap((step): [string, Ribbon][] => {
    const { reading } = step;
    if (reading?.kind !== "book") return [];
    const leaf = reading.leaves[indexOfPlace(step, sessionOf(step, studies).place)];
    const book = reading.books[reading.sections[leaf?.section ?? -1]?.book ?? -1];
    return leaf === undefined || book === undefined ? [] : [[book.id, { step, page: leaf.page }]];
  }));
}

/** The steps that read a book, each with what it reads of it. */
export function usesOf(programs: readonly Program[], { id }: LibraryBook): { step: StudySession; what: string }[] {
  return stepsOf(programs).flatMap((step) => {
    const { reading } = step;
    const at = reading?.kind === "book" ? reading.books.findIndex((book) => book.id === id) : -1;
    return reading?.kind !== "book" || at === -1 ? [] : [{ step, what: toRead(reading, at) }];
  });
}

/** A book in a stage. The same one can stand in several, and it is only studied, and has its ribbon, in those whose steps read it. */
export interface Standing { book: LibraryBook; isStudied: boolean; ribbon: Ribbon | undefined }
/** A shelf: what a stage reads. */
export interface Shelf { program: Program; stage: CareerStage; books: Standing[] }

/** The books by stage, in the order of each career. One that several stages read stands in all of them. */
export function shelvesOf(programs: readonly Program[], library: readonly LibraryBook[], ribbons: ReadonlyMap<string, Ribbon>): Shelf[] {
  return programs.flatMap((program) => program.career.map((stage) => ({ program, stage, books: booksOfStage(library, program, stage.id, ribbons) })))
    .filter(({ books }) => books.length > 0);
}

export function booksOfStage(library: readonly LibraryBook[], { id: program, stages }: Program, stage: string, ribbons: ReadonlyMap<string, Ribbon>): Standing[] {
  const steps = stages.find(({ id }) => id === stage)?.steps ?? [];
  return library.filter(({ shelves }) => shelves.some((shelf) => shelf.program === program && shelf.stage === stage)).map((book) => {
    const ribbon = ribbons.get(book.id);
    return {
      book, isStudied: steps.some(({ reading }) => reading?.kind === "book" && reading.books.some(({ id }) => id === book.id)),
      ribbon: ribbon !== undefined && steps.includes(ribbon.step) ? ribbon : undefined,
    };
  });
}

/** The errata by the printings in which they hold: first those of any copy. */
export function byPrinting(errata: readonly Erratum[]): { printings: Erratum["printings"]; errata: Erratum[] }[] {
  const groups = Map.groupBy(errata, ({ printings }) => (printings === null ? "" : `${printings.from ?? 1} ${printings.to ?? ""}`));
  return [...groups].map(([, same]) => ({ printings: same[0]?.printings ?? null, errata: same }))
    .sort((a, b) => (a.printings === null ? -1 : 0) - (b.printings === null ? -1 : 0));
}

/** The stages of the trunk, and which of them have something to study. The other kinds have numbers of their own. */
export function trunkOf({ career, stages }: Program): { trunk: CareerStage[]; ready: Stage[] } {
  const trunk = career.filter(({ kind }) => kind === "trunk");
  return { trunk, ready: stages.filter(({ id }) => trunk.some((stage) => stage.id === id)) };
}

/** The stage where one is: that of the step where one goes on, or the last one written if nothing is left. */
export function stageOf({ stages }: Program, step: StudySession | null): string | null {
  return (stages.find(({ steps }) => steps.some((each) => each === step)) ?? stages.at(-1))?.id ?? null;
}
