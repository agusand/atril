import type { BookReading, Prompt, StudySession } from "./study-session.ts";

/**
 * What to have in mind on a leaf, the most precise first. The questions for the reading go before the attempts, which
 * come back only where nothing else is asked.
 */
export function askedAt({ prompts }: StudySession, { asked }: BookReading, at: number): Prompt[] {
  const here = asked.filter(({ from, to }) => from <= at && at <= to).sort((a, b) => (a.to - a.from) - (b.to - b.from));
  const among = (list: readonly Prompt[]): Prompt[] => here.flatMap(({ prompt }) => list.find(({ reference }) => reference === prompt) ?? []);
  const guides = among(prompts.guide);
  return guides.length > 0 ? guides : among(prompts.try);
}
