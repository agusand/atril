import { useId, type JSX } from "react";
import type { Asked } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { OtherTexts } from "../saving/OtherTexts.tsx";
import type { ActProps } from "./act-props.ts";
import { Tool } from "../shell/Tool.tsx";

const words = texts.escribir;

interface Props extends Pick<ActProps, "state" | "dispatch"> {
  prompt: Pick<Asked, "reference">;
  label: string;
  placeholder: string;
}

/** Where the person writes about a question. A derivation is easier by hand, so paper counts the same. */
export function Writing({ prompt, label, placeholder, state, dispatch }: Props): JSX.Element {
  const id = useId();
  const { reference } = prompt;
  const onPaper = state.confirmed.includes(reference) && state.written[reference] === undefined;
  if (onPaper) {
    return (
      <div className="on-paper arriving">
        <p className="my-words">{words.onPaper}</p>
        <Tool icon="pencil" onClick={() => dispatch({ type: "revise", about: reference })}>{words.writeHere}</Tool>
      </div>
    );
  }
  return (
    <>
      <label htmlFor={id}>{label}</label>
      <textarea id={id} value={state.written[reference] ?? ""} placeholder={placeholder} onChange={(event) => dispatch({ type: "write", about: reference, text: event.target.value })} />
      <OtherTexts about={reference} state={state} dispatch={dispatch} />
    </>
  );
}
