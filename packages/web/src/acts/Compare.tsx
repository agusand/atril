import { useState, type JSX, type ReactNode } from "react";
import { ActionFigure } from "../figures/action/ActionFigure.tsx";
import { Rich } from "../shell/Rich.tsx";
import { pieces, type Fold, type Piece } from "../study/session-state.ts";
import { texts } from "../texts.ts";
import type { ActProps } from "./act-props.ts";

const words = texts.comparar;

export function Compare(props: ActProps): JSX.Element {
  const [piece, setPiece] = useState<Piece>("prediction");
  const Shown = { prediction: Prediction, questions: Questions, explanation: Explanation, notes: Notes }[piece];
  return (
    <article className="sheet comparing">
      <header>
        <h1 ref={props.title} tabIndex={-1} className="minor">{words.title}</h1>
        <nav aria-label={words.title} className="pieces">{pieces.filter((name) => name !== "notes" || props.state.notes.length > 0).map((name) => (
          <button key={name} type="button" aria-current={name === piece ? "true" : undefined} onClick={() => setPiece(name)}>{words.pieces[name]}</button>
        ))}</nav>
      </header>
      <Shown key={piece} {...props} />
    </article>
  );
}

function Prediction({ session, state, dispatch, linkTo }: ActProps): JSX.Element {
  const { title, html } = session.compare.prediction;
  return (
    <div className="halves arriving" data-open={state.opened.includes("prediction") || undefined}>
      <div className="yours">
        <div className="reminder">{session.prediction.questions.map((question) => <Rich key={question} as="p" html={question} />)}</div>
        {state.prediction.text === ""
          ? <p>{words.nothingPredicted} <a {...linkTo("predecir")}>{words.predict}</a></p>
          : <p className="my-words">{state.prediction.text}</p>}
      </div>
      <Sealed {...sealOf("prediction", { state, dispatch })}><h2>{title}</h2><Rich html={html} /></Sealed>
      {state.opened.includes("prediction") && (
        <div className="trying">
          <ActionFigure experiment={state.experiment} onChange={(experiment) => dispatch({ type: "experiment", experiment })} measuring explained />
        </div>
      )}
    </div>
  );
}

function Questions({ session, state, dispatch }: ActProps): JSX.Element {
  return (
    <ol className="answers arriving">{session.reading.questions.map((question, i) => (
      <li key={question}>
        <Rich as="p" className="asked" html={question} />
        {state.opened.includes(`answer-${i}`)
          ? <Rich as="p" className="unfolded" html={session.compare.answers[i] ?? ""} />
          : <button type="button" className="outlined" onClick={() => dispatch({ type: "open", fold: `answer-${i}` })}>{words.openAnswer}</button>}
      </li>
    ))}</ol>
  );
}

function Explanation({ session, state, dispatch, linkTo }: ActProps): JSX.Element {
  return (
    <div className="halves arriving">
      <div className="yours">
        {state.explanation.trim() === ""
          ? <p>{words.nothingExplained} <a {...linkTo("explicar")}>{words.explain}</a></p>
          : <p className="my-words">{state.explanation}</p>}
      </div>
      <Sealed {...sealOf("explanation", { state, dispatch })}>
        <h2>{words.criteria}</h2>
        <ul>{session.compare.criteria.map((html) => <Rich key={html} as="li" html={html} />)}</ul>
        {session.compare.more.map(({ title, html }) => <section key={title}><h2>{title}</h2><Rich html={html} /></section>)}
      </Sealed>
    </div>
  );
}

/** The doubts, each with the way back to its page. */
function Notes({ state, dispatch, linkTo }: ActProps): JSX.Element {
  const book = linkTo("leer");
  return (
    <ul className="doubts arriving">{state.notes.map(({ page, text }) => (
      <li key={page}>
        <p className="my-words">{text}</p>
        <a {...book} onClick={(event) => { dispatch({ type: "turn-to", page }); book.onClick(event); }}>{words.backTo(page)}</a>
      </li>
    ))}</ul>
  );
}

function sealOf(fold: Fold, { state, dispatch }: Pick<ActProps, "state" | "dispatch">): { open: boolean; onOpen: () => void } {
  return { open: state.opened.includes(fold), onOpen: () => dispatch({ type: "open", fold }) };
}

/** The explanation stays folded until it is asked for. */
function Sealed({ open, onOpen, children }: { open: boolean; onOpen: () => void; children: ReactNode }): JSX.Element {
  return open ? <div className="explained unfolded">{children}</div> : (
    <div className="explained sealed">
      <p>{words.sealed}</p>
      <button type="button" className="solid" onClick={onOpen}>{words.open}</button>
    </div>
  );
}
