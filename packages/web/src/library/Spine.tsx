import type { JSX } from "react";
import type { Link } from "../navigation.ts";
import type { Ribbon } from "../study/shelves.ts";
import type { LibraryBook } from "../study/study-session.ts";
import { texts } from "../texts.ts";

/** Who wrote a book, as one says it: "Goldstein, Poole, Safko". The plan already names them so. */
export const peopleOf = ({ authors, isWritten }: LibraryBook): string => authors.map((name) => (isWritten ? name.split(" ").at(-1) : name)).join(", ");
export const nameOf = (book: LibraryBook): string => book.title ?? peopleOf(book);

/** Books are not all as tall nor as thick. This is only drawing: nobody measured them. */
const heights = ["100%", "91%", "96%", "86%", "94%"];

/** The back of a book on a shelf. It is a link to its card. `isStudied` is whether the stage where it stands has steps that read it. */
export function Spine({ book, isStudied, ribbon, link }: { book: LibraryBook; isStudied: boolean; ribbon: Ribbon | undefined; link: Link }): JSX.Element {
  const first = peopleOf(book).split(", ")[0] ?? "";
  const size = [...book.id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  return (
    <a className="spine" {...link} data-cover={book.cover} data-planned={!isStudied || undefined} style={{ height: heights[size % heights.length] }}
      aria-label={texts.biblioteca.spine(nameOf(book), peopleOf(book), ribbon === undefined ? null : ribbon.page)} data-open={ribbon !== undefined || undefined}>
      <span className="spine-title" aria-hidden="true" lang="en">{nameOf(book)}</span>
      {book.title !== null && <span className="spine-author" aria-hidden="true">{first}</span>}
      {ribbon !== undefined && <span className="spine-ribbon" aria-hidden="true">{ribbon.page}</span>}
    </a>
  );
}
