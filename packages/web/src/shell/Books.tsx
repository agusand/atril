import type { JSX } from "react";
import { sayParts } from "../study/parts.ts";
import { isOwned } from "../study/shelves.ts";
import type { Availability, BookInHand, ExtraBook } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { useBench } from "./bench.ts";
import { Fold } from "./Fold.tsx";
import { Icon } from "./Icon.tsx";
import { authorOf } from "./places.ts";
import { Rich } from "./Rich.tsx";

const words = texts.libro;

/** Opens a book that is somewhere else, and says what one will find: it leaves the application, so it goes in another tab. */
export function BookDoor({ url, how, book = "", part = "" }: { url: string; how: Availability; book?: string; part?: string }): JSX.Element {
  const said = words.how(how);
  return (
    <a className="button plain" href={url} target="_blank" rel="noreferrer">
      <Icon name="outside" />{words.open(book, part)}{said !== "" && <span className="faint">{" "}{said}</span>}<span className="visually-hidden">. {words.outside}</span>
    </a>
  );
}

/** The doors of what is read of some books. One that the person has on paper needs none. */
export function BookDoors({ books }: { books: readonly (Pick<BookInHand, "doors" | "short" | "id"> & Availability)[] }): JSX.Element {
  const { library } = useBench();
  return <>{books.filter(({ id }) => !isOwned(library, id)).flatMap((book) => book.doors.map(({ url, parts }) => (
    <BookDoor key={book.id + url} url={url} how={book} book={books.length > 1 ? authorOf(book.short) : ""} part={book.doors.length > 1 ? sayParts(parts) : ""} />
  )))}</>;
}

/** Which books they are, for whoever never saw them. Those of the person need no presentation. */
export function WhichBooks({ books }: { books: readonly BookInHand[] }): JSX.Element {
  const { library } = useBench();
  return <>{books.filter(({ id }) => !isOwned(library, id)).map(({ id, title, authors, edition }) => (
    <p key={id} className="which-book faint">{words.who(title, authors)}.{edition !== "" && <> <Rich as="span" html={edition} />.</>}</p>
  ))}</>;
}

/** What to know of a book that is not of the person: in sight in the first reading that has it, and one gesture away in the others. */
export function BookNotes({ books }: { books: readonly BookInHand[] }): JSX.Element | null {
  const { library } = useBench();
  const noted = books.filter(({ id, note }) => note !== "" && !isOwned(library, id));
  return noted.length === 0 ? null : <div className="book-notes">{noted.map(({ id, short, note, isFirst }) => <Fold key={id} name={words.note(authorOf(short))} startsOpen={isFirst}><Rich html={note} /></Fold>)}</div>;
}

/** Something to read for whoever wants more. */
export function Extra({ book: { id, title, authors, note, doors, ...how } }: { book: ExtraBook }): JSX.Element {
  const { library } = useBench();
  const said = words.how(how);
  const outside = isOwned(library, id) ? [] : doors;
  return (
    <p className="soft"><b>{words.who(title, authors)}</b>. <Rich as="span" html={note} />{outside.map(({ url, parts }) => (
      <span key={url}> <a className="more-link" href={url} target="_blank" rel="noreferrer">{outside.length > 1 ? words.open("", sayParts(parts)) : words.openIt}<span className="visually-hidden">. {words.outside}</span></a>{said !== "" && <span className="faint"> ({said})</span>}</span>
    ))}</p>
  );
}
