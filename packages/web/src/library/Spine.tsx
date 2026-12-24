import type { JSX } from "react";
import type { Link } from "../navigation.ts";
import type { Ribbon } from "../study/shelves.ts";
import { surnameOf } from "../study/parts.ts";
import type { LibraryBook } from "../study/study-session.ts";
import { texts } from "../texts.ts";

/** Who wrote a book, as one says it: "Goldstein, Poole, Safko". */
export const peopleOf = ({ authors }: LibraryBook): string => authors.map(surnameOf).join(", ");

/** Books are not all as tall nor as thick. This is only drawing: nobody measured them. */
const heights = ["100%", "91%", "96%", "86%", "94%"];

/** The back of a book on a shelf. It is a link to its card. `isStudied` is whether the stage where it stands has steps that read it. */
export function Spine({ book, isStudied, ribbon, link }: { book: LibraryBook; isStudied: boolean; ribbon: Ribbon | undefined; link: Link }): JSX.Element {
  const first = peopleOf(book).split(", ")[0] ?? "";
  const size = [...book.id].reduce((sum, letter) => sum + letter.charCodeAt(0), 0);
  return (
    <a className="spine" {...link} data-cover={book.cover} data-planned={!isStudied || undefined} style={{ height: heights[size % heights.length] }}
      aria-label={texts.biblioteca.spine(book.title, peopleOf(book), ribbon === undefined ? null : ribbon.page)} data-open={ribbon !== undefined || undefined}>
      <span className="spine-title" aria-hidden="true" lang="en">{book.title}</span>
      {first !== "" && <span className="spine-author" aria-hidden="true">{first}</span>}
      {ribbon !== undefined && <span className="spine-ribbon" aria-hidden="true">{ribbon.page}</span>}
    </a>
  );
}
