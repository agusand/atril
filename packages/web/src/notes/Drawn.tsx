import type { JSX } from "react";
import { Formula } from "../shell/Formula.tsx";
import { drawing } from "../study/formulas.ts";

/** Between two signs on a line of its own, or inside a line. */
const FORMULAS = /(\$\$[^$]+\$\$|\$[^$]+\$)/;

/** A text with its formulas drawn. The rest is shown as it was typed, never as markup, and so is a formula that cannot be drawn. */
export default function Drawn({ text }: { text: string }): JSX.Element {
  const canDraw = drawing();
  return <>{text.split(FORMULAS).map((piece, i) => {
    const tex = piece.replaceAll("$", "");
    return i % 2 === 0 || !canDraw(tex) ? piece : <Formula key={i} tex={tex} isDisplayed={piece.startsWith("$$")} />;
  })}</>;
}
