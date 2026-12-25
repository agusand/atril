import { lazy, Suspense, type JSX } from "react";
import { plainWords } from "../saving/plain-words.ts";
import { Safe } from "../shell/Safe.tsx";

const HAS_FORMULA = /\$[^$]+\$/;

/** Without what draws them, the formulas in letters. */
function InLetters({ text }: { text: string }): JSX.Element {
  return <>{plainWords(text)}</>;
}

/** What draws the formulas weighs more than the rest of the screen, so it is loaded when there is one to draw. */
const Drawn = lazy(() => import("./Drawn.tsx").catch(() => ({ default: InLetters })));

/** The words of the person, with their formulas drawn. */
export function Written({ text }: { text: string }): JSX.Element {
  return <p className="my-words">{HAS_FORMULA.test(text) ? <Safe of={text} otherwise={text}><Suspense fallback={<InLetters text={text} />}><Drawn text={text} /></Suspense></Safe> : text}</p>;
}
