import type { ComponentProps, JSX } from "react";
import { Icon, type IconName } from "./Icon.tsx";

/** The keys of a shortcut, drawn. Whoever listens hears it with the name of what it does. */
export function Keys({ children }: { children: string }): JSX.Element {
  return <span className="keys" aria-hidden="true">{children.split(" ").map((key) => <kbd key={key}>{key}</kbd>)}</span>;
}

interface ButtonProps extends ComponentProps<"button"> {
  /** The one main action of a screen, another one, or one that is almost only its words. */
  kind?: "main" | "plain" | "quiet";
  icon?: IconName;
  keys?: string;
}

export function Button({ kind = "plain", icon, keys, children, ...button }: ButtonProps): JSX.Element {
  return (
    <button type="button" className={`button ${kind}`} {...button}>
      {icon !== undefined && <Icon name={icon} />}{children}{keys !== undefined && <Keys>{keys}</Keys>}
    </button>
  );
}

interface Props extends ComponentProps<"button"> {
  icon: IconName;
  /** Says what it does when it has only an icon: it is its accessible name and its tooltip. */
  tip?: string;
  keys?: string;
  /** Where the tooltip opens. */
  side?: "up" | "left";
}

/** A secondary action: an icon and its words, or an icon alone. Links in the same place take the class `tool`. */
export function Tool({ icon, tip, keys, side, children, className, ...button }: Props): JSX.Element {
  return (
    <button type="button" {...button} className={className === undefined ? "tool" : `tool ${className}`} aria-label={tip ?? button["aria-label"]} data-tip={tip === undefined ? undefined : [tip, keys].filter(Boolean).join("  ")} data-side={side}>
      <Icon name={icon} />{children !== undefined && <span>{children}</span>}
    </button>
  );
}
