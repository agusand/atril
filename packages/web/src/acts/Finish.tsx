import { useEffect, useRef, useState, type JSX, type ReactNode } from "react";
import { Book } from "../shell/Book.tsx";
import { Rich } from "../shell/Rich.tsx";
import { readingPages, type Judgement } from "../study/session-state.ts";
import { texts } from "../texts.ts";
import type { ActProps } from "./act-props.ts";
import { PageStepper } from "./PageStepper.tsx";

const words = texts.terminar;
const judgements: readonly Judgement[] = ["understood", "review"];

/** The end of the session: where one stops, and then what stayed. The ledge has the action of both. */
export function Finish(props: ActProps): JSX.Element {
  const { session, state, title } = props;
  const wasClosed = useRef(state.closed);
  useEffect(() => {
    if (state.closed !== wasClosed.current) title.current?.focus({ preventScroll: true });
    wasClosed.current = state.closed;
  }, [state.closed, title]);
  return (
    <div className="with-book">
      <Book session={session} marker={state.closed ? state.page : null} />
      {state.closed ? <Closed {...props} /> : <Stopping {...props} />}
    </div>
  );
}

function Stopping({ session, state, dispatch, title }: ActProps): JSX.Element {
  const { page, judgement } = state;
  const turnTo = (target: number): void => dispatch({ type: "turn-to", page: target });
  return (
    <article className="sheet folded stopping">
      <div>
        <h1 ref={title} tabIndex={-1} id="stopped">{words.where}</h1>
        <PageStepper session={session} page={page} turnTo={turnTo} labelledBy="stopped" />
      </div>
      <fieldset className="judge">
        <legend>{words.judge}</legend>
        {judgements.map((name) => (
          <button key={name} type="button" className="choice" aria-pressed={judgement === name} onClick={() => dispatch({ type: "judge", judgement: name })}>{words.judgements[name]}</button>
        ))}
        <p className="quiet">{words.judgeOptional}</p>
      </fieldset>
    </article>
  );
}

function Closed({ session, state, dispatch, linkTo, title }: ActProps): JSX.Element {
  const { page, prediction, explanation, notes, judgement, spoken } = state;
  const { next, optional } = session.after;
  return (
    <article className="sheet folded closed arriving">
      <div>
        <h1 ref={title} tabIndex={-1}>{words.closed}</h1>
        <p className="lead">{page === readingPages(session).last ? words.finished(page) : words.stopped(page)} {judgement !== null && words.judged[judgement]}</p>
        <div className="stayed">
          <Stayed title={words.predicted}>{prediction.text !== "" && <p className="my-words">{prediction.text}</p>}</Stayed>
          <Stayed title={words.explained}>
            {explanation.trim() !== "" ? <p className="my-words">{explanation}</p> : spoken && <p>{words.aloud}</p>}
          </Stayed>
          <Stayed title={words.doubted}>{notes.length > 0 && (
            <ul>{notes.map((note) => <li key={note.page}><b>{texts.page(note.page)}</b> <span className="my-words">{note.text}</span></li>)}</ul>
          )}</Stayed>
        </div>
      </div>
      <div className="onward">
        <section className="coming">
          <h2>{words.next}</h2>
          {next !== null && <><p className="next-title">{next.title}</p><Rich as="p" html={next.summary} /><p className="quiet">{words.notYet}</p></>}
        </section>
        {optional.map(({ name, note, url }) => (
          <section key={name} className="coming"><h2>{words.optional}</h2><Rich as="p" html={note} />
            {url !== null && <p><a href={url} rel="noreferrer" lang="en">{name}</a></p>}</section>
        ))}
        <StartAgain dispatch={dispatch} linkTo={linkTo} />
      </div>
    </article>
  );
}

function Stayed({ title, children }: { title: string; children: ReactNode }): JSX.Element {
  return <section><h2>{title}</h2>{children || <p className="quiet">{words.nothing}</p>}</section>;
}

/** Starting again throws away what was written, so it asks once. */
function StartAgain({ dispatch, linkTo }: Pick<ActProps, "dispatch" | "linkTo">): JSX.Element {
  const [asking, setAsking] = useState(false);
  const first = linkTo("retomar");
  if (!asking) return <button type="button" className="plain again" onClick={() => setAsking(true)}>{words.startAgain}</button>;
  return (
    <div className="again" role="group" aria-label={words.startAgain}>
      <p role="status">{words.willErase}</p>
      <a className="outlined" {...first} onClick={(event) => { dispatch({ type: "start-again" }); first.onClick(event); }}>{words.erase}</a>
      <button type="button" className="outlined" autoFocus onClick={() => setAsking(false)}>{words.keep}</button>
    </div>
  );
}
