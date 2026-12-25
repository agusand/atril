import { useDeferredValue, useEffect, useId, useRef, useState, type JSX, type RefObject } from "react";
import { useBench } from "../shell/bench.ts";
import { Choices } from "../shell/Choices.tsx";
import { Fold, Folding } from "../shell/Fold.tsx";
import { Icon } from "../shell/Icon.tsx";
import { BookDoor } from "../shell/Books.tsx";
import { authorOf, mainBookOf } from "../shell/places.ts";
import { Rich } from "../shell/Rich.tsx";
import { Sign } from "../shell/Sign.tsx";
import { addressOfPart } from "../study/address.ts";
import { surnameOf } from "../study/parts.ts";
import { countOf, statusOf } from "../study/route.ts";
import { byPrinting, ribbonsOf, shelvesOf, type BookReadings, type Ribbon } from "../study/shelves.ts";
import { progressOf } from "../study/studies.ts";
import type { LibraryBook } from "../study/study-session.ts";
import { texts } from "../texts.ts";

const words = texts.biblioteca;
type Filter = keyof typeof words.filters;
const filters = [["all", words.filters.all], ["own", words.filters.own], ["missing", words.filters.missing]] as const satisfies readonly (readonly [Filter, string])[];

/** Of a book that is only to consult. */
const NOTHING: BookReadings = { uses: [], steps: [] };

/** The books of all the programs, each one once. Unfolded, a book says what is read of it, in which stages, and which copy is assumed. */
export function Library({ open, isBack, title }: { open: string | null; isBack: boolean; title: RefObject<HTMLHeadingElement | null> }): JSX.Element {
  const { programs, library, readings, view: { studies, lasts } } = useBench();
  const [filter, setFilter] = useState<Filter>("all");
  const ribbons = ribbonsOf(programs, studies, lasts);
  const shown = library.filter(({ own }) => filter === "all" || (filter === "own") === (own !== null));
  const { read, toConsult } = shelvesOf(readings, shown);
  const shelves = [
    { name: words.shelves.written, books: read.filter(({ isWritten }) => isWritten) },
    { name: words.shelves.planned, books: read.filter(({ isWritten }) => !isWritten) },
    { name: words.shelves.toConsult, books: toConsult },
  ];
  return (
    <div className="sheet-page wide">
      <header className="page-heading">
        <div><h1 ref={title} tabIndex={-1} className="page-title">{words.title}</h1><p className="soft">{words.what}</p></div>
        <Choices name={words.filter} value={filter} options={filters} onChoose={setFilter} />
      </header>
      {shown.length === 0 && <p className="empty">{words.none}</p>}
      {shelves.filter(({ books }) => books.length > 0).map(({ name, books }) => (
        <section key={name} className="part"><h2>{name}</h2><ul className="rows">{books.map((book) => <Row key={book.id} book={book} ribbon={ribbons.get(book.id)} isChosen={book.id === open} isBack={isBack} />)}</ul></section>
      ))}
    </div>
  );
}

/** One that comes in the address is open and in sight. Coming back to it, the list stays where it was left. */
function Row({ book, ribbon, isChosen, isBack }: { book: LibraryBook; ribbon: Ribbon | undefined; isChosen: boolean; isBack: boolean }): JSX.Element {
  const { readings, view: { studies } } = useBench();
  const [isOpen, setOpen] = useState(isChosen);
  const row = useRef<HTMLLIElement>(null);
  const id = useId();
  useEffect(() => {
    if (!isChosen) return;
    setOpen(true);
    if (!isBack) row.current?.scrollIntoView({ block: "start" });
  }, [isChosen, isBack]);
  const read = readings.get(book.id) ?? NOTHING;
  const { steps } = read;
  return (
    <li ref={row}>
      <button type="button" className="row book" aria-expanded={isOpen} aria-controls={id} onClick={() => setOpen(!isOpen)}>
        <Icon name="unfold" /><span className="row-title">{authorOf(book.short)}</span><span className="row-about">{book.title}</span>
        <span className="row-datum">
          {book.own === null && book.isFree && <span className="owned">{texts.libro.free}</span>}
          {book.own !== null && <span className="owned">{book.own.isSure ? words.own : words.maybeOwn}</span>}
          <span>{steps.length > 0 ? words.reads(countOf(steps, (step) => progressOf(step, studies) === "closed")) : words.someStages(read.uses.map(({ stage }) => words.kindOf[stage.kind](stage.number)))}</span>
        </span>
      </button>
      <Folding id={id} isOpen={isOpen}><Inside book={book} ribbon={ribbon} read={read} isWhole={isChosen && isBack} /></Folding>
    </li>
  );
}

/** How many readings are drawn at once. One book can have hundreds, and the others come just after it opens. */
const AT_ONCE = 60;

/** `isWhole` is that all of it is needed from the beginning: one comes back to where it was left. */
function Inside({ book, ribbon, read: { uses, steps }, isWhole }: { book: LibraryBook; ribbon: Ribbon | undefined; read: BookReadings; isWhole: boolean }): JSX.Element {
  const drawn = useDeferredValue(steps.length, isWhole ? steps.length : AT_ONCE);
  const { programs, view: { studies }, now, to, toSubject } = useBench();
  const { title, authors, edition, note, own, isTitleUnsure, isWritten, url, terms } = book;
  return (
    <div className="inside">
      <p className="soft">{[title, authors.map(surnameOf).join(", ")].filter(Boolean).join(". ")}. {edition !== "" && <><Rich as="span" html={edition} />.</>} {isTitleUnsure && words.titleUnsure}</p>
      {own !== null && <p><b>{own.isSure ? words.own : words.maybeOwn}.</b> <Rich as="span" html={own.known} /> {words.look} <Rich as="span" html={own.check} />.</p>}
      {url !== null && own?.isSure !== true && <p className="actions"><BookDoor url={url} how={book} />{terms !== "" && <Rich as="span" className="faint" html={terms} />}</p>}
      {ribbon !== undefined && ribbon.page !== null && <p><a className="more-link" {...toSubject(ribbon.step)}>{words.byPage(ribbon.page)}</a></p>}
      {steps.length > 0 && <ol className="readings">{steps.slice(0, drawn).map((step) => (
        <li key={step.activity}><a className="row reading" {...toSubject(step)}><Sign status={statusOf(step, studies, now)} /><span className="row-book first-capital">{mainBookOf(step)?.where}</span><span className="row-about">{step.title}</span></a></li>
      ))}</ol>}
      <dl className="uses">{uses.map(({ program, stage, what }) => (
        <div key={`${program.id} ${stage.id}`}>
          <dt><a {...to(addressOfPart(program.id, stage.id))}>{words.kindOf[stage.kind](stage.number)}</a></dt>
          <dd><span className="first-capital">{what === "" ? words.whole : what}</span> <span className="faint">{stage.title}{programs.length > 1 && `, ${program.title}`}</span></dd>
        </div>
      ))}</dl>
      {note !== "" && <Rich className="soft" html={note} />}
      {byPrinting(book.errata).map(({ printings, errata }, i) => (
        <Fold key={i} name={words.errataIn(printings, errata.length)}><ol>{errata.map(({ page, section, says, correction }, n) => (
          <li key={n}><b>{page === null ? section : texts.page(page)}</b> {says !== null && <>{texts.leer.says} <Rich as="span" html={says} />. </>}<Rich as="span" html={correction} /></li>
        ))}</ol></Fold>
      ))}
      {!isWritten && own === null && !book.isFree && <p className="faint">{words.beforeBuying}</p>}
    </div>
  );
}
