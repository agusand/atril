import { useEffect, useRef, useState, type JSX, type SubmitEvent } from "react";
import { ActionFigure } from "../figures/action/ActionFigure.tsx";
import { suggest } from "../figures/action/exploration.ts";
import { pagesOf } from "../shell/places.ts";
import type { Prompt } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import type { ActProps } from "./act-props.ts";
import { OtherTexts } from "../saving/OtherTexts.tsx";
import { Answer, Asked, Pager } from "./Asked.tsx";
import { Tool } from "../shell/Tool.tsx";

const words = texts.intentar;

/** Before the material explains it: something to try, one thing at a time, and to leave written. */
export function Attempt(props: ActProps): JSX.Element {
  const { session, state, title } = props;
  const prompts = session.prompts.try;
  const isDone = ({ reference }: Prompt): boolean => state.confirmed.includes(reference);
  const [current, setCurrent] = useState(() => Math.max(0, prompts.findIndex((prompt) => !isDone(prompt))));
  const prompt = prompts[current];
  if (prompt === undefined) return <></>;
  const top = (
    <>
      <h1 ref={title} tabIndex={-1} className="minor">{words.title(session.reading?.kind ?? null)}</h1>
      <Pager prompts={prompts} current={current} isDone={isDone} onChoose={setCurrent} />
      <Asked key={prompt.reference} prompt={prompt} fresh />
    </>
  );
  const next = current + 1 < prompts.length ? () => setCurrent(current + 1) : null;
  return prompt.figure === null ? (
    <article className="sheet writing">
      <div className="telling">{top}</div>
      <div className="pad"><Wager key={prompt.reference} {...props} prompt={prompt} onNext={next} /></div>
    </article>
  ) : <WithFigure key={prompt.reference} {...props} prompt={prompt} onNext={next} top={top} />;
}

interface WagerProps extends ActProps { prompt: Prompt; onNext: (() => void) | null }

function WithFigure({ prompt, top, ...props }: WagerProps & { top: JSX.Element }): JSX.Element {
  const { state, dispatch } = props;
  const { reference: about, figure: request } = prompt;
  const figure = state.figures[about];
  const place = useRef<HTMLDivElement>(null);
  const isConfirmed = state.confirmed.includes(about);
  const wasConfirmed = useRef(isConfirmed);
  // After an attempt the figure is what comes next, so it comes into view.
  useEffect(() => {
    if (isConfirmed && !wasConfirmed.current) place.current?.scrollIntoView({ block: "nearest" });
    wasConfirmed.current = isConfirmed;
  }, [isConfirmed]);
  return (
    <article className="sheet halves">
      <div className="saying">{top}<Wager {...props} prompt={prompt} /></div>
      {figure !== undefined && request !== null && (
        <div ref={place} className="trying">
          <ActionFigure
            experiment={figure.experiment} onChange={(experiment) => dispatch({ type: "move-figure", about, experiment })}
            fixedForce={request.onlyThisForce} suggestion={figure.measuring ? suggest(figure.tried, figure.experiment.system) : null}
            measuring={figure.measuring} onUnveil={() => dispatch({ type: "unveil", about })}
          />
        </div>
      )}
    </article>
  );
}

function Wager({ session, state, dispatch, prompt, onNext }: WagerProps): JSX.Element {
  const { reference: about } = prompt;
  const text = state.written[about];
  const isConfirmed = state.confirmed.includes(about);
  const done = useRef<HTMLDivElement>(null);
  const wasConfirmed = useRef(isConfirmed);
  // The button goes away with the form: the focus stays with what was written.
  useEffect(() => {
    if (isConfirmed && !wasConfirmed.current) done.current?.focus({ preventScroll: true });
    wasConfirmed.current = isConfirmed;
  }, [isConfirmed]);

  if (!isConfirmed) {
    const confirm = (event: SubmitEvent): void => {
      event.preventDefault();
      dispatch({ type: "confirm", about });
    };
    return (
      <form className="wager" onSubmit={confirm}>
        <label htmlFor="attempt">{prompt.length === null ? words.label : texts.length(prompt.length)}</label>
        <textarea id="attempt" rows={3} value={text ?? ""} placeholder={words.placeholder} onChange={(event) => dispatch({ type: "write", about, text: event.target.value })} />
        <div className="row">
          <button type="submit" className="solid commit">{words.confirm}</button>
          <Tool icon="paper" onClick={() => dispatch({ type: "confirm", about, onPaper: true })}>{texts.escribir.didOnPaper}</Tool>
        </div>
        <OtherTexts about={about} state={state} dispatch={dispatch} />
      </form>
    );
  }
  const { reading } = session;
  const answeredAt = reading?.kind === "book" ? reading.asked.find((asked) => asked.prompt === about) : undefined;
  return (
    <div className="wager arriving" ref={done} tabIndex={-1}>
      <h2>{words.confirmed}</h2>
      <p className="my-words">{text ?? texts.escribir.onPaper}</p>
      <Tool icon="pencil" onClick={() => dispatch({ type: "revise", about })}>{words.revise}</Tool>
      <OtherTexts about={about} state={state} dispatch={dispatch} />
      {answeredAt !== undefined && reading?.kind === "book" && <p className="fate">{words.answeredAt(pagesOf(reading, answeredAt))}</p>}
      {answeredAt === undefined && prompt.answer !== null && (state.opened.includes(about) ? <Answer prompt={prompt} />
        : <button type="button" className="outlined" onClick={() => dispatch({ type: "open", about })}>{texts.comparar.openAnswer}</button>)}
      {onNext !== null && <button type="button" className="solid" onClick={onNext}>{texts.nextQuestion}</button>}
    </div>
  );
}
