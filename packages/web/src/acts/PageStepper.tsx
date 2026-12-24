import type { JSX } from "react";
import { texts } from "../texts.ts";

interface Props {
  /** The page, or the name of the place in what has no pages. */
  place: number | string;
  isFirst: boolean;
  isLast: boolean;
  /** One step back or forward. */
  onStep: (by: -1 | 1) => void;
  /** Id of the text that names it, when the act asks for the place with words. */
  labelledBy?: string;
}

/** Where one is in the reading, and one step back or forward inside it. */
export function PageStepper({ place, isFirst, isLast, onStep, labelledBy }: Props): JSX.Element {
  const words = texts.leer;
  return (
    <div className="page-now" role={labelledBy === undefined ? undefined : "group"} aria-labelledby={labelledBy}>
      <button type="button" className="turn" aria-label={words.previous} disabled={isFirst} onClick={() => onStep(-1)}><span aria-hidden="true">−</span></button>
      <p aria-live="polite"><span className="visually-hidden">{words.where} </span>
        <span key={place} className={typeof place === "number" ? "page-number" : "place-name"}>{place}</span></p>
      <button type="button" className="turn" aria-label={words.next} disabled={isLast} onClick={() => onStep(1)}><span aria-hidden="true">+</span></button>
    </div>
  );
}
