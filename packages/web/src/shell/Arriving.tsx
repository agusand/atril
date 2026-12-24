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
    <article className="sheet-page" role="alert">
      <h1 className="page-title">{words.lost}</h1>
      <p className="soft">{words.lostWhat}</p>
      <p className="actions"><button type="button" className="button main" onClick={retry}>{words.retry}</button></p>
      <p className="help">{words.ifItGoesOn}</p>
    </article>
  );
}
