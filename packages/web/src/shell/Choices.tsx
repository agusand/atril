import type { JSX } from "react";

interface Props<Value extends string> { name: string; value: Value | null; options: readonly (readonly [Value, string])[]; onChoose: (value: Value) => void }

/** One of a few, side by side. */
export function Choices<Value extends string>({ name, value, options, onChoose }: Props<Value>): JSX.Element {
  return (
    <div className="choices-row" role="group" aria-label={name}>{options.map(([each, text]) => (
      <button key={each} type="button" aria-pressed={each === value} onClick={() => onChoose(each)}>{text}</button>
    ))}</div>
  );
}
