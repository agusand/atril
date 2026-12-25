import { hasRead } from "./home.ts";
import { sayParts } from "./parts.ts";
import { stepsOf, stepsOfStage } from "./route.ts";
import { progressOf, sessionOf, type Studies } from "./studies.ts";
import { indexOfPlace } from "./session-state.ts";
import type { Erratum, LibraryBook, PartName, Program, Stage, Step, Work } from "./study-session.ts";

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
  /** How the chapters that are already there are said, by book. */
  const said = new Map<string, Set<string>>();
  for (const { book, parts } of [...written, ...stage.works]) {
    const known = said.get(book) ?? new Set<string>();
    // Only against what came before: two appendices A of the same plan are two.
    const fresh = parts.filter((part) => !known.has(sayParts([part])));
    books.set(book, [...books.get(book) ?? [], ...fresh]);
    said.set(book, new Set([...known, ...fresh.map((part) => sayParts([part]))]));
  }
  return books;
}

/** A stage that uses a book. `what` are its chapters there as the book has them, or nothing when it is the whole of it. */
export interface Use { program: Program; stage: Stage; what: string }

const inBook = new Intl.Collator("es", { numeric: true });
const inOrder = (parts: readonly PartName[]): PartName[] => parts.toSorted((a, b) => inBook.compare(a.number, b.number));

/** What the programs do with a book: the stages that use it, and the readings that begin with it. */
export interface BookReadings { uses: readonly Use[]; steps: readonly Step[] }

/**
 * The same of every book that some stage uses. It goes once through all the programs, which do not change while the application is open, so
 * it is worked out once and not for each book.
 */
export function readingsOfBooks(programs: readonly Program[]): ReadonlyMap<string, BookReadings> {
  const books = new Map<string, { uses: Use[]; steps: Step[] }>();
  const of = (id: string): { uses: Use[]; steps: Step[] } => {
    const known = books.get(id) ?? { uses: [], steps: [] };
    books.set(id, known);
    return known;
  };
  for (const program of programs) {
    for (const stage of program.stages) {
      for (const [id, parts] of readIn(stage)) of(id).uses.push({ program, stage, what: sayParts(inOrder(parts)) });
      for (const step of stepsOfStage(stage)) {
        const main = step.reading?.kind === "book" ? step.reading.books[0] : undefined;
        if (main !== undefined) of(main.id).steps.push(step);
      }
    }
  }
  return books;
}

/**
 * Each book once, in the order of the library: those that some stage reads, with those that can take the place of a main one, and those that
 * are only to consult.
 */
export function shelvesOf(readings: ReadonlyMap<string, BookReadings>, library: readonly LibraryBook[]): { read: LibraryBook[]; toConsult: LibraryBook[] } {
  const isRead = ({ id, isWritten }: LibraryBook): boolean => isWritten || readings.has(id);
  return { read: library.filter(isRead), toConsult: library.filter((book) => !isRead(book)) };
}

/** Whether the person has it for sure. */
export function isOwned(library: readonly LibraryBook[], id: string): boolean {
  return library.some((book) => book.id === id && book.own?.isSure === true);
}

/** The books of a stage: those of its plan or, when it only has readings, those that they read, each one once. */
export function neededBy(stage: Stage): readonly Work[] {
  if (stage.works.length > 0) return stage.works;
  const books = new Map(stepsOfStage(stage).flatMap(({ reading }) => (reading?.kind === "book" ? reading.books.map((book) => [book.id, book] as const) : [])));
  return [...readIn(stage)].flatMap(([id, parts]) => {
    const book = books.get(id);
    return book === undefined ? [] : [{ book: id, title: book.title, short: book.short, parts: inOrder(parts), note: "", isToConsult: false, remarks: [], isChecked: true, doubt: "" }];
  });
}

/** A book of the library is an edition, in one piece to go in an address. No identifier has that sign, so it is always found again. */
export const bookIdOf = (edition: string): string => edition.replace("/", "_");
export const editionOfBook = (id: string): string => id.replace("_", "/");

/** A book of the library by its edition, as the study calls it. */
export function bookOfEdition(library: readonly LibraryBook[], reference: string): LibraryBook | undefined {
  return library.find(({ id }) => `edition:${editionOfBook(id)}` === reference);
}

/** The errata by the printings in which they hold: first those of any copy. */
export function byPrinting(errata: readonly Erratum[]): { printings: Erratum["printings"]; errata: Erratum[] }[] {
  const groups = Map.groupBy(errata, ({ printings }) => (printings === null ? "" : `${printings.from ?? 1} ${printings.to ?? ""}`));
  return [...groups].map(([, same]) => ({ printings: same[0]?.printings ?? null, errata: same }))
    .sort((a, b) => (a.printings === null ? -1 : 0) - (b.printings === null ? -1 : 0));
}
