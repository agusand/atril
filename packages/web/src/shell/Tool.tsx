import type { ComponentProps, JSX } from "react";
import { Icon, type IconName } from "./Icon.tsx";

interface Props extends ComponentProps<"button"> {
  icon: IconName;
  /** Says what it does when it has only an icon: it is its accessible name and its tooltip. */
  tip?: string;
}

/** A secondary action: an icon and its words on a quiet surface. Links in the same place take the class `tool`. */
export function Tool({ icon, tip, children, className, ...button }: Props): JSX.Element {
  return (
    <button type="button" {...button} className={className === undefined ? "tool" : `tool ${className}`} aria-label={tip ?? button["aria-label"]} data-tip={tip}>
      <Icon name={icon} />{children !== undefined && <span>{children}</span>}
    </button>
  );
}
