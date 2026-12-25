import type { JSX } from "react";
import { sayParts } from "../study/parts.ts";
import { isOwned } from "../study/shelves.ts";
import type { StudySession } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { BookDoors, BookNotes, WhichBooks } from "./Books.tsx";
import { useBench } from "./bench.ts";
import { Fold } from "./Fold.tsx";
import { authorOf, placeOfRemark, sayPages } from "./places.ts";
import { Rich } from "./Rich.tsx";

const words = texts.otherWay;

/** The same reading with another book, for whoever has it: closed, below what is read. It has no state of its own. */
export function OtherWays({ session: { activity, reading, alternatives } }: { session: StudySession }): JSX.Element | null {
  const { library } = useBench();
  if (reading?.kind !== "book" || alternatives.length === 0) return null;
  return (
    <div className="other-ways" key={activity}>{alternatives.map(({ words: said, reading: other }) => other.books.map((book) => (
      <Fold key={book.id} name={words.name(authorOf(book.short))}>
        <WhichBooks books={[book]} />
        {said === "" ? <p>{words.instead([...new Set(reading.books.map(({ short }) => authorOf(short)))])}</p> : <Rich html={said} />}
        {(said === "" || sayPages(other) !== "") && <p className="first-capital strong">{words.what(sayParts(other.sections), sayPages(other))}</p>}
        {book.use !== "" && <Rich as="p" html={book.use} />}
        <p>{words.same}</p>
        <div className="actions"><BookDoors books={[book]} /></div>
        {other.remarks.length > 0 && <ul className="remarks">{other.remarks.map((remark) => (
          <li key={remark.kind + remark.html}><b>{words.remark(remark, placeOfRemark(other, remark))}.</b> {remark.says !== null && <>{texts.leer.says} <Rich as="span" html={remark.says} />. </>}<Rich as="span" html={remark.html} /></li>
        ))}</ul>}
        {isOwned(library, book.id) ? <Fold name={texts.hand.copy(book.title)}><Rich as="p" html={book.edition} />{book.note !== "" && <Rich html={book.note} />}</Fold> : <BookNotes books={[book]} />}
      </Fold>
    )))}</div>
  );
}
