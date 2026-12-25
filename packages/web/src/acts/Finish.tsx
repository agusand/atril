import { useEffect, useRef, useState, type JSX } from "react";
import { toTop } from "../navigation.ts";
import { Objectives } from "../shell/Objectives.tsx";
import { labelOfPlace, nameOf, nameOfPlace } from "../shell/places.ts";
import { Icon } from "../shell/Icon.tsx";
import { Rich } from "../shell/Rich.tsx";
import { actsOf } from "../study/acts.ts";
import { indexOfPlace, placesOf, type Judgement } from "../study/session-state.ts";
import type { Prompt, StudySession } from "../study/study-session.ts";
import { Reworded } from "../saving/Reworded.tsx";
import { texts } from "../texts.ts";
import type { ActProps } from "./act-props.ts";
import { PageStepper } from "./PageStepper.tsx";
import { Tool } from "../shell/Tool.tsx";

const words = texts.terminar;
const judgements: readonly Judgement[] = ["understood", "review"];

/** The end of the session: where one stops, and then what stayed. The ledge has the action of both. */
export function Finish(props: ActProps): JSX.Element {
  const { state, title } = props;
  const wasClosed = useRef(state.closed);
  useEffect(() => {
    if (state.closed !== wasClosed.current) {
      toTop();
      title.current?.focus({ preventScroll: true });
    }
    wasClosed.current = state.closed;
  }, [state.closed, title]);
  return state.closed !== null ? <Closed {...props} /> : <Stopping {...props} />;
}

function Stopping({ session, state, dispatch, title }: ActProps): JSX.Element {
  const { place, judgement } = state;
  const places = placesOf(session);
  const at = indexOfPlace(session, place);
  const page = session.reading?.kind === "book" ? session.reading.leaves[at]?.page ?? null : null;
  const step = (by: -1 | 1): void => {
    const target = places[at + by];
    if (target !== undefined) dispatch({ type: "go-to", place: target });
  };
  const judge = (
    <fieldset className="judge">
      <legend className={place === null ? "visually-hidden" : undefined}>{words.judge}</legend>
      {judgements.map((name) => (
        <button key={name} type="button" className="choice" aria-pressed={judgement === name} onClick={() => dispatch({ type: "judge", judgement: name })}>{words.judgements[name]}</button>
      ))}
      <p className="quiet">{place === null ? words.judgeWhole : words.judgeOptional}</p>
    </fieldset>
  );
  if (place === null) return <article className="sheet stopping alone"><h1 ref={title} tabIndex={-1}>{words.judge}</h1>{judge}</article>;
  return (
    <article className="sheet folded stopping">
      <div>
        <h1 ref={title} tabIndex={-1} id="stopped">{page === null ? words.whereInText : words.where}</h1>
        <PageStepper place={page ?? labelOfPlace(session, place) ?? ""} isFirst={at === 0} isLast={at === places.length - 1} onStep={step} labelledBy="stopped" />
      </div>
      {judge}
    </article>
  );
}

function Closed({ session, state, dispatch, linkTo, linkToStep, linkToProblem, next, title }: ActProps): JSX.Element {
  const { place, judgement } = state;
  const name = nameOfPlace(session, place);
  const back = linkTo(actsOf(session).includes("leer") ? "leer" : actsOf(session)[0] ?? "terminar");
  const { optional, exercises } = session.after;
  return (
    <article className="sheet folded closed arriving">
      <div>
        <h1 ref={title} tabIndex={-1}>{words.closed}</h1>
        <p className="lead">{state.closed === "skipped" ? words.skipped : name !== null && (state.closed === "whole" ? words.finished(name) : words.stopped(name))} {judgement !== null && words.judged[judgement]}</p>
        {state.closed !== "halfway" && <Objectives points={session.reference.objectives} of={session} isOver />}
        <Stayed session={session} state={state} />
      </div>
      <div className="onward">
        {state.closed === "halfway" && <p className="lead">{words.stillOpen}</p>}
        {state.closed !== "halfway" && next === null && <p className="lead">{words.last}</p>}
        {state.closed !== "halfway" && next !== null && <section><h2>{words.next}</h2><p className="next-title"><a {...("exercise" in next ? linkToProblem(next.exercise) : linkToStep(next.activity))}>{nameOf(next)} <Icon name="forward" /></a></p></section>}
        {(optional.length > 0 || exercises.length > 0) && <section><h2>{words.optional}</h2>
          {optional.map(({ name: work, note, url }) => <p key={work}>{url === null ? <strong lang="en">{work}</strong> : <a href={url} rel="noreferrer" lang="en">{work}</a>}. <Rich as="span" html={note} /></p>)}
          {exercises.map(({ exercise, title: problem }) => <p key={exercise}>{words.exercise} <a {...linkToProblem(exercise)}>{problem}</a></p>)}
        </section>}
        <section className="again">
          <a className="tool" {...back} onClick={(event) => { dispatch({ type: "reopen" }); back.onClick(event); }}><Icon name="back" /><span>{words.reopen}</span></a>
          <StartAgain session={session} dispatch={dispatch} linkTo={linkTo} />
        </section>
      </div>
    </article>
  );
}

/** Everything written, next to what asked for it. */
function Stayed({ session, state }: Pick<ActProps, "session" | "state">): JSX.Element {
  const written = everyPrompt(session).filter(({ reference }) => state.written[reference] !== undefined);
  if (written.length === 0 && state.doubts.length === 0) return <p className="quiet">{state.place === (placesOf(session)[0] ?? null) ? words.nothing : words.onlyRead}</p>;
  return (
    <div className="stayed">
      {written.map(({ reference, text }) => <section key={reference}><Rich as="p" className="reminder" html={text} /><p className="my-words">{state.written[reference]}</p><Reworded askedAs={state.askedBefore[reference]} /></section>)}
      {state.doubts.length > 0 && <section><h2>{words.doubted}</h2><ul>{state.doubts.map(({ place, text }) => (
        <li key={place}><b>{nameOfPlace(session, place)}</b> <span className="my-words">{text}</span></li>
      ))}</ul></section>}
    </div>
  );
}

function everyPrompt({ prompts, evaluations }: StudySession): Prompt[] {
  return [...prompts.try, ...prompts.guide, ...prompts.close, ...evaluations.flatMap(({ questions }) => questions)];
}

/** Starting again throws away what was written, so it asks once. */
function StartAgain({ session, dispatch, linkTo }: Pick<ActProps, "session" | "dispatch" | "linkTo">): JSX.Element {
  const [asking, setAsking] = useState(false);
  const first = linkTo(actsOf(session)[0] ?? "terminar");
  if (!asking) return <Tool icon="again" onClick={() => setAsking(true)}>{words.startAgain}</Tool>;
  return (
    <div className="asking" role="group" aria-label={words.startAgain}>
      <p role="status">{words.willErase}</p>
      <a className="outlined" {...first} onClick={(event) => { dispatch({ type: "start-again" }); first.onClick(event); }}>{words.erase}</a>
      <button type="button" className="outlined" autoFocus onClick={() => setAsking(false)}>{words.keep}</button>
    </div>
  );
}
