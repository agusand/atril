import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { plainWords, withoutSigns } from "../src/saving/plain-words.ts";
import { canDraw, drawing } from "../src/study/formulas.ts";
import { arrived, blocksOf, type Block, type Inline } from "../src/tutor/answer-text.ts";

/** The longest answer that the tutor gives. */
const LONGEST = 30_000;
const fill = (piece: string): string => piece.repeat(Math.ceil(LONGEST / piece.length)).slice(0, LONGEST);
const nest = (open: string, close: string, times = Math.floor(LONGEST / (open.length + close.length))): string => `${open.repeat(times)}x${close.repeat(times)}`;

/** How many pieces are inside one another, and how many there are. */
function shapeOf(blocks: readonly Block[]): { depth: number; formulas: number } {
  let [depth, formulas] = [0, 0];
  const all: { piece: Block | Inline; at: number }[] = blocks.map((piece) => ({ piece, at: 1 }));
  for (let next = all.pop(); next !== undefined; next = all.pop()) {
    const { piece, at } = next;
    depth = Math.max(depth, at);
    if (piece.kind === "formula") formulas += 1;
    const inside = "inside" in piece ? piece.inside : piece.kind === "list" ? piece.items.flat() : piece.kind === "table" ? [piece.head, ...piece.rows].flat(2) : [];
    for (const each of inside) all.push({ piece: each, at: at + 1 });
  }
  return { depth, formulas };
}
const DEEPEST = 25;

describe("a text made to break what draws it", () => {
  const families: Readonly<Record<string, string>> = {
    quotations: fill(">"), "quotations apart": fill("> "), lists: fill("- "), "numbered lists": fill("1. "), "lists in quotations": fill("> - "), "lists by their margin": Array.from({ length: 170 }, (_, i) => `${" ".repeat(2 * i)}- a`).join("\n"),
    emphasis: nest("*a ", " b*"), "strong emphasis": nest("**a ", " b**"), "emphasis that does not close": fill("*a "), asterisks: fill("*"), mixed: fill("*_"), crossed: nest("~~a ", " b~~"),
    brackets: nest("[", "]"), links: nest("[a", "](b)"), images: fill("!["), "wide table": `|${"a|".repeat(4000)}\n|${"-|".repeat(4000)}\n|${"b|".repeat(4000)}`,
    signs: fill("$"), formulas: fill("$x$ "), "deep formula": `$${nest("{", "}")}$`, roots: `$${nest("\\sqrt{", "}")}$`, "deep formula apart": `$$\n${nest("\\boxed{", "}")}\n$$`, "without braces": `$${fill("\\displaystyle ")}x$`, "signs that open and do not close": fill("$$a\n"),
  };
  for (const [name, text] of Object.entries(families)) {
    it(`${name}: is shown, with few things inside others`, () => {
      const { depth, formulas } = shapeOf(blocksOf(text));
      assert.ok(depth >= 1 && depth <= DEEPEST, `${depth} deep`);
      assert.ok(formulas <= 400, `${formulas} formulas`);
      assert.ok(plainWords(text).length > 0 && withoutSigns(text).length > 0 && arrived(text).length <= text.length);
    });
  }

  it("keeps all its words when it cannot be drawn", () => {
    const quoted = `${"> ".repeat(2000)}hola`;
    assert.deepEqual(blocksOf(quoted), [{ kind: "plain", raw: quoted, text: quoted }]);
    // The rest of a paragraph is drawn although one formula of it is not.
    const [paragraph] = blocksOf(`Antes $${nest("\\sqrt{", "}", 60)}$ y después $x^2$.`);
    assert.ok(paragraph?.kind === "paragraph");
    assert.deepEqual(paragraph.inside.map(({ kind }) => kind), ["text", "formula", "text"]);
  });

  it("is few pieces when it is only text, and is never nothing", () => {
    const [signs] = blocksOf(fill("\\#"));
    assert.ok(signs?.kind === "paragraph");
    assert.equal(signs.inside.length, 1);
    // A list of addresses that nothing uses would leave no trace.
    assert.deepEqual(blocksOf("[a]: b\n[c]: d"), [{ kind: "plain", raw: "[a]: b\n[c]: d", text: "[a]: b\n[c]: d" }]);
  });

  it("leaves alone what a person or the tutor really writes", () => {
    const text = `${"> una\n> > dos\n\n".repeat(20)}- a\n  - b\n    - c\n      - d\n\n**${"palabra ".repeat(50)}fin** y *otra* $\\frac{1}{1+\\frac{1}{1+\\sqrt{x}}}$`;
    const { depth, formulas } = shapeOf(blocksOf(text));
    assert.equal(formulas, 1);
    assert.ok(depth > 4 && !blocksOf(text).some(({ kind }) => kind === "plain"));
  });
});

describe("a formula", () => {
  it("is drawn when it is one of those that are written", () => {
    for (const tex of ["", "F=ma", "\\begin{pmatrix}1&0\\\\0&1\\end{pmatrix}", "\\left(1+\\sqrt{1+\\frac{2K}{mg}\\,\\frac{H}{L}}\\right)", "x\\in[0,1)", "\\longrightarrow\\Longleftrightarrow\\left\\{a\\right.", nest("{", "}", 25)]) assert.ok(canDraw(tex), tex);
  });

  it("is not when it is too deep, too long, or defines something that can grow by itself", () => {
    const deep = [nest("{", "}", 26), nest("\\sqrt{", "}", 26), nest("\\left(", "\\right)", 26), nest("\\begin{matrix}", "\\end{matrix}", 26), nest("\\sqrt[", "]{x}", 26), "{".repeat(26)];
    const defined = ["\\def\\a{x}\\a", "\\gdef\\a{x}", "\\edef\\a{x}", "\\xdef\\a{x}", "\\let\\a=b", "\\futurelet\\a b", "\\global\\let\\a=b", "\\newcommand{\\a}{x}", "\\renewcommand{\\a}{x}", "\\providecommand{\\a}{x}", "\\message{x}", "\\errmessage{x}", "\\show x"];
    for (const tex of [...deep, ...defined, "x+".repeat(1501)]) assert.ok(!canDraw(tex), tex.slice(0, 60));
  });

  it("counts what nests without a group: size, colour, style and the old letters, until their group or their cell ends", () => {
    const switches = ["\\tiny", "\\sixptsize", "\\scriptsize", "\\footnotesize", "\\small", "\\normalsize", "\\large", "\\Large", "\\LARGE", "\\huge", "\\Huge", "\\displaystyle", "\\textstyle", "\\scriptstyle", "\\scriptscriptstyle",
      "\\rm", "\\sf", "\\tt", "\\bf", "\\it", "\\cal", "\\color red"];
    for (const each of switches) assert.deepEqual([canDraw(`${`${each} `.repeat(25)}x`), canDraw(`${`${each} `.repeat(26)}x`)], [true, false], each);
    assert.ok(!canDraw("\\Huge\\tiny".repeat(290)));
    // They add up with the groups, and nothing that only looks like the end of a group takes them away.
    const hidden = [`${"{\\Huge ".repeat(13)}x${"}".repeat(13)}`, "[\\Huge]".repeat(26), "\\Huge\\\\".repeat(26), "{%}\n".repeat(26), "\\verb|}|{".repeat(26), "\\Huge\\}".repeat(26), `${"\\bgroup ".repeat(26)}x${"\\egroup ".repeat(26)}`, `${"\\begingroup ".repeat(26)}x${"\\endgroup ".repeat(26)}`];
    for (const tex of hidden) assert.ok(!canDraw(tex), tex.slice(0, 40));
    // What is over does not count: a long table can have one in each cell.
    const table = `\\begin{aligned}${"\\displaystyle x&\\displaystyle y\\\\".repeat(40)}\\end{aligned}`;
    for (const tex of [table, "{\\color{red}x}".repeat(40), "\\left(\\displaystyle x\\right)".repeat(40), "50\\%\\,x", "\\displaystyle\\sum_{i}\\text{\\small a}"]) assert.ok(canDraw(tex), tex.slice(0, 40));
  });

  it("has a limit for all those of a text, and the ones after it stay as they were written", () => {
    const many = drawing();
    assert.deepEqual([Array.from({ length: 401 }, () => many("x")).filter(Boolean).length, many("x")], [400, false]);
    const long = drawing();
    assert.deepEqual(Array.from({ length: 8 }, () => long("x".repeat(2500))), [true, true, true, true, true, true, false, false]);
  });
});
