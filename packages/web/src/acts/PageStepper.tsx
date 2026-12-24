import type { JSX } from "react";
import { Icon, type IconName } from "../shell/Icon.tsx";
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

const words = texts.leer;

/** Where one is in the reading, and one step back or forward inside it. `turning` is false when the page is turned elsewhere. */
export function PageStepper({ place, isFirst, isLast, onStep, labelledBy, turning = true }: Props & { turning?: boolean }): JSX.Element {
  const icons = labelledBy === undefined ? undefined : ["less", "more"] as const;
  return (
    <div className="page-now" role={labelledBy === undefined ? undefined : "group"} aria-labelledby={labelledBy}>
      {turning && <Turn by={-1} icon={icons?.[0]} disabled={isFirst} onStep={onStep} />}
      <p aria-live="polite"><span className="visually-hidden">{words.where} </span>
        <span key={place} className={typeof place === "number" ? "page-number" : "place-name"}>{place}</span></p>
      {turning && <Turn by={1} icon={icons?.[1]} disabled={isLast} onStep={onStep} />}
    </div>
  );
}

interface TurnProps extends Pick<Props, "onStep"> {
  by: -1 | 1;
  disabled: boolean;
  /** Turning a page is an arrow; correcting its number, a sign. */
  icon?: IconName | undefined;
}

export function Turn({ by, disabled, onStep, icon = by === 1 ? "next" : "previous" }: TurnProps): JSX.Element {
  return <button type="button" className="turn" aria-label={by === 1 ? words.next : words.previous} disabled={disabled} onClick={() => onStep(by)}><Icon name={icon} /></button>;
}
