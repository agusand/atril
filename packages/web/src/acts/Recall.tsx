import { useEffect, useRef, type JSX } from "react";
import { Book } from "../shell/Book.tsx";
import { Rich } from "../shell/Rich.tsx";
import type { Help, Html } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import type { ActProps } from "./act-props.ts";

const words = texts.retomar;

export function Recall({ session, state, dispatch, title }: ActProps): JSX.Element {
  return (
    <div className="with-book">
      <Book session={session} />
      <article className="sheet recalling">
        <header>
          <h1 ref={title} tabIndex={-1}>{session.title}</h1>
          <Rich as="p" className="lead" html={session.summary} />
        </header>
        <Deck questions={session.recall.questions} advice={session.recall.advice} help={session.recall.help} book={session.book.title} recalled={state.recalled} dispatch={dispatch} />
        <Rich className="quiet reasons" html={session.motivation} />
      </article>
    </div>
  );
}

interface DeckProps extends Pick<ActProps, "dispatch"> {
  questions: readonly Html[];
  advice: Html;
  help: readonly Help[];
  book: string;
  recalled: ActProps["state"]["recalled"];
}

/** One question at a time. With all of them answered, what they add up to. */
function Deck({ questions, advice, help, book, recalled, dispatch }: DeckProps): JSX.Element {
  const current = recalled.indexOf(null);
  const question = questions[current];
  const area = useRef<HTMLDivElement>(null);
  const shown = useRef(current);
  // The button that was pressed goes away with its question, so the focus moves to what replaced it.
  useEffect(() => {
    if (shown.current !== current) area.current?.focus({ preventScroll: true });
    shown.current = current;
  }, [current]);

  if (question === undefined) {
    return (
      <div className="deck" ref={area} tabIndex={-1}>
        <h2>{words.recall}</h2>
        {recalled.includes("no") ? <Rich as="p" className="advice" html={advice} /> : <p className="advice">{words.fresh}</p>}
        <ul className="recalled">{questions.map((html, i) => (
          <li key={html} data-answer={recalled[i]}>
            <Rich as="p" className="first-capital" html={html} />
            <p><strong>{recalled[i] === "yes" ? words.yes : words.no}</strong>{" "}
              <button type="button" className="plain" onClick={() => dispatch({ type: "recall", question: i, answer: null })}>{words.again}</button></p>
            {recalled[i] === "no" && <Reminder help={help[i]} book={book} />}
          </li>
        ))}</ul>
      </div>
    );
  }
  return (
    <div className="deck" ref={area} tabIndex={-1}>
      <h2>{words.recall} <span className="count">{words.count(current + 1, questions.length)}</span></h2>
      <div className="card" data-left={questions.length - 1 - current}>
        <Rich key={question} as="p" className="asked first-capital dealt" html={question} />
      </div>
      <div className="choices">
        <button type="button" className="choice" onClick={() => dispatch({ type: "recall", question: current, answer: "yes" })}>{words.yes}</button>
        <button type="button" className="choice" onClick={() => dispatch({ type: "recall", question: current, answer: "no" })}>{words.no}</button>
      </div>
    </div>
  );
}

/** What the content already says about a question, folded so that one can still try. */
function Reminder({ help, book }: { help: Help | undefined; book: string }): JSX.Element | null {
  if (help === undefined) return null;
  return (
    <details className="reminder-note">
      <summary>{words.remind}</summary>
      <p><Rich as="span" className="strong" html={help.name} />. <Rich as="span" html={help.html} /></p>
      <p className="quiet">{words.explained(book, help.place)}</p>
    </details>
  );
}
