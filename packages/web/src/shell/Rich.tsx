import type { JSX } from "react";
import type { Html } from "../study/study-session.ts";

/** Text of the content, already rendered from this repository when building. Markup written by a person never gets here. */
export function Rich({ html, as: Tag = "div", className }: { html: Html; as?: "div" | "p" | "span" | "li" | "dd" | "h2" | "h3"; className?: string }): JSX.Element {
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
}
