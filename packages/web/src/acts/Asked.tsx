import type { JSX } from "react";
import { Rich } from "../shell/Rich.tsx";
import type { Prompt } from "../study/study-session.ts";
import { texts } from "../texts.ts";

/** A question in large type. A long one takes a smaller letter, so that it still fits at a glance. */
export function Asked({ prompt, fresh = false }: { prompt: Pick<Prompt, "text" | "long">; fresh?: boolean }): JSX.Element {
  return <Rich as="p" className={`asked${prompt.long ? " long" : ""}${fresh ? " arriving" : ""}`} html={prompt.text} />;
}

interface PagerProps { prompts: readonly Prompt[]; current: number; isDone: (prompt: Prompt) => boolean; onChoose: (index: number) => void }

/** Several questions of the same act, one at a time. */
export function Pager({ prompts, current, isDone, onChoose }: PagerProps): JSX.Element | null {
  if (prompts.length < 2) return null;
  return (
    <nav className="pager" aria-label={texts.questions}>{prompts.map((prompt, i) => (
      <button key={prompt.reference} type="button" aria-label={texts.question(i + 1, prompts.length)} aria-current={i === current ? "true" : undefined}
        data-done={isDone(prompt) || undefined} onClick={() => onChoose(i)}>{i + 1}</button>
    ))}</nav>
  );
}

/** The answer of a prompt, with what a good one has and how to go further. It is shown only after asking for it. */
export function Answer({ prompt, children }: { prompt: Prompt; children?: JSX.Element | false }): JSX.Element {
  return (
    <div className="answer unfolded">
      {prompt.answer !== null && <Rich html={prompt.answer} />}
      {children}
      {prompt.criteria.length > 0 && <><h3>{texts.comparar.look}</h3><ul>{prompt.criteria.map((html) => <Rich key={html} as="li" html={html} />)}</ul></>}
      {prompt.mistakes.length > 0 && <><h3>{texts.comparar.short}</h3><ul>{prompt.mistakes.map((html) => <Rich key={html} as="li" html={html} />)}</ul></>}
      {prompt.followUps.length > 0 && <><h3>{texts.comparar.further}</h3><ul>{prompt.followUps.map((html) => <Rich key={html} as="li" html={html} />)}</ul></>}
    </div>
  );
}
