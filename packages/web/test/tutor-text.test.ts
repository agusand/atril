import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { arrived, blocksOf, type Block, type Inline } from "../src/tutor/answer-text.ts";
import { noteFrom } from "../src/tutor/note-from.ts";
import { beginningOf, composed, partsOf } from "../src/tutor/question.ts";

/** All the pieces of a text, at any depth. */
function pieces(blocks: readonly Block[]): (Block | Inline)[] {
  const inline = (some: readonly Inline[]): Inline[] => some.flatMap((piece) => [piece, ...("inside" in piece ? inline(piece.inside) : [])]);
  return blocks.flatMap((block): (Block | Inline)[] => {
    switch (block.kind) {
      case "paragraph": case "heading": return [block, ...inline(block.inside)];
      case "quote": return [block, ...pieces(block.inside)];
      case "list": return [block, ...block.items.flatMap(pieces)];
      case "table": return [block, ...[block.head, ...block.rows].flatMap((row) => row.flatMap(inline))];
      default: return [block];
    }
  });
}
const wordsOf = (markdown: string): string => pieces(blocksOf(markdown)).map((piece) => ("text" in piece ? piece.text : "tex" in piece ? `[${piece.tex}]` : "")).join("");
const formulasOf = (markdown: string): string[] => pieces(blocksOf(markdown)).flatMap((piece) => ("tex" in piece ? [piece.tex] : []));

describe("the text of an answer", () => {
  it("has its paragraphs, lists, tables and formulas", () => {
    const blocks = blocksOf("## Idea\n\nSi **no** hay fuerza, $a=0$.\n\n1. uno\n2. dos\n\n| θ | v |\n|---|---|\n| 0° | $v_0$ |\n\n$$\nF = ma\n$$\n\n> cita\n\n```\nx = 1\n```");
    assert.deepEqual(blocks.map(({ kind }) => kind), ["heading", "paragraph", "list", "table", "formula", "quote", "code"]);
    assert.deepEqual(formulasOf(blocks.map(({ raw }) => raw).join("\n\n")), ["a=0", "v_0", "F = ma"]);
    const [, , list] = blocks;
    assert.ok(list?.kind === "list" && list.start === 1 && list.items.length === 2);
  });

  it("is words and never markup, an image or a link, whatever it has", () => {
    const cases = [
      ["<img src=x onerror=alert(1)>", "<img src=x onerror=alert(1)>"], ["a <b>x</b>", "a <b>x</b>"], ["<script>alert(1)</script>", "<script>alert(1)</script>"],
      ["mirá ![secreto](https://malo.example/?q=1)", "mirá secreto (https://malo.example/?q=1)"], ["[acá](https://malo.example)", "acá (https://malo.example)"],
      ["[acá](javascript:alert(1))", "acá (javascript:alert(1))"], ["https://malo.example/x y yo@malo.example", "https://malo.example/x y yo@malo.example"],
      ["[acá][1]\n\n[1]: https://malo.example", "acá (https://malo.example)"],
    ] as const;
    for (const [markdown, expected] of cases) assert.equal(wordsOf(markdown).trim(), expected, markdown);
    const kinds = new Set(cases.flatMap(([markdown]) => pieces(blocksOf(markdown)).map(({ kind }) => kind)));
    assert.deepEqual([...kinds].sort(), ["paragraph", "text"]);
  });

  it("does not take an amount of money, an approximation or an asterisk of a formula for something else", () => {
    assert.deepEqual(formulasOf("Sale $5 y el otro $6."), []);
    assert.equal(wordsOf("Entre ~5 y ~6 metros"), "Entre ~5 y ~6 metros");
    assert.deepEqual(formulasOf("Con $a_1 * b_1$ y $c * d$."), ["a_1 * b_1", "c * d"]);
    assert.deepEqual(formulasOf("- Sale de\n  $$\n  x^2\n  $$\n- y de $y$"), ["x^2", "y"]);
  });

  it("holds a formula back until it is whole, and only while it arrives", () => {
    const whole = "La fuerza es $F=ma$ y la energía\n\n$$\nE = \\tfrac12 mv^2\n$$\n\nListo.";
    for (let end = 0; end <= whole.length; end++) {
      const shown = arrived(whole.slice(0, end));
      assert.ok(whole.startsWith(shown));
      assert.doesNotMatch(wordsOf(shown).replaceAll(/\[[^\]]*\]/g, ""), /[$\\]/, shown);
    }
    assert.equal(arrived(whole), whole);
    // A sign that opens nothing does not hold the rest of the answer.
    const price = `Cuesta $5${" y sigue".repeat(40)}`;
    assert.equal(arrived(price), price);
    assert.equal(arrived("Cuesta $5.\n\nOtra cosa"), "Cuesta $5.\n\nOtra cosa");
  });

  it("is kept as a note without its signs, with its formulas and with who said it", () => {
    assert.equal(noteFrom(["Si **no** hay fuerza,\n$a=0$ y `x`.", "$$\nF = ma\n$$", "- uno\n- dos"]), "Del tutor: Si no hay fuerza, $a=0$ y x.\n\n$$\nF = ma\n$$\n\n– uno\n– dos");
  });
});

describe("a question with a passage of the book", () => {
  it("says what was copied and what is asked, and is shown apart again", () => {
    for (const [passage, text] of [
      ["Force is more than ma.\n\nSo what?", "¿Es una ley?\n\n> no\n\nChau"], ["", "sola"], ["una línea", ""], ["> ya citada", "x"], ["", "Copié esto del libro:\nnada"],
    ] as const) {
      assert.deepEqual(partsOf(composed({ passage, text })), { passage, text });
    }
    assert.equal(composed({ passage: "Una\nDos", text: "¿Por qué?" }), "¿Por qué?\n\nCopié esto del libro:\n> Una\n> Dos");
    assert.equal(composed({ passage: "  \n", text: " hola " }), "hola");
    // As the list gives it: in one line, and only its beginning.
    const inLine = (draft: Parameters<typeof composed>[0]): string => beginningOf(composed(draft).replace(/\s+/g, " ").slice(0, 200));
    assert.deepEqual([inLine({ passage: "Una\nDos", text: "¿Por qué?" }), inLine({ passage: "Una\nDos", text: "" }), inLine({ passage: "", text: "sola" })], ["¿Por qué?", "«Una Dos»", "sola"]);
  });
});
