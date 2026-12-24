import { useState, type JSX } from "react";
import { Rich } from "../shell/Rich.tsx";
import { Tool } from "../shell/Tool.tsx";
import { questionsOf } from "../study/acts.ts";
import type { Prompt } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import type { ActProps } from "./act-props.ts";
import { OtherTexts } from "../saving/OtherTexts.tsx";
import { Answer, Asked, Pager } from "./Asked.tsx";

const words = texts.conversar;

/** The questions of an evaluation, one at a time, as in an oral exam. Those for later wait behind a door that opens. */
export function Converse({ session, state, dispatch, later, title }: ActProps & { later: boolean }): JSX.Element {
  const questions = questionsOf(session, later);
  const isDone = ({ reference }: Prompt): boolean => state.written[reference] !== undefined || state.opened.includes(reference);
  const [current, setCurrent] = useState(() => Math.max(0, questions.findIndex((question) => !isDone(question))));
  const question = questions[current];
  const evaluation = session.evaluations.find(({ questions: own }) => question !== undefined && own.includes(question));
  if (question === undefined || evaluation === undefined) return <></>;
  if (later && !state.opened.includes(evaluation.reference)) {
    return (
      <article className="sheet waiting">
        <h1 ref={title} tabIndex={-1}>{evaluation.title}</h1>
        <Rich html={evaluation.description} className="lead" />
        <button type="button" className="outlined" onClick={() => dispatch({ type: "open", about: evaluation.reference })}>{words.openNow}</button>
      </article>
    );
  }
  const { reference: about } = question;
  const isOpen = state.opened.includes(about);
  const hasAnswer = question.answer !== null || question.criteria.length > 0 || question.mistakes.length > 0 || question.followUps.length > 0;
  return (
    <article className="sheet writing conversing">
      <div className="telling">
        <h1 ref={title} tabIndex={-1} className="minor">{evaluation.title}</h1>
        <Pager prompts={questions} current={current} isDone={isDone} onChoose={setCurrent} />
        <Asked key={about} prompt={question} fresh />
        {question.options.length > 0 && <ul className="options">{question.options.map((html) => <Rich key={html} as="li" html={html} />)}</ul>}
      </div>
      <div className="pad" key={about}>
        <label htmlFor="conversation">{words.label}</label>
        <textarea id="conversation" value={state.written[about] ?? ""} placeholder={words.placeholder} onChange={(event) => dispatch({ type: "write", about, text: event.target.value })} />
        <OtherTexts about={about} state={state} dispatch={dispatch} />
        {isOpen && <Answer prompt={question} />}
        <div className="row">
          {hasAnswer && !isOpen && <button type="button" className="solid" onClick={() => dispatch({ type: "open", about })}>{words.open}</button>}
          {current + 1 < questions.length && <Tool icon="forward" onClick={() => setCurrent(current + 1)}>{words.another}</Tool>}
        </div>
      </div>
    </article>
  );
}
