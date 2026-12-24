import { startTransition, use, useState, type JSX } from "react";
import type { Contents } from "../study/contents.ts";
import { texts } from "../texts.ts";

const words = texts.loading;

interface Props<Value> { contents: Contents<Value>; id: string; children: (value: Value) => JSX.Element }

/** What is loaded when it is opened. While it arrives the screen that there was stays; if it does not, it says so and can be asked for again. */
export function Arriving<Value>({ contents, id, children }: Props<Value>): JSX.Element {
  const [, askAgain] = useState(0);
  const value = use(contents.of(id));
  if (value !== null) return children(value);
  const retry = (): void => {
    contents.forget(id);
    startTransition(() => askAgain((times) => times + 1));
  };
  return (
    <main className="stage"><article className="sheet waiting" role="alert">
      <h1>{words.lost}</h1>
      <p className="lead">{words.lostWhat}</p>
      <p><button type="button" className="solid" onClick={retry}>{words.retry}</button></p>
      <p className="quiet">{words.ifItGoesOn}</p>
    </article></main>
  );
}
