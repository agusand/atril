import katex from "katex";
import { useMemo, type JSX } from "react";

/** No bigger than this, in letters: what draws the formula takes any size that it says. */
const LARGEST = 10;

function drawn(tex: string, isDisplayed: boolean): string | null {
  try {
    return katex.renderToString(tex.trim(), { displayMode: isDisplayed, throwOnError: false, trust: false, strict: "ignore", maxSize: LARGEST, errorColor: "currentcolor" });
  } catch {
    // Not a mistake of the formula, which is drawn as such: it was too much for what draws it.
    return null;
  }
}

/**
 * A formula that nobody checked. It can make no link nor load anything, it stays inside its own room, and one that cannot be drawn is shown as it
 * was written. Whoever uses it asks `drawing` first. It weighs, so load it with what uses it.
 */
export function Formula({ tex, isDisplayed }: { tex: string; isDisplayed: boolean }): JSX.Element {
  const html = useMemo(() => drawn(tex, isDisplayed), [tex, isDisplayed]);
  const name = isDisplayed ? "formula-block" : "formula unchecked";
  return html === null ? <span>{tex}</span> : <span className={name} dangerouslySetInnerHTML={{ __html: html }} />;
}
