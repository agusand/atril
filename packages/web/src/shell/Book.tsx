import type { JSX } from "react";
import { readingPages } from "../study/session-state.ts";
import type { StudySession } from "../study/study-session.ts";
import { texts } from "../texts.ts";

/** The book, closed, standing on the ledge. The ribbon shows where the marker was left. */
export function Book({ session, marker = null }: { session: StudySession; marker?: number | null }): JSX.Element {
  const { book } = session;
  const { first, last } = readingPages(session);
  const [from, to] = [book.sections[0], book.sections.at(-1)];
  return (
    <figure className="book-place">
      <div className="book">
        <span className="book-pages" aria-hidden="true" />
        <span className="book-spine" aria-hidden="true" />
        <div className="book-cover">
          <p className="book-title" lang="en">{book.title}</p>
          <p className="book-authors">{book.authors.map((name) => name.split(" ").at(-1)).join(", ")}</p>
        </div>
        {marker !== null && <span className="ribbon" aria-hidden="true"><b>{marker}</b></span>}
      </div>
      <figcaption>{book.edition}. {from?.number} a {to?.number}, {texts.pages(first, last)}</figcaption>
    </figure>
  );
}
