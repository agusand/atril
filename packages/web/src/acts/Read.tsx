import { useEffect, useEffectEvent, useRef, useState, type CSSProperties, type JSX } from "react";
import { flushSync } from "react-dom";
import { Rich } from "../shell/Rich.tsx";
import { useMedia } from "../shell/use-media.ts";
import { readingPages, sectionAt } from "../study/session-state.ts";
import type { Remark } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import type { ActProps } from "./act-props.ts";
import { PageStepper } from "./PageStepper.tsx";

const words = texts.leer;

export function Read({ session, state, dispatch, title }: ActProps): JSX.Element {
  const { page } = state;
  const here = ({ from, to }: { from: number; to: number }): boolean => from <= page && page <= to;
  const index = sectionAt(session, page);
  const section = session.book.sections[index];
  const end = session.book.sections[index + 1]?.from ?? Infinity;
  const ahead = session.reading.remarks.filter(({ kind, from }) => (kind === "attention" || kind === "skippable") && from > page && from < end);
  const carried = session.reading.carried.find(here);
  const isPrediction = carried !== undefined && session.prediction.questions.includes(carried.html);
  const { last } = readingPages(session);
  const turnTo = (target: number): void => dispatch({ type: "turn-to", page: target });
  // With the hands on the book, the arrows work wherever the focus is.
  const press = useEffectEvent((event: KeyboardEvent): void => {
    // The range, the note and the drawer use them for something else.
    if (event.target instanceof Element && event.target.closest("input, textarea, dialog") !== null) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "ArrowRight") turnTo(page + 1);
    if (event.key === "ArrowLeft") turnTo(page - 1);
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent): void => press(event);
    document.addEventListener("keydown", listen);
    return () => document.removeEventListener("keydown", listen);
  }, []);

  return (
    <article className="reading">
      <header>
        <h1 ref={title} tabIndex={-1} aria-label={`${words.title}. ${section?.number} ${section?.title}`}>
          <b>{section?.number}</b> <span lang="en">{section?.title}</span>
        </h1>
      </header>
      <PageStepper session={session} page={page} turnTo={turnTo} />
      <div className="carried">
        {carried !== undefined && (
          <div key={carried.html} className="arriving">
            <Rich as="p" className="asked" html={carried.html} />
            {isPrediction && state.prediction.text !== "" && <p className="my-words"><span className="visually-hidden">{words.mine} </span>{state.prediction.text}</p>}
          </div>
        )}
        <PageNote key={page} page={page} note={state.notes.find((note) => note.page === page)?.text ?? ""} dispatch={dispatch} />
      </div>
      <Slips key={`slips-${page}`} here={session.reading.remarks.filter(here)} ahead={ahead} last={last} turnTo={turnTo} />
      <ForeEdge session={session} page={page} noted={state.notes.map((note) => note.page)} turnTo={turnTo} />
    </article>
  );
}

interface SlipsProps {
  here: readonly Remark[];
  /** What this section still has further on. */
  ahead: readonly Remark[];
  last: number;
  turnTo: (page: number) => void;
}

/**
 * Slips of paper left between the pages. Those of this page are on top; those of later pages of the section wait
 * without colour. With room, two are open; without it, one at a time.
 */
function Slips({ here, ahead, last, turnTo }: SlipsProps): JSX.Element {
  const roomy = useMedia("(min-width: 901px) and (min-height: 640px)");
  return (
    <div className="slips">{[...here, ...ahead].map(({ kind, html, from, to }, i) => (
      <div key={kind + html} className="slip" data-kind={kind} data-ahead={i >= here.length || undefined} style={{ "--order": i } as CSSProperties}>
        <details name={roomy ? undefined : "slips"} open={i < (roomy ? 2 : 1)}>
          <summary>{words.remarks[kind]}{i >= here.length && `, ${from === to ? texts.page(from) : texts.pages(from, to)}`}</summary>
          <Rich as="p" html={html} />
        </details>
        {kind === "skippable" && to < last && <button type="button" onClick={() => turnTo(to + 1)}>{words.skipTo(to + 1)}</button>}
      </div>
    ))}</div>
  );
}

/** One place to write on each page, for the doubt that appears while reading. */
function PageNote({ page, note, dispatch }: { page: number; note: string; dispatch: ActProps["dispatch"] }): JSX.Element {
  const [writing, setWriting] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (writing) form.current?.scrollIntoView({ block: "nearest" }); }, [writing]);
  const close = (): void => {
    flushSync(() => setWriting(false));
    opener.current?.focus({ preventScroll: true });
  };
  if (writing) {
    return (
      <form ref={form} className="page-note" onSubmit={(event) => { event.preventDefault(); close(); }}>
        <label htmlFor="note">{words.noteLabel(page)}</label>
        <textarea
          id="note" rows={2} autoFocus value={note} placeholder={words.notePlaceholder}
          onChange={(event) => dispatch({ type: "write-note", page, text: event.target.value })}
          onKeyDown={(event) => { if (event.key === "Escape") close(); }}
        />
        <button type="submit" className="outlined">{words.noteDone}</button>
      </form>
    );
  }
  return (
    <div className="page-note">
      {note !== "" && <><h2>{words.noteLabel(page)}</h2><p className="my-words">{note}</p></>}
      <button type="button" className="plain" ref={opener} onClick={() => setWriting(true)}>{note === "" ? words.noteOpen : words.noteChange}</button>
    </div>
  );
}

/** The edge of the pages of this reading, as one sees it with the book closed. It is a range, so arrows and touch work. */
function ForeEdge({ session, page, noted, turnTo }: Pick<ActProps, "session"> & { page: number; noted: readonly number[]; turnTo: (page: number) => void }): JSX.Element {
  const { first, last } = readingPages(session);
  const pages = Array.from({ length: last - first + 1 }, (_, i) => first + i);
  const current = sectionAt(session, page);
  return (
    <div className="fore-edge">
      <div className="edges">
        <div aria-hidden="true" className="leaves">{pages.map((leaf) => (
          <i key={leaf} data-turned={leaf < page || undefined} data-here={leaf === page || undefined} data-noted={noted.includes(leaf) || undefined} />
        ))}</div>
        <input type="range" min={first} max={last} value={page} aria-label={words.rail} aria-valuetext={texts.page(page)} onChange={(event) => turnTo(event.target.valueAsNumber)} />
      </div>
      <ol className="spans">{session.book.sections.map(({ number, from }, i) => {
        const end = session.book.sections[i + 1]?.from ?? last + 1;
        return (
          <li key={number} style={{ flexGrow: end - from }}>
            <button type="button" aria-current={i === current ? "true" : undefined} onClick={() => turnTo(from)}>{number}<span>{texts.page(from)}</span></button>
          </li>
        );
      })}</ol>
    </div>
  );
}
