import { useRef, useState, type JSX, type ReactNode } from "react";
import type { Link } from "../navigation.ts";
import type { Written } from "../study/session-state.ts";
import type { StudySession } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { Hand } from "./Hand.tsx";
import { Icon } from "./Icon.tsx";
import { Mark } from "./Mark.tsx";
import type { Mood } from "./mood.ts";
import { Tool } from "./Tool.tsx";

interface Props {
  session: StudySession | null;
  title: string;
  toHome: Link;
  toRoute: Link;
  /** The way to the library, and which of the two is open. Only outside a session. */
  toLibrary?: Link;
  current?: "route" | "library" | null;
  mood: Mood;
  onSwitchMood: () => void;
  children?: ReactNode;
  /** What was written before starting again. */
  earlier?: readonly Written[];
}

/** Where one is, on the left, and what one can do from anywhere, on the right. Outside a session `session` is null. `children` says whether it is saved. */
export function Header({ session, title, toHome, toRoute, toLibrary, current = null, mood, onSwitchMood, earlier = [], children }: Props): JSX.Element {
  const hand = useRef<HTMLDialogElement>(null);
  const [isOpen, setOpen] = useState(false);
  const handTitle = texts.hand.title(session?.reading?.kind === "text");
  const consult = (): void => {
    hand.current?.showModal();
    setOpen(true);
  };
  return (
    <header className="lintel">
      <a className="brand" {...toHome} aria-label={texts.toHome}><Mark /><span>{texts.brand}</span></a>
      <p className="where-title">{title}</p>
      {session !== null && (
        <a className="tool step-tool" {...toRoute} data-tip={texts.toRoute}><Icon name="steps" /><span>{texts.step(session.place.position, session.place.steps)}</span></a>
      )}
      {children}
      <div className="tools">
        {toLibrary !== undefined && <>
          <a className="tool" {...toRoute} aria-current={current === "route" ? "page" : undefined} data-tip={texts.ruta.title}><Icon name="route" /><span>{texts.ruta.title}</span></a>
          <a className="tool" {...toLibrary} aria-current={current === "library" ? "page" : undefined} data-tip={texts.biblioteca.title}><Icon name="books" /><span>{texts.biblioteca.title}</span></a>
        </>}
        {session !== null && <Tool icon="notes" className="surface" aria-haspopup="dialog" aria-expanded={isOpen} onClick={consult}>{handTitle}</Tool>}
        <button type="button" className="tool icon-only mood" aria-label={texts.mood[mood === "day" ? "night" : "day"]} data-tip={texts.mood[mood === "day" ? "night" : "day"]} onClick={onSwitchMood}>
          <Icon name="sun" /><Icon name="moon" />
        </button>
      </div>
      {session !== null && <Hand session={session} earlier={earlier} ref={hand} onClose={() => setOpen(false)} />}
    </header>
  );
}
