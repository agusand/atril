import type { Dispatch, JSX } from "react";
import { Icon } from "../shell/Icon.tsx";
import { Tool } from "../shell/Tool.tsx";
import type { SessionEvent, UnplacedText } from "../study/session-state.ts";
import { texts } from "../texts.ts";

const words = texts.saving.unplaced;

/** What the person wrote about something that the step does not ask any more, with the question as it was. */
export function Unplaced({ unplaced, dispatch }: { unplaced: readonly UnplacedText[]; dispatch: Dispatch<SessionEvent> }): JSX.Element | null {
  if (unplaced.length === 0) return null;
  return (
    <details className="slip note unplaced">
      <summary><Icon name="paper" /><span>{words.what(unplaced.length)}</span></summary>
      <ul>{unplaced.map(({ id, title, text, canMove, canDecide }) => (
        <li key={id}>
          <p className="asked-then">{title ?? words.noTitle}</p>
          <p className="said-then">{text}</p>
          {canMove && <Tool icon="forward" className="surface" onClick={() => dispatch({ type: "settle", id, answer: "move" })}>{words.move}</Tool>}
          {canDecide && <Tool icon="close" onClick={() => dispatch({ type: "settle", id, answer: "put-aside" })}>{words.putAside}</Tool>}
        </li>
      ))}</ul>
      <p>{words.kept}</p>
    </details>
  );
}
