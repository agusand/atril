import type { Dispatch, JSX } from "react";
import { Tool } from "../shell/Tool.tsx";
import type { OtherText, SessionEvent, SessionState } from "../study/session-state.ts";
import { texts } from "../texts.ts";

const words = texts.saving;

interface Props { about: string; isDoubt?: boolean; state: Pick<SessionState, "others" | "erased">; dispatch: Dispatch<SessionEvent> }

/** Below what goes on: the other versions of the same text, and the way back of the last one that was deleted here. */
export function OtherTexts({ about, isDoubt = false, state, dispatch }: Props): JSX.Element | null {
  const isHere = (text: OtherText): boolean => text.about === about && text.isDoubt === isDoubt;
  const others = state.others.filter(isHere);
  const erased = state.erased.findLast(isHere);
  return (
    <>
      {others.length > 0 && (
        <section className="other-texts">
          <h2>{isDoubt ? words.otherDoubt : words.otherAnswer}</h2>
          {others.map(({ id, text }) => (
            <div key={id}><p className="my-words">{text}</p><Tool icon="close" onClick={() => dispatch({ type: "leave-out", id })}>{words.leaveOut}</Tool></div>
          ))}
        </section>
      )}
      {erased !== undefined && <p className="erased">{isDoubt ? words.erasedDoubt : words.erasedAnswer} <Tool icon="back" onClick={() => dispatch({ type: "restore", id: erased.id })}>{words.undo}</Tool></p>}
    </>
  );
}
