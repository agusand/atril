import katex from "katex";
import type { JSX } from "react";

/** Between two signs on a line of its own, or inside a line. */
const FORMULAS = /(\$\$[^$]+\$\$|\$[^$]+\$)/;

/** A text with its formulas drawn. The rest is shown as it was typed, never as markup, and a formula that cannot be read stays as it is. */
export default function Drawn({ text }: { text: string }): JSX.Element {
  return <>{text.split(FORMULAS).map((piece, i) => {
    if (i % 2 === 0) return piece;
    const displayMode = piece.startsWith("$$");
    const html = katex.renderToString(piece.replaceAll("$", "").trim(), { displayMode, throwOnError: false, trust: false, strict: "ignore" });
    return <span key={i} className={displayMode ? "formula-block" : "formula"} dangerouslySetInnerHTML={{ __html: html }} />;
  })}</>;
}
