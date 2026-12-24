import type { JSX } from "react";
import { Rich } from "../shell/Rich.tsx";
import type { Program } from "../study/study-session.ts";
import { texts } from "../texts.ts";

/** How long the career is, and which of its stages can be studied. Said once, without listing them. */
export function Career({ program: { career, stages, description }, described = false }: { program: Program; described?: boolean }): JSX.Element {
  const ready = stages.map(({ number }) => number);
  return (
    <section className="career">
      <h2>{texts.inicio.career}</h2>
      {described && <Rich as="p" html={description} />}
      <div className="stages" aria-hidden="true">{career.map((title, i) => <i key={title} data-ready={ready.includes(i + 1) || undefined} />)}</div>
      <p>{described ? texts.inicio.stageOf(career.length, stages) : texts.inicio.written(career.length, stages)}</p>
    </section>
  );
}
