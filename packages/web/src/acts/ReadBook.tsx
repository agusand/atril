import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState, type CSSProperties, type JSX } from "react";
import { toTop } from "../navigation.ts";
import { BookDoors, BookNotes, WhichBooks } from "../shell/Books.tsx";
import { OtherWays } from "../shell/OtherWays.tsx";
import { nameOfPlace, pagesOf } from "../shell/places.ts";
import { Rich } from "../shell/Rich.tsx";
import { useMedia } from "../shell/use-media.ts";
import { askedAt } from "../study/asked.ts";
import { indexOfPlace } from "../study/session-state.ts";
import type { BookReading, Remark, Span } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { AskDoubt } from "../tutor/AskTutor.tsx";
import type { ActProps } from "./act-props.ts";
import { Asked, Pager } from "./Asked.tsx";
import { OtherTexts } from "../saving/OtherTexts.tsx";
import { Jotting } from "./Jotting.tsx";
import { PageStepper, Turn } from "./PageStepper.tsx";
import { Tool } from "../shell/Tool.tsx";

const words = texts.leer;

export function ReadBook(props: ActProps & { reading: BookReading }): JSX.Element {
  const { session, state, dispatch, title, reading } = props;
  const at = indexOfPlace(session, state.place);
  const goTo = (index: number): void => {
    const leaf = reading.leaves[index];
    if (leaf !== undefined) dispatch({ type: "go-to", place: leaf.id });
  };
  // On the phone the page is turned with the thumb of the hand that holds it: the buttons are in the bar at the bottom.
  const byThumb = useMedia("(max-width: 720px)");
  const shown = useRef(at);
  useLayoutEffect(() => {
    if (shown.current !== at) toTop();
    shown.current = at;
  }, [at]);
  // With the hands on the book, the arrows work wherever the focus is.
  const press = useEffectEvent(({ target, key, altKey, ctrlKey, metaKey }: KeyboardEvent): void => {
    // The range, the notes and the drawer use them for something else.
    if (target instanceof Element && target.closest("input, textarea, dialog") !== null) return;
    if (altKey || ctrlKey || metaKey) return;
    if (key === "ArrowRight") goTo(at + 1);
    if (key === "ArrowLeft") goTo(at - 1);
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent): void => press(event);
    document.addEventListener("keydown", listen);
    return () => document.removeEventListener("keydown", listen);
  }, []);

  const leaf = reading.leaves[at];
  const section = leaf === undefined ? undefined : reading.sections[leaf.section];
  if (leaf === undefined || section === undefined) return <></>;
  const here = ({ from, to }: Span): boolean => from <= at && at <= to;
  const ahead = reading.remarks.filter(({ kind, from }) => (kind === "attention" || kind === "skippable") && from > at && from <= section.to);
  const inHand = reading.books.slice(section.book, section.book + 1);
  const book = reading.books.length > 1 ? `${reading.books[section.book]?.title}. ` : "";

  const [isFirst, isLast] = [at === 0, at === reading.leaves.length - 1];
  const step = (by: -1 | 1): void => goTo(at + by);

  return (
    <article className="reading">
      <header>
        <h1 ref={title} tabIndex={-1} title={section.title} aria-label={`${words.title}. ${book}${section.number} ${section.title}`}>
          {book}{leaf.ends !== null && <>{words.ends(leaf.ends)} </>}<b>{section.number}</b> <span lang="en">{section.title}</span>
        </h1>
        <BookDoors books={inHand} />
        <WhichBooks books={inHand} />
      </header>
      <PageStepper place={leaf.page ?? (section.number || section.title)} isFirst={isFirst} isLast={isLast} onStep={step} turning={!byThumb} />
      <Carried key={leaf.id} {...props} at={at} place={leaf.id} />
      <div className="under-page">
        <Slips key={`slips-${leaf.id}`} here={reading.remarks.filter(here)} ahead={ahead} reading={reading} goTo={goTo} />
        <BookNotes key={section.book} books={inHand} />
        <OtherWays session={session} />
      </div>
      <div className="fore-edge">
        {byThumb && <Turn by={-1} disabled={isFirst} onStep={step} />}
        <ForeEdge reading={reading} at={at} noted={state.doubts.map(({ place }) => place)} goTo={goTo} />
        {byThumb && <Turn by={1} disabled={isLast} onStep={step} />}
      </div>
    </article>
  );
}

/**
 * What to have in mind. On its own pages a question is large and can be answered, one at a time when there are
 * several; on the others, the next one waits with its page, or the last one stays.
 */
function Carried({ session, state, dispatch, reading, at, place }: ActProps & { reading: BookReading; at: number; place: string }): JSX.Element {
  const [current, setCurrent] = useState(0);
  const onPage = askedAt(session, reading, at);
  const here = onPage[current];
  const { guide } = session.prompts;
  const isGuide = here !== undefined && guide.includes(here);
  const other = here === undefined ? reading.asked.find(({ from }) => from > at) ?? reading.asked.findLast(({ to }) => to < at) : undefined;
  const prompt = here ?? [...guide, ...session.prompts.try].find(({ reference }) => reference === other?.prompt);
  const written = prompt === undefined ? undefined : state.written[prompt.reference];
  return (
    <div className="carried" data-waiting={here === undefined || undefined}>
      <Pager prompts={onPage} current={current} isDone={({ reference }) => state.written[reference] !== undefined} onChoose={setCurrent} />
      {prompt !== undefined && (
        <div key={prompt.reference} className="arriving">
          {other !== undefined && <h2>{other.from > at ? words.waitsAt(pagesOf(reading, other)) : words.from(pagesOf(reading, other))}</h2>}
          <Asked prompt={prompt} />
          {here !== undefined && !isGuide && written !== undefined && <p className="my-words"><span className="visually-hidden">{words.mine} </span>{written}</p>}
        </div>
      )}
      <div className="jottings">
        {here !== undefined && isGuide && (
          <Jotting key={here.reference} icon="note" open={words.answer} change={words.changeAnswer} label={words.answerLabel} placeholder={words.answerPlaceholder} text={written ?? ""}
            onWrite={(text) => dispatch({ type: "write", about: here.reference, text })} />
        )}
        <Jotting icon="doubt" open={words.doubt} change={words.changeDoubt} label={words.doubtLabel} placeholder={words.doubtPlaceholder}
          text={state.doubts.find((doubt) => doubt.place === place)?.text ?? ""} onWrite={(text) => dispatch({ type: "doubt", place, text })} />
        <AskDoubt subject={session} text={state.doubts.find((doubt) => doubt.place === place)?.text ?? ""} place={nameOfPlace(session, place)} />
        {here !== undefined && isGuide && <OtherTexts about={here.reference} state={state} dispatch={dispatch} />}
        <OtherTexts about={place} isDoubt state={state} dispatch={dispatch} />
      </div>
    </div>
  );
}

interface SlipsProps {
  here: readonly Remark[];
  /** What this section still has further on. */
  ahead: readonly Remark[];
  reading: BookReading;
  goTo: (index: number) => void;
}

/**
 * Slips of paper left between the pages. Those of this page are on top; those of later pages of the section wait
 * without colour. With room, two are open; without it, one at a time.
 */
function Slips({ here, ahead, reading, goTo }: SlipsProps): JSX.Element {
  const roomy = useMedia("(min-width: 901px) and (min-height: 640px)");
  return (
    <div className="slips">{[...here, ...ahead].map((remark, i) => {
      const { kind, html, says, to } = remark;
      const after = reading.leaves[to + 1]?.page ?? null;
      return (
        <div key={kind + html} className="slip" data-kind={kind} data-ahead={i >= here.length || undefined} style={{ "--order": i } as CSSProperties}>
          <details name={roomy ? undefined : "slips"} open={i < (roomy ? 2 : 1)}>
            <summary>{words.remark(remark)}{i >= here.length && `, ${pagesOf(reading, remark)}`}</summary>
            <div className="slip-text">{says !== null && <p>{words.says} <Rich as="span" html={says} />.</p>}<Rich html={html} /></div>
          </details>
          {kind === "skippable" && after !== null && <Tool icon="forward" className="surface" onClick={() => goTo(to + 1)}>{words.skipTo(after)}</Tool>}
        </div>
      );
    })}</div>
  );
}

/** The edge of the pages of this reading, as one sees it with the book closed. It is a range, so arrows and touch work. */
function ForeEdge({ reading, at, noted, goTo }: { reading: BookReading; at: number; noted: readonly string[]; goTo: (index: number) => void }): JSX.Element {
  const { leaves, sections } = reading;
  const follows = (i: number): boolean => i === 0 || leaves[i]?.page === null || leaves[i]?.page === (leaves[i - 1]?.page ?? 0) + 1;
  return (
    <div className="pages">
      <div className="edges">
        <div aria-hidden="true" className="leaves">{leaves.map(({ id }, i) => (
          <i key={id} data-turned={i < at || undefined} data-here={i === at || undefined} data-noted={noted.includes(id) || undefined} data-gap={!follows(i) || undefined} />
        ))}</div>
        <input type="range" min={0} max={leaves.length - 1} value={at} aria-label={words.rail} aria-valuetext={pagesOf(reading, { from: at, to: at })} onChange={(event) => goTo(event.target.valueAsNumber)} />
      </div>
      <ol className="spans">{sections.map(({ number, title, from, to }, i) => (
        <li key={i} style={{ flexGrow: to - from + 1 }}>
          <button type="button" aria-current={from <= at && at <= to ? "true" : undefined} onClick={() => goTo(from)}>{number || title}{leaves[from]?.page !== null && <span>{pagesOf(reading, { from, to: from })}</span>}</button>
        </li>
      ))}</ol>
    </div>
  );
}
