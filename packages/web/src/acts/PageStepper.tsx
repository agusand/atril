import type { JSX } from "react";
import { readingPages } from "../study/session-state.ts";
import type { StudySession } from "../study/study-session.ts";
import { texts } from "../texts.ts";

interface Props {
  session: StudySession;
  page: number;
  turnTo: (page: number) => void;
  /** Id of the text that names it, when the act asks for the page with words. */
  labelledBy?: string;
}

/** The page of the book, and one step back or forward inside the reading. */
export function PageStepper({ session, page, turnTo, labelledBy }: Props): JSX.Element {
  const { first, last } = readingPages(session);
  const words = texts.leer;
  return (
    <div className="page-now" role={labelledBy === undefined ? undefined : "group"} aria-labelledby={labelledBy}>
      <button type="button" className="turn" aria-label={words.previous} disabled={page === first} onClick={() => turnTo(page - 1)}><span aria-hidden="true">−</span></button>
      <p aria-live="polite"><span className="visually-hidden">{words.where} </span><span key={page} className="page-number">{page}</span></p>
      <button type="button" className="turn" aria-label={words.next} disabled={page === last} onClick={() => turnTo(page + 1)}><span aria-hidden="true">+</span></button>
    </div>
  );
}
