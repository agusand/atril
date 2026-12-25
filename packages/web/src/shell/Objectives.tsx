import type { JSX } from "react";
import type { Html, Notebook } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { AskPoint } from "../tutor/AskTutor.tsx";
import { useBench } from "./bench.ts";
import { Icon } from "./Icon.tsx";
import { Rich } from "./Rich.tsx";

const words = texts.objectives;

interface Props {
  points: readonly Html[];
  /** What they are of, to ask the tutor about one of them. Null when it is nothing that one can ask about. */
  of: Notebook | null;
  phase?: number;
  isOver?: boolean;
  isBare?: boolean;
}

/** What one must know at the end: seen before beginning, and again on finishing. Nobody answers it here, and it says nothing of how one is. */
export function Objectives({ points, of: subject, phase, isOver = false, isBare = false }: Props): JSX.Element | null {
  const { tutor } = useBench();
  if (points.length === 0) return null;
  return (
    <section className="objectives" data-over={isOver || undefined}>
      <h2>{phase === undefined ? words.title : words.ofPhase(phase)}</h2>
      {!isBare && <p className="faint">{isOver ? words.after : words.before}</p>}
      {subject !== null && !isBare && tutor.canAsk && <p className="faint">{texts.tutor.ask.press} <Icon name="tutor" size={12} /> {texts.tutor.ask.points}</p>}
      <ul>{points.map((html) => <li key={html}><Rich as="span" html={html} />{subject !== null && <AskPoint subject={subject} />}</li>)}</ul>
    </section>
  );
}
