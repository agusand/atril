import type { JSX } from "react";
import { indexOfPlace } from "../study/session-state.ts";
import type { StudySession } from "../study/study-session.ts";
import { surnameOf } from "../study/parts.ts";
import { texts } from "../texts.ts";
import { toRead } from "./places.ts";

/** The books of a session, closed, standing on the ledge. The ribbon shows where the person is, when `marked`. */
function Books({ session, place = null }: { session: StudySession; place?: string | null }): JSX.Element | null {
  const { reading } = session;
  if (reading?.kind !== "book") return null;
  const leaf = reading.leaves[indexOfPlace(session, place)];
  const open = leaf === undefined ? undefined : reading.sections[leaf.section]?.book;
  return (
    <div className="books">{reading.books.map(({ title, authors, cover }, i) => (
      <Cover key={title} title={title} authors={authors} cover={cover} caption={toRead(reading, i)} marker={place !== null && open === i ? leaf?.page ?? null : null} />
    ))}</div>
  );
}

/** A sheet next to the books of its activity, or alone when it has none. `place` is where the ribbon goes, if anywhere. */
export function BesideBooks({ session, place = null, children }: { session: StudySession; place?: string | null; children: JSX.Element }): JSX.Element {
  return session.reading?.kind === "book" ? <div className="with-book"><Books session={session} place={place} />{children}</div> : children;
}

export interface CoverProps { title: string; authors: readonly string[]; cover: number; caption?: string; marker?: number | null }

export function Cover({ title, authors, cover, caption, marker = null }: CoverProps): JSX.Element {
  return (
    <figure className="book-place">
      <div className="book" data-cover={cover}>
        <span className="book-pages" aria-hidden="true" />
        <span className="book-spine" aria-hidden="true" />
        <div className="book-cover">
          <p className="book-title" lang="en">{title}</p>
          <p className="book-authors">{authors.map(surnameOf).join(", ")}</p>
        </div>
        {marker !== null && <span className="ribbon" aria-hidden="true"><b>{marker}</b></span>}
      </div>
      {caption !== undefined && <figcaption>{texts.toRead(caption)}</figcaption>}
    </figure>
  );
}
