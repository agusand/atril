import { useState, type CSSProperties, type JSX } from "react";
import { BesideBooks } from "../shell/Book.tsx";
import { Rich } from "../shell/Rich.tsx";
import { wasAnswered } from "../study/acts.ts";
import type { Prompt } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import type { ActProps } from "./act-props.ts";
import { Asked, Pager } from "./Asked.tsx";
import { Writing } from "./Writing.tsx";

const words = texts.reconstruir;

/** With the material put away: say it or write it again. */
export function Rebuild(props: ActProps): JSX.Element {
  const { session, state, dispatch, title } = props;
  const prompts = session.prompts.close;
  const [current, setCurrent] = useState(0);
  const prompt = prompts[current];
  const isDone = (prompt: Prompt): boolean => wasAnswered(state, prompt);
  const isSpoken = prompt?.length?.unit === "minutes";
  const sheet = (
    <article className="sheet writing">
      <div className="telling">
        <h1 ref={title} tabIndex={-1} className="minor">{words.title(session.reading?.kind ?? null)}</h1>
        <Pager prompts={prompts} current={current} isDone={isDone} onChoose={setCurrent} />
        {prompt !== undefined && <Asked key={`asked-${prompt.reference}`} prompt={prompt} fresh />}
        {session.deliverables.length > 0 && <div className="deliverables"><h2>{words.deliverables}</h2><ul>{session.deliverables.map((html) => <Rich key={html} as="li" html={html} />)}</ul></div>}
        {prompt !== undefined && (isSpoken
          ? <Aloud key={prompt.reference} minutes={prompt.length?.amount ?? 1} isSpoken={state.spoken.includes(prompt.reference)} onSpoken={() => dispatch({ type: "spoke", about: prompt.reference })} />
          : !isDone(prompt) && <div className="aloud"><button type="button" className="outlined" onClick={() => dispatch({ type: "confirm", about: prompt.reference, onPaper: true })}>{texts.escribir.didOnPaper}</button></div>)}
      </div>
      {prompt !== undefined && (
        <div className="pad"><Writing key={prompt.reference} prompt={prompt} state={state} dispatch={dispatch} placeholder={words.placeholder}
          label={isSpoken ? words.orWrite : prompt.length === null ? words.write : texts.length(prompt.length)} /></div>
      )}
    </article>
  );
  return <BesideBooks session={session} place={state.place}>{sheet}</BesideBooks>;
}

/** Saying it aloud, with a line that fills in the time that it should take. */
function Aloud({ minutes, isSpoken, onSpoken }: { minutes: number; isSpoken: boolean; onSpoken: () => void }): JSX.Element {
  const [speaking, setSpeaking] = useState(false);
  const finish = (): void => {
    setSpeaking(false);
    onSpoken();
  };
  return (
    <div className="aloud">
      <button type="button" className="outlined" onClick={speaking ? finish : () => setSpeaking(true)}>{speaking ? words.stop : isSpoken ? words.speakAgain : words.speak(minutes)}</button>
      <p role="status" className="quiet">{speaking ? words.speaking : isSpoken && words.spoken}</p>
      {speaking && <span className="breath" aria-hidden="true"><i style={{ "--breath": `${minutes * 60}s` } as CSSProperties} onAnimationEnd={finish} /></span>}
    </div>
  );
}
