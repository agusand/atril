import { useEffect, useRef, type JSX, type SubmitEvent } from "react";
import { ActionFigure } from "../figures/action/ActionFigure.tsx";
import { suggest } from "../figures/action/exploration.ts";
import { Rich } from "../shell/Rich.tsx";
import { texts } from "../texts.ts";
import type { ActProps } from "./act-props.ts";

const words = texts.predecir;

export function Predict({ session, state, dispatch, title }: ActProps): JSX.Element {
  const { setting, questions } = session.prediction;
  const { text, committed } = state.prediction;
  const figure = useRef<HTMLDivElement>(null);
  const wager = useRef<HTMLDivElement>(null);
  const wasCommitted = useRef(committed);
  // The button goes away with the form. The focus stays with the prediction, and the figure, which is next, comes into view.
  useEffect(() => {
    if (committed && !wasCommitted.current) {
      wager.current?.focus({ preventScroll: true });
      figure.current?.scrollIntoView({ block: "nearest" });
    }
    wasCommitted.current = committed;
  }, [committed]);
  const commit = (event: SubmitEvent): void => {
    event.preventDefault();
    dispatch({ type: "commit-prediction" });
  };
  return (
    <article className="sheet halves">
      <div className="saying">
        <h1 ref={title} tabIndex={-1} className="minor">{words.title}</h1>
        <Rich as="p" html={setting} />
        <div className="asked">{questions.map((html) => <Rich key={html} as="p" html={html} />)}</div>
        {committed ? (
          <div className="wager arriving" ref={wager} tabIndex={-1}>
            <h2>{words.committed}</h2>
            <p className="my-words">{text}</p>
            <button type="button" className="plain" onClick={() => dispatch({ type: "revise-prediction" })}>{words.revise}</button>
          </div>
        ) : (
          <form className="wager" onSubmit={commit}>
            <label htmlFor="prediction">{words.label}</label>
            <textarea id="prediction" rows={3} value={text} placeholder={words.placeholder} onChange={(event) => dispatch({ type: "write-prediction", text: event.target.value })} />
            <button type="submit" className="solid">{words.commit}</button>
          </form>
        )}
      </div>
      <div ref={figure} className="trying">
        <ActionFigure
          experiment={state.experiment} onChange={(experiment) => dispatch({ type: "experiment", experiment })}
          suggestion={state.measuring ? suggest(state.tried, state.experiment.system) : null}
          measuring={state.measuring} onUnveil={() => dispatch({ type: "measure-anyway" })}
        />
      </div>
    </article>
  );
}
