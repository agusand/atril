import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { passages, renderBlock, renderInline } from "../build/markdown.ts";

describe("text of the content", () => {
  it("keeps the punctuation around a formula in the same unbreakable piece", () => {
    const html = renderInline("Hay que intercambiar ($x$), y después $y$. Sigue.");
    assert.match(html, /<span class="formula">\(<span class="katex">.*?<\/span>\),<\/span> y después/);
    assert.match(html, /<span class="formula"><span class="katex">.*<\/span>\.<\/span> Sigue\.$/);
  });

  it("renders formulas inline, on their own line and in tables", () => {
    assert.match(renderBlock("Queda\n\n$$S = \\int L\\,dt.$$\n\ny listo."), /<p>Queda<\/p>\s*<div class="formula-block" tabindex="0" role="group"[^>]*><span class="katex-display">[\s\S]*<\/div>\s*<p>y listo\.<\/p>/);
    assert.match(renderBlock("| $x$ | b |\n| --- | --- |\n| 1 | $q_i(t)$ |"), /<td><span class="formula"><span class="katex">/);
  });

  it("does not take the marks of a formula for Markdown", () => {
    const html = renderInline("$a_i b_i * c * d$ y *esto*");
    assert.match(html, /a_i b_i \* c \* d<\/annotation>/);
    assert.match(html, /<em>esto<\/em>$/);
  });

  it("shows markup as text instead of running it", () => {
    assert.doesNotMatch(renderBlock("<img src=x onerror=alert(1)>\n\nhola <b>x</b>"), /<img|<b>/);
    assert.doesNotMatch(renderInline("[x](javascript:alert(1))"), /href="javascript/);
  });

  it("refuses a formula that cannot be drawn", () => {
    assert.throws(() => renderInline("$\\nosuchcommand$"), /nosuchcommand/);
  });
});

describe("a long text", () => {
  it("is cut at its headings, or at the names in bold when it has none", () => {
    const titles = (text: string) => passages(text).map(({ title }) => title);
    assert.deepEqual(titles("Antes.\n\n### Uno\n\nTexto.\n\n**Dos.** Sigue en uno.\n\n### Tres\n\nFin."), ["", "Uno", "Tres"]);
    assert.deepEqual(titles("## Parte\n\n### Uno\n\nTexto."), ["Parte", "Uno"]);
    assert.deepEqual(titles("**Uno.** Texto.\n\nMás de uno.\n\n**Dos preguntas, cuatro respuestas.**\n\n| a |\n| --- |\n| 1 |"), ["Uno", "Dos preguntas, cuatro respuestas"]);
    assert.deepEqual(titles("Una **palabra** fuerte."), [""]);
    assert.deepEqual(passages(""), []);
    assert.match(passages("**Uno.** Texto.\n\nMás.")[0]?.html ?? "", /^<p>Texto\.<\/p>\s*<p>Más\.<\/p>$/);
  });
});
