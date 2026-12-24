import type { JSX, RefObject } from "react";
import type { Link } from "../navigation.ts";
import { byPrinting, shelvesOf, usesOf, type Ribbon, type Standing } from "../study/shelves.ts";
import { stageKinds, type LibraryBook, type Program } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { BookCard } from "./BookCard.tsx";
import { nameOf, Spine } from "./Spine.tsx";

const words = texts.biblioteca;

export interface LibraryProps {
  programs: readonly Program[];
  library: readonly LibraryBook[];
  ribbons: ReadonlyMap<string, Ribbon>;
  /** The book that is out of its shelf. */
  open: string | null;
  linkToBook: (book: string) => Link;
  linkToStep: (activity: string) => Link;
  linkToStage: (program: string, stage: string) => Link;
  onClose: () => void;
  title: RefObject<HTMLHeadingElement | null>;
}

/** The books of all the programs, standing where they are read: a shelf for each stage. */
export function Library({ programs, library, ribbons, open, linkToBook, linkToStep, linkToStage, onClose, title }: LibraryProps): JSX.Element {
  const shelves = shelvesOf(programs, library, ribbons);
  const toConsult = library.filter(({ shelves: where }) => where.length === 0);
  const reading = library.filter(({ id }) => ribbons.has(id));
  const book = library.find(({ id }) => id === open);
  const spines = (books: readonly Standing[]): JSX.Element => <div className="spines">{books.map((each) => <Spine key={each.book.id} {...each} link={linkToBook(each.book.id)} />)}</div>;
  return (
    <div className="library">
      <header>
        <h1 ref={title} tabIndex={-1}>{words.title}</h1>
        <p className="lead">{reading.length === 0 ? words.what(library.length - toConsult.length) : <>{words.reading} {reading.map((each, i) => (
          <span key={each.id}>{i > 0 && (i === reading.length - 1 ? " y " : ", ")}<a {...linkToBook(each.id)} lang="en">{nameOf(each)}</a>{words.byPage(ribbons.get(each.id)?.page ?? null)}</span>
        ))}.</>}</p>
        <p className="quiet samples"><span className="sample" aria-hidden="true" />{words.isWritten}<span className="sample" data-planned aria-hidden="true" />{words.isPlanned}</p>
      </header>
      {programs.flatMap((program) => stageKinds.map((kind) => {
        const own = shelves.filter((shelf) => shelf.program === program && shelf.stage.kind === kind);
        // What is read first needs no name, unless it is of one program among several.
        const name = kind !== "trunk" ? texts.ruta.kinds[kind] : programs.length > 1 ? program.title : null;
        return own.length > 0 && (
          <section key={`${program.id} ${kind}`}>
            {name !== null && <h2>{name}</h2>}
            <div className="bookcase">{own.map(({ stage, books }) => (
              <div key={stage.id}>{spines(books)}<h3><a {...linkToStage(program.id, stage.id)}>{kind === "trunk" && <span>{stage.number}</span>}{stage.title}</a></h3></div>
            ))}</div>
          </section>
        );
      }))}
      {toConsult.length > 0 && <section><h2>{words.toConsult}</h2><div className="bookcase"><div>{spines(toConsult.map((each) => ({ book: each, isStudied: false, ribbon: undefined })))}<span className="plank" /></div></div></section>}
      {book !== undefined && (
        <BookCard key={book.id} book={book} ribbon={ribbons.get(book.id)} uses={usesOf(programs, book)} errata={byPrinting(book.errata)}
          stages={shelves.filter(({ books }) => books.some((each) => each.book === book))} linkToStep={linkToStep} linkToStage={linkToStage} onClose={onClose} />
      )}
    </div>
  );
}
