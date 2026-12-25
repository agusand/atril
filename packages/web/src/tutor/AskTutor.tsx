import type { JSX } from "react";
import { useBench } from "../shell/bench.ts";
import { Button, Tool } from "../shell/Tool.tsx";
import type { Notebook } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { asksOfProblem } from "./asks.ts";

// The ways to the tutor from where one is stuck. Without a tutor to ask, none of them is there.

const words = texts.tutor.ask;

/** Next to a point of what one must know: the tutor asks about it. */
export function AskPoint({ subject }: { subject: Notebook }): JSX.Element | null {
  const { tutor } = useBench();
  if (!tutor.canAsk) return null;
  return (
    <Tool icon="tutor" tip={words.point} side="left" onClick={({ currentTarget }) => {
      const point = currentTarget.parentElement?.firstElementChild;
      if (point != null) tutor.ask(words.aPoint(sourceOf(point)), subject);
    }} />
  );
}

/** Next to a doubt that was written. `place` is where of the reading it is, if it says something. */
export function AskDoubt({ subject, text, place }: { subject: Notebook; text: string; place: string | null }): JSX.Element | null {
  const { tutor } = useBench();
  if (!tutor.canAsk || text.trim() === "") return null;
  return <Tool icon="tutor" className="ask-doubt" onClick={() => tutor.ask(words.aDoubt(text.trim(), place), subject)}>{words.doubt}</Tool>;
}

/** With a problem on paper. `hasWork` is whether something is written of what came out. */
export function AskProblem({ subject, hasWork }: { subject: Notebook; hasWork: boolean }): JSX.Element | null {
  const { tutor } = useBench();
  if (!tutor.canAsk) return null;
  return (
    <section>
      <h2>{words.problem}</h2>
      <p className="actions">{asksOfProblem(hasWork).map(({ name, text, isBeginning }) => <Button key={name} onClick={() => (isBeginning === true ? tutor.offer(text, subject) : tutor.ask(text, subject))}>{name}</Button>)}</p>
      <p className="faint">{words.problemWhat}</p>
    </section>
  );
}

/** What an element says, with each formula as it was written: drawn, it is letters without order. */
function sourceOf(element: Element): string {
  const range = document.createRange();
  range.selectNodeContents(element);
  const copy = range.cloneContents();
  for (const formula of copy.querySelectorAll(".katex")) formula.replaceWith(`$${formula.querySelector("annotation")?.textContent ?? ""}$`);
  return copy.textContent.trim();
}
