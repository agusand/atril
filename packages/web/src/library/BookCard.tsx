import { useEffect, useRef, type JSX } from "react";
import { Cover } from "../shell/Book.tsx";
import { Icon } from "../shell/Icon.tsx";
import { Rich } from "../shell/Rich.tsx";
import { Tool } from "../shell/Tool.tsx";
import type { byPrinting, Ribbon, Shelf, usesOf } from "../study/shelves.ts";
import type { LibraryBook } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import type { LibraryProps } from "./Library.tsx";
import { nameOf, peopleOf } from "./Spine.tsx";

const words = texts.biblioteca;

interface Props extends Pick<LibraryProps, "linkToStep" | "linkToStage" | "onClose"> {
  book: LibraryBook;
  ribbon: Ribbon | undefined;
  uses: ReturnType<typeof usesOf>;
  errata: ReturnType<typeof byPrinting>;
  stages: readonly Shelf[];
}

/** A book taken out of its shelf: which copy it is, what is wrong in it, and what it is read for. */
export function BookCard({ book, ribbon, uses, errata, stages, linkToStep, linkToStage, onClose }: Props): JSX.Element {
  const drawer = useRef<HTMLDialogElement>(null);
  useEffect(() => { if (drawer.current?.open === false) drawer.current.showModal(); }, []);
  const { title, edition, note, own, chapters, isWritten } = book;
  return (
    <dialog ref={drawer} className="hand book-card" aria-labelledby="book-card" onClose={onClose} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
      <div className="hand-inside">
        <header><h2 id="book-card" lang={isWritten ? "en" : undefined}>{nameOf(book)}</h2><Tool icon="close" tip={texts.hand.close} className="icon-only" onClick={() => drawer.current?.close()} /></header>
        <div className="taken-out">
          <Cover title={nameOf(book)} authors={title === null ? [] : book.authors} cover={book.cover} marker={ribbon?.page ?? null} />
          <div>
            {title !== null && <p>{peopleOf(book)}</p>}
            {edition !== "" && <Rich as="p" className="aside" html={edition} />}
            {title === null && <p className="aside">{words.noTitle}</p>}
            {ribbon !== undefined && <a className="solid" {...linkToStep(ribbon.step.activity)}>{words.goOn(ribbon.page)}</a>}
          </div>
        </div>
        {own !== null && <section><h3>{own.isSure ? words.own : words.maybeOwn}</h3><Rich as="p" html={own.known} /><p>{words.look} <Rich as="span" html={own.check} />.</p></section>}
        {note !== "" && <section><h3>{words.copy}</h3><Rich html={note} /></section>}
        {uses.length > 0 && <section><h3>{words.uses}</h3><ul className="uses">{uses.map(({ step, what }) => (
          <li key={step.activity}><a className="tool" {...linkToStep(step.activity)}><span>{step.title}<small>{what}</small></span><Icon name="forward" /></a></li>
        ))}</ul></section>}
        {stages.length > 0 && <section><h3>{words.stages}</h3><ul className="uses">{stages.map(({ program, stage }) => (
          <li key={program.id + stage.id}><a className="tool" {...linkToStage(program.id, stage.id)}><span>{stage.title}</span><Icon name="forward" /></a></li>
        ))}</ul>{chapters !== null && <p className="aside">{words.chapters[chapters]}</p>}</section>}
        {errata.length > 0 && <section className="errata"><h3>{words.errata}</h3>{errata.map(({ printings, errata: some }, i) => (
          <details key={i} open={printings === null}><summary>{words.printings(printings)}<span className="count">{some.length}</span></summary>
            <ol className="drawer">{some.map(({ page, section, says, correction }, n) => (
              <li key={n}><strong>{page === null ? section : texts.page(page)}</strong> {says !== null && <>{texts.leer.says} <Rich as="span" html={says} />. </>}<Rich as="span" html={correction} /></li>
            ))}</ol>
          </details>
        ))}</section>}
        {!isWritten && <p className="aside">{words.beforeBuying}</p>}
      </div>
    </dialog>
  );
}
