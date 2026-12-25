import { texts } from "../texts.ts";
import type { SpotKind } from "./spot.ts";

const words = texts.tutor.ask;

/** A question that is already written. One that `isBeginning` is for the person to go on with. */
export interface Ask { name: string; text: string; isBeginning?: boolean }

/** `hasWork` is whether something is written about the problem: the tutor does not see the paper. */
export function asksOfProblem(hasWork: boolean): Ask[] {
  return [
    hasWork ? { name: words.review, text: words.reviewSaid } : { name: words.review, text: words.reviewBegin, isBeginning: true },
    { name: words.hint, text: words.hintSaid }, { name: words.result, text: words.resultSaid },
  ];
}

/** What can be asked of a place without writing. In a problem it is of use all the way; elsewhere, only to begin. */
export function asksOf(kind: SpotKind, hasWork: boolean, isBlank: boolean): Ask[] {
  if (kind === "problem") return asksOfProblem(hasWork);
  if (!isBlank) return [];
  const same = (text: string): Ask => ({ name: text, text });
  switch (kind) {
    case "reading": return [{ name: words.question, text: words.questionSaid }, same(words.whyNow)];
    case "phase": return [{ name: words.question, text: words.questionSaid }, same(words.toKnow)];
    case "program": return [same(words.where)];
  }
}
