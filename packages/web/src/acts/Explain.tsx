import { useState, type CSSProperties, type JSX } from "react";
import { Book } from "../shell/Book.tsx";
import { Rich } from "../shell/Rich.tsx";
import { texts } from "../texts.ts";
import type { ActProps } from "./act-props.ts";

const words = texts.explicar;

export function Explain({ session, state, dispatch, title }: ActProps): JSX.Element {
  const [speaking, setSpeaking] = useState(false);
  const { prompt, spokenMinutes } = session.explain;
  const finish = (): void => {
    setSpeaking(false);
    dispatch({ type: "finish-speaking" });
  };
  return (
    <div className="with-book">
      <Book session={session} marker={state.page} />
      <article className="sheet writing">
        <div className="telling">
        <h1 ref={title} tabIndex={-1} className="minor">{words.title}</h1>
        <Rich as="p" className="asked" html={prompt} />
        <div className="aloud">
          {speaking
            ? <button type="button" className="outlined" onClick={finish}>{words.stop}</button>
            : <button type="button" className="outlined" onClick={() => setSpeaking(true)}>{words.speak(spokenMinutes)}</button>}
          <p role="status">{speaking ? words.speaking : state.spoken && words.spoken}</p>
          <span className="breath" aria-hidden="true">
            {speaking && <i style={{ "--breath": `${spokenMinutes * 60}s` } as CSSProperties} onAnimationEnd={finish} />}
          </span>
        </div>
        </div>
        <div className="pad">
        <label htmlFor="explanation">{words.label}</label>
        <textarea
          id="explanation" className="my-words" value={state.explanation} placeholder={words.placeholder}
          onChange={(event) => dispatch({ type: "write-explanation", text: event.target.value })}
        />
        </div>
      </article>
    </div>
  );
}
