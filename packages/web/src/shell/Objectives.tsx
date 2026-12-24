import type { JSX } from "react";
import type { Html } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { Rich } from "./Rich.tsx";

const words = texts.objectives;

/** What one must know at the end: seen before beginning, and again on finishing. Nobody answers it here, and it says nothing of how one is. */
export function Objectives({ points, phase, isOver = false, isBare = false }: { points: readonly Html[]; phase?: number; isOver?: boolean; isBare?: boolean }): JSX.Element | null {
  if (points.length === 0) return null;
  return (
    <section className="objectives" data-over={isOver || undefined}>
      <h2>{phase === undefined ? words.title : words.ofPhase(phase)}</h2>
      {!isBare && <p className="faint">{isOver ? words.after : words.before}</p>}
      <ul>{points.map((html) => <Rich key={html} as="li" html={html} />)}</ul>
    </section>
  );
}
