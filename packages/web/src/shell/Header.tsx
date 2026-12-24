import { useRef, type JSX } from "react";
import type { StudySession } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { Hand } from "./Hand.tsx";
import { Mark } from "./Mark.tsx";
import type { Mood } from "./mood.ts";

interface Props { session: StudySession; mood: Mood; onSwitchMood: () => void }

export function Header({ session, mood, onSwitchMood }: Props): JSX.Element {
  const hand = useRef<HTMLDialogElement>(null);
  const { position, steps } = session.place;
  const other = mood === "day" ? "night" : "day";
  return (
    <header className="lintel">
      <p className="brand"><Mark /><span>{texts.brand}</span></p>
      <p className="where"><span className="where-title">{session.title}</span> <span className="where-step">{texts.step(position, steps.length)}</span></p>
      <p className="unsaved">{texts.unsaved}</p>
      <button type="button" className="plain" aria-label={texts.mood[other]} onClick={onSwitchMood}>
        {other === "night" ? texts.mood.nightShort : texts.mood.dayShort}
      </button>
      <button type="button" className="plain consult" aria-haspopup="dialog" onClick={() => hand.current?.showModal()}>{texts.hand.open}</button>
      <Hand session={session} ref={hand} />
    </header>
  );
}
