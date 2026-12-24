import type { JSX } from "react";
import { Icon } from "../shell/Icon.tsx";
import type { Wording } from "../study/session-state.ts";
import { texts } from "../texts.ts";
import { plainWords } from "./plain-words.ts";

const words = texts.saving.reworded;

/** What the question of a text said while it was written, if today it says something else. Folded where one is writing, and `open` where one reads. */
export function Reworded({ askedAs, open = false }: { askedAs: readonly Wording[] | undefined; open?: boolean }): JSX.Element | null {
  if (askedAs === undefined || askedAs.length === 0) return null;
  const said = askedAs.map(({ title, isSure, occurredAt, utcOffset }) => (
    <div key={occurredAt}><p>{words.on(occurredAt, utcOffset, isSure)}</p><p className="said-before">{plainWords(title)}</p></div>
  ));
  if (open) return <div className="reworded">{said}</div>;
  return <details className="reworded"><summary className="tool"><Icon name="paper" /><span>{words.what}</span></summary>{said}</details>;
}
