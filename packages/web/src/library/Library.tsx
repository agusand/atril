import type { JSX, RefObject } from "react";
import type { Link } from "../navigation.ts";
import { byPrinting, shelvesOf, usesOf, type Ribbon } from "../study/shelves.ts";
import type { LibraryBook, Program } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { BookCard } from "./BookCard.tsx";
import { Spine } from "./Spine.tsx";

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

/** The books of all the programs, each one once, in the order in which they are read. Taken out, a book says where it is used. */
export function Library({ programs, library, ribbons, open, linkToBook, linkToStep, linkToStage, onClose, title }: LibraryProps): JSX.Element {
  const { read, toConsult } = shelvesOf(programs, library);
  const reading = library.filter(({ id }) => ribbons.has(id));
  const book = library.find(({ id }) => id === open);
  const spines = (books: readonly LibraryBook[]): JSX.Element => (
    <ul className="spines all-books">{books.map((each) => <li key={each.id}><Spine book={each} isStudied={each.isWritten} ribbon={ribbons.get(each.id)} link={linkToBook(each.id)} /></li>)}</ul>
  );
  return (
    <div className="library">
      <header>
        <h1 ref={title} tabIndex={-1}>{words.title}</h1>
        <p className="lead">{reading.length === 0 ? words.what(read.length) : <>{words.reading} {reading.map((each, i) => (
          <span key={each.id}>{i > 0 && (i === reading.length - 1 ? " y " : ", ")}<a {...linkToBook(each.id)} lang="en">{each.title}</a>{words.byPage(ribbons.get(each.id)?.page ?? null)}</span>
        ))}.</>}</p>
        <p className="quiet samples"><span className="sample" aria-hidden="true" />{words.isWritten}<span className="sample" data-planned aria-hidden="true" />{words.isPlanned}</p>
      </header>
      {spines(read)}
      {toConsult.length > 0 && <section><h2>{words.toConsult}</h2>{spines(toConsult)}</section>}
      {book !== undefined && (
        <BookCard key={book.id} book={book} ribbon={ribbons.get(book.id)} uses={usesOf(programs, book)} errata={byPrinting(book.errata)} isShared={programs.length > 1}
          linkToStep={linkToStep} linkToStage={linkToStage} onClose={onClose} />
      )}
    </div>
  );
}
