import { withoutSigns } from "../saving/plain-words.ts";

/** Some blocks of an answer as a note: only words and formulas, which is what a note draws, and who said it. */
export function noteFrom(raws: readonly string[]): string {
  return `Del tutor: ${raws.map(withoutSigns).join("\n\n")}`;
}
