import type { Dispatch, JSX } from "react";
import { Tool } from "../shell/Tool.tsx";
import type { SessionEvent, SessionState } from "../study/session-state.ts";
import { texts } from "../texts.ts";

const words = texts.saving;

interface Props { about: string; state: Pick<SessionState, "others">; dispatch: Dispatch<SessionEvent> }

/** What was written about the same thing in another tab or device at the same time, next to what goes on. */
export function OtherTexts({ about, state, dispatch }: Props): JSX.Element | null {
  const others = state.others.filter((other) => other.about === about);
  if (others.length === 0) return null;
  return (
    <section className="other-texts">
      <h2>{words.otherVersion}</h2>
      {others.map(({ id, text }) => (
        <div key={id}><p className="my-words">{text}</p><Tool icon="close" onClick={() => dispatch({ type: "leave-out", id })}>{words.leaveOut}</Tool></div>
      ))}
    </section>
  );
}
