import { useRef, useLayoutEffect, type JSX } from "react";

import { toTop } from "../navigation.ts";
import { nameOfPlace } from "../shell/places.ts";
import { Rich } from "../shell/Rich.tsx";
import { indexOfPlace, placesOf } from "../study/session-state.ts";
import type { Prompt, TextReading } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { AskDoubt } from "../tutor/AskTutor.tsx";
import type { ActProps } from "./act-props.ts";
import { Answer, Asked } from "./Asked.tsx";
import { OtherTexts } from "../saving/OtherTexts.tsx";
import { Jotting } from "./Jotting.tsx";
import { Writing } from "./Writing.tsx";
import { Tool } from "../shell/Tool.tsx";

const words = texts.texto;

/** A text of ours, read on the screen: its pieces and what it asks to do, one after the other. */
export function ReadText(props: ActProps & { reading: TextReading }): JSX.Element {
  const { session, state, dispatch, title, reading } = props;
  const { guide } = session.prompts;
  const places = placesOf(session);
  const at = indexOfPlace(session, state.place);
  const place = places[at] ?? "";
  const passage = reading.passages[at];
  const prompt = guide[at - reading.passages.length];
  const next = places[at + 1];
  const shown = useRef(place);
  // Each piece is a new screen: it starts at the top, with the focus on its title.
  useLayoutEffect(() => {
    if (shown.current === place) return;
    shown.current = place;
    toTop();
    title.current?.focus({ preventScroll: true });
  }, [place, title]);
  const goTo = (target: string): void => dispatch({ type: "go-to", place: target });
  const taskNumber = (i: number): number => i - reading.passages.length + 1;
  return (
    <article className="sheet text-of-ours">
      <nav aria-label={words.index}>
        <ol className="index">{places.map((target, i) => {
          const piece = reading.passages[i];
          return <li key={target}><button type="button" aria-current={i === at ? "true" : undefined} data-turned={i < at || undefined} onClick={() => goTo(target)}>
            {piece === undefined ? words.task(taskNumber(i)) : <Rich as="span" html={piece.title} />}
          </button></li>;
        })}</ol>
      </nav>
      <div key={place} className="piece arriving">
        {passage === undefined
          ? <h1 ref={title} tabIndex={-1} className="minor">{words.taskOf(taskNumber(at), guide.length)}</h1>
          : <h1 ref={title} tabIndex={-1}><Rich as="span" html={passage.title} /></h1>}
        {at === 0 && reading.intro !== "" && <Rich className="quiet prose" html={reading.intro} />}
        {passage !== undefined && <Rich className="prose" html={passage.html} />}
        {prompt !== undefined && <Task {...props} prompt={prompt} />}
        <footer>
          {next !== undefined && <button type="button" className={prompt === undefined ? "solid" : "outlined"} onClick={() => goTo(next)}>{at + 1 < reading.passages.length ? texts.goOn : words.toTask(taskNumber(at + 1))}</button>}
          <Jotting icon="doubt" open={texts.leer.doubt} change={texts.leer.changeDoubt} label={texts.leer.doubtLabel} placeholder={texts.leer.doubtPlaceholder}
            text={state.doubts.find((doubt) => doubt.place === place)?.text ?? ""} onWrite={(text) => dispatch({ type: "doubt", place, text })} />
          <AskDoubt subject={session} text={state.doubts.find((doubt) => doubt.place === place)?.text ?? ""} place={nameOfPlace(session, place)} />
          <OtherTexts about={place} isDoubt state={state} dispatch={dispatch} />
        </footer>
      </div>
    </article>
  );
}

/** Something to work out before the text shows how. The answer is at hand, because the next piece builds on it. */
function Task({ state, dispatch, prompt }: ActProps & { prompt: Prompt }): JSX.Element {
  const { reference: about } = prompt;
  const isOpen = state.opened.includes(about);
  return (
    <>
      <Asked prompt={prompt} />
      <div className="task" data-open={isOpen || undefined}>
        <div className="pad">
          <Writing prompt={prompt} state={state} dispatch={dispatch} label={prompt.length === null ? words.label : texts.length(prompt.length)} placeholder={words.placeholder} />
          {!state.confirmed.includes(about) && state.written[about] === undefined && <Tool icon="paper" onClick={() => dispatch({ type: "confirm", about, onPaper: true })}>{texts.escribir.didOnPaper}</Tool>}
        </div>
        {prompt.answer !== null && (isOpen ? <Answer prompt={prompt} />
          : <button type="button" className="solid" onClick={() => dispatch({ type: "open", about })}>{texts.comparar.openAnswer}</button>)}
      </div>
    </>
  );
}
