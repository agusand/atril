import { useEffect, useRef, type JSX } from "react";
import { Icon } from "../shell/Icon.tsx";
import { Objectives } from "../shell/Objectives.tsx";
import { Rich } from "../shell/Rich.tsx";
import type { Prompt } from "../study/study-session.ts";
import { reminderOf } from "../study/acts.ts";
import { texts } from "../texts.ts";
import type { ActProps } from "./act-props.ts";
import { Asked } from "./Asked.tsx";
import { Tool } from "../shell/Tool.tsx";

const words = texts.retomar;

export function Recall({ session, state, dispatch, linkToStep, title }: ActProps): JSX.Element {
  return (
    <article className="sheet recalling">
      <header>
        <h1 ref={title} tabIndex={-1} data-long={session.title.length > 36 || undefined}>{session.title}</h1>
        <Rich as="p" className="lead" html={session.summary} />
      </header>
      <Deck prompts={session.prompts.recall} state={state} dispatch={dispatch} linkToStep={linkToStep} />
      <div className="reasons">
        <Rich className="quiet" html={session.motivation} />
        <Objectives points={session.reference.objectives} of={session} />
      </div>
    </article>
  );
}

type DeckProps = Pick<ActProps, "state" | "dispatch" | "linkToStep"> & { prompts: readonly Prompt[] };

/** One question at a time. With all of them answered, what they add up to. */
function Deck({ prompts, state: { recalled }, dispatch, linkToStep }: DeckProps): JSX.Element {
  const current = prompts.findIndex(({ reference }) => recalled[reference] === undefined);
  const prompt = prompts[current];
  const area = useRef<HTMLDivElement>(null);
  const shown = useRef(current);
  // The button that was pressed goes away with its question, so the focus moves to what replaced it.
  useEffect(() => {
    if (shown.current !== current) area.current?.focus({ preventScroll: true });
    shown.current = current;
  }, [current]);

  if (prompt === undefined) {
    return (
      <div className="deck" ref={area} tabIndex={-1}>
        <h2>{words.recall}</h2>
        <p className="advice">{Object.values(recalled).includes("no") ? words.advice : words.fresh}</p>
        <ul className="recalled">{prompts.map((each) => {
          const { reference, text } = each;
          return <li key={reference}>
            <Rich as="p" html={text} />
            <div className="recollection">
              <strong>{recalled[reference] === "yes" ? words.yes : words.no}</strong>
              <Tool icon="note" onClick={() => dispatch({ type: "recall", about: reference, answer: null })}>{words.change}</Tool>
              <Reminder prompt={each} toCheck={recalled[reference] === "yes"} linkToStep={linkToStep} onSeen={() => dispatch({ type: "open", about: reference })} />
            </div>
          </li>;
        })}</ul>
      </div>
    );
  }
  const answer = (value: "yes" | "no"): void => dispatch({ type: "recall", about: prompt.reference, answer: value });
  return (
    <div className="deck" ref={area} tabIndex={-1}>
      <h2>{words.recall} <span className="count">{words.count(current + 1, prompts.length)}</span></h2>
      <div className="card" data-left={prompts.length - 1 - current}><div key={prompt.reference} className="dealt"><Asked prompt={prompt} /></div></div>
      <div className="choices">
        <button type="button" className="choice" onClick={() => answer("yes")}>{words.yes}</button>
        <button type="button" className="choice" onClick={() => answer("no")}>{words.no}</button>
      </div>
    </div>
  );
}

/** The answer of a question, and what the content says about it, folded so that one can still try. */
function Reminder({ prompt, toCheck, linkToStep, onSeen }: { prompt: Prompt; toCheck: boolean; onSeen: () => void } & Pick<ActProps, "linkToStep">): JSX.Element | null {
  const reminder = reminderOf(prompt);
  if (reminder === null) return null;
  const { answer, concepts, places } = reminder;
  return (
    <details className="reminder-note" onToggle={({ currentTarget }) => { if (currentTarget.open && answer !== null) onSeen(); }}>
      <summary className="tool"><Icon name="hint" /><span>{answer === null && concepts.length === 0 ? words.where : toCheck ? words.check : words.remind}</span></summary>
      <div className="reminder-text">
      {answer !== null && <Rich html={answer} />}
      {concepts.map(({ name, html }) => <p key={name}><Rich as="span" className="strong" html={name} />. <Rich as="span" html={html} /></p>)}
      {places.map(({ name, step }) => (
        <p key={name} className="quiet">{step === null ? <>{words.inBook} <Rich as="span" html={name} />.</> : <>{words.inStep} <a {...linkToStep(step)}><Rich as="span" html={name} /></a>.</>}</p>
      ))}
      </div>
    </details>
  );
}
