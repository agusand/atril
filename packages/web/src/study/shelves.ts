import { hasRead } from "./home.ts";
import { sayParts } from "./parts.ts";
import { stepsOf, stepsOfStage } from "./route.ts";
import { progressOf, sessionOf, type Studies } from "./studies.ts";
import { indexOfPlace } from "./session-state.ts";
import type { Erratum, LibraryBook, PartName, Program, Stage, Step } from "./study-session.ts";

/** Where one is in a book: the step that is reading it, and its page if it has pages. */
export interface Ribbon { step: Step; page: number | null }

/** The books that one is reading, by their identifier. If several steps read the same one, that of the last step that was open. */
export function ribbonsOf(programs: readonly Program[], studies: Studies, lasts: Readonly<Record<string, string>>): ReadonlyMap<string, Ribbon> {
  const open = stepsOf(programs).filter((step) => progressOf(step, studies) === "started" && hasRead(step, sessionOf(step, studies)));
  const last = (step: Step): number => (Object.values(lasts).includes(step.activity) ? 1 : 0);
  return new Map(open.sort((a, b) => last(a) - last(b)).flatMap((step): [string, Ribbon][] => {
    const { reading } = step;
    if (reading?.kind !== "book") return [];
    const leaf = reading.leaves[indexOfPlace(step, sessionOf(step, studies).place)];
    const book = reading.books[reading.sections[leaf?.section ?? -1]?.book ?? -1];
    return leaf === undefined || book === undefined ? [] : [[book.id, { step, page: leaf.page }]];
  }));
}

/** What a stage reads of each book, in the order in which each one is opened. A chapter that is read again is said once. */
function readIn(stage: Stage): Map<string, PartName[]> {
  const written = stepsOfStage(stage).flatMap(({ reading }) => (reading?.kind === "book"
    ? reading.books.map(({ id }, i) => ({ book: id, parts: reading.sections.filter((section) => section.book === i) })) : []));
  const books = new Map<string, PartName[]>();
  for (const { book, parts } of [...written, ...stage.works]) {
    const known = books.get(book) ?? [];
    books.set(book, [...known, ...parts.filter((part) => !known.some((each) => sayParts([each]) === sayParts([part])))]);
  }
  return books;
}

/** A stage that uses a book. `what` are its chapters there as the book has them, or nothing when it is the whole of it. */
export interface Use { program: Program; stage: Stage; what: string }

const inBook = new Intl.Collator("es", { numeric: true });

export function usesOf(programs: readonly Program[], { id }: Pick<LibraryBook, "id">): Use[] {
  return programs.flatMap((program) => program.stages.flatMap((stage) => {
    const parts = readIn(stage).get(id);
    return parts === undefined ? [] : [{ program, stage, what: sayParts(parts.toSorted((a, b) => inBook.compare(a.number, b.number))) }];
  }));
}

/** A book in a stage. The same one can stand in several, and it is only studied, and has its ribbon, in those whose steps read it. */
export interface Standing { book: LibraryBook; isStudied: boolean; ribbon: Ribbon | undefined }

export function booksOfStage(library: readonly LibraryBook[], stage: Stage, ribbons: ReadonlyMap<string, Ribbon>): Standing[] {
  const steps = stepsOfStage(stage);
  return [...readIn(stage).keys()].flatMap((id) => library.find((book) => book.id === id) ?? []).map((book) => {
    const ribbon = ribbons.get(book.id);
    return {
      book, isStudied: steps.some(({ reading }) => reading?.kind === "book" && reading.books.some(({ id }) => id === book.id)),
      ribbon: ribbon !== undefined && steps.includes(ribbon.step) ? ribbon : undefined,
    };
  });
}

/** Each book once: those that some stage reads, in the order of the library, and those that are only to consult. */
export function shelvesOf(programs: readonly Program[], library: readonly LibraryBook[]): { read: LibraryBook[]; toConsult: LibraryBook[] } {
  const used = new Set(programs.flatMap((program) => program.stages.flatMap((stage) => [...readIn(stage).keys()])));
  return { read: library.filter(({ id }) => used.has(id)), toConsult: library.filter(({ id }) => !used.has(id)) };
}

/** The errata by the printings in which they hold: first those of any copy. */
export function byPrinting(errata: readonly Erratum[]): { printings: Erratum["printings"]; errata: Erratum[] }[] {
  const groups = Map.groupBy(errata, ({ printings }) => (printings === null ? "" : `${printings.from ?? 1} ${printings.to ?? ""}`));
  return [...groups].map(([, same]) => ({ printings: same[0]?.printings ?? null, errata: same }))
    .sort((a, b) => (a.printings === null ? -1 : 0) - (b.printings === null ? -1 : 0));
}

/** The stages of the trunk, and which of them have something to study. The other kinds have numbers of their own. */
export function trunkOf({ stages }: Program): { trunk: Stage[]; ready: Stage[] } {
  const trunk = stages.filter(({ kind }) => kind === "trunk");
  return { trunk, ready: trunk.filter((stage) => stepsOfStage(stage).length > 0) };
}

/** The stage where one is: that of the step where one goes on, or the last one written if nothing is left. */
export function stageOf({ stages }: Program, step: Step | null): string | null {
  return (stages.find((stage) => stepsOfStage(stage).some((each) => each === step)) ?? stages.findLast((stage) => stepsOfStage(stage).length > 0) ?? stages[0])?.id ?? null;
}
