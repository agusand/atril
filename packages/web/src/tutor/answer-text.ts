import { drawing } from "../study/formulas.ts";
import { Marked, type MarkedToken, type Token, type TokenizerAndRendererExtension } from "marked";

// What the tutor says is Markdown that nobody checked. Here it becomes pieces of a few kinds, and none of them is markup, an image or a link:
// whatever a text brings, the screen has no way to draw them.

export type Inline =
  | { kind: "text" | "code"; text: string }
  | { kind: "strong" | "emphasis"; inside: readonly Inline[] }
  | { kind: "formula"; tex: string; isDisplayed: boolean }
  | { kind: "break" };

/** `raw` is the same in Markdown, as it came. */
export type Block = { raw: string } & (
  | { kind: "paragraph" | "heading"; inside: readonly Inline[] }
  | { kind: "formula"; tex: string }
  | { kind: "code"; text: string }
  | { kind: "quote"; inside: readonly Block[] }
  /** `start` is the first number, or null in a list without them. */
  | { kind: "list"; start: number | null; items: readonly (readonly Block[])[] }
  | { kind: "table"; head: readonly (readonly Inline[])[]; rows: readonly (readonly (readonly Inline[])[])[] }
  | { kind: "rule" }
  /** A text that cannot be read as Markdown without risk, whole and as it came. */
  | { kind: "plain"; text: string }
);

const FORMULA = "formula";
const blockFormula: TokenizerAndRendererExtension = {
  name: FORMULA, level: "block",
  start: (source) => /^ *\$\$/m.exec(source)?.index,
  tokenizer: (source) => {
    const match = /^ *\$\$([^$]+)\$\$[ \t]*(?:\n+|$)/.exec(source);
    return match === null ? undefined : { type: FORMULA, raw: match[0], tex: match[1] };
  },
};
const inlineFormula: TokenizerAndRendererExtension = {
  name: "inlineFormula", level: "inline",
  start: (source) => (source.includes("$") ? source.indexOf("$") : undefined),
  tokenizer: (source) => {
    // Two amounts of money are not a formula: it touches its signs, and no number follows it.
    const match = /^\$\$([^$]+)\$\$/.exec(source) ?? /^\$(?!\s)((?:\\.|[^$\\])+)(?<!\s)\$(?!\d)/.exec(source);
    return match === null ? undefined : { type: FORMULA, raw: match[0], tex: match[1], isDisplayed: match[0].startsWith("$$") };
  },
};
const marked = new Marked({ extensions: [blockFormula, inlineFormula] });

/** How many things can be one inside another. What is deeper is shown as it was written. */
const DEEPEST = 20;
/** How many signs of emphasis a paragraph can have: what reads them takes time that grows much faster than they do. */
const MOST_SIGNS = 1000;
/** The same of the signs that open or close a formula apart. It is twice as many as are drawn. */
const MOST_APART = 800;

export function blocksOf(markdown: string): Block[] {
  if (markdown.trim() === "") return [];
  const plain: Block[] = [{ kind: "plain", raw: markdown, text: markdown }];
  if (isTangled(markdown)) return plain;
  try {
    const blocks = new Reading().blocks(marked.lexer(markdown), 1);
    return blocks.length === 0 ? plain : blocks;
  } catch {
    // It was too deep for what reads it.
    return plain;
  }
}

/** Whether what reads Markdown would take too long, or fall. It has to be seen before: while an answer arrives, it is read again and again. */
function isTangled(markdown: string): boolean {
  if (/\${5}/.test(markdown) || (markdown.match(/\$\$/g)?.length ?? 0) > MOST_APART) return true;
  if (markdown.split("\n").some((line) => marksBefore(line) > DEEPEST)) return true;
  return markdown.split(/\n[ \t]*\n/).some((paragraph) => (paragraph.match(/[*_~]+/g)?.length ?? 0) > MOST_SIGNS);
}

/** How many quotations and lists a line opens before its first word. */
function marksBefore(line: string): number {
  const mark = /[ \t]*(?:>|[-*+](?=[ \t])|\d{1,9}[.)](?=[ \t]))/y;
  let count = 0;
  while (mark.test(line)) count += 1;
  return count;
}

/** Any that is not one of our formulas is made by Marked. */
const isFormula = (token: Token): boolean => token.type === FORMULA;
const isMarked = (token: Token): token is MarkedToken => !isFormula(token);
const texOf = (token: Token): string => ("tex" in token ? String(token["tex"]).trim() : "");

/** One text while it becomes pieces: how deep it goes, and how many of its formulas are drawn. */
class Reading {
  readonly #canDraw = drawing();

  blocks(tokens: readonly Token[], depth: number): Block[] {
    return tokens.flatMap((token) => this.#block(token, depth));
  }

  #block(token: Token, depth: number): Block[] {
    const { raw } = token;
    if (depth > DEEPEST) return [{ kind: "plain", raw, text: raw }];
    if (!isMarked(token)) {
      const tex = texOf(token);
      return [this.#canDraw(tex) ? { kind: "formula", raw, tex } : { kind: "plain", raw, text: raw.trim() }];
    }
    const inside = (tokens: readonly Token[]): Inline[] => this.#line(tokens, depth + 1);
    switch (token.type) {
      case "space": case "def": return [];
      case "heading": return [{ kind: "heading", raw, inside: inside(token.tokens) }];
      case "paragraph": return [{ kind: "paragraph", raw, inside: inside(token.tokens) }];
      case "code": return [{ kind: "code", raw, text: token.text }];
      case "blockquote": return [{ kind: "quote", raw, inside: this.blocks(token.tokens, depth + 1) }];
      case "list": return [{ kind: "list", raw, start: typeof token.start === "number" ? token.start : null, items: token.items.map((item) => this.blocks(item.tokens, depth + 1)) }];
      case "table": return [{ kind: "table", raw, head: token.header.map((cell) => inside(cell.tokens)), rows: token.rows.map((row) => row.map((cell) => inside(cell.tokens))) }];
      case "hr": return [{ kind: "rule", raw }];
      default: return [{ kind: "paragraph", raw, inside: inside("tokens" in token && token.tokens !== undefined ? token.tokens : [token]) }];
    }
  }

  #line(tokens: readonly Token[], depth: number): Inline[] {
    const line: Inline[] = [];
    for (const piece of tokens.flatMap((token) => this.#piece(token, depth))) {
      const last = line.at(-1);
      // Thousands of loose pieces of text take the browser much longer than one.
      if (last?.kind === "text" && piece.kind === "text") line[line.length - 1] = { kind: "text", text: last.text + piece.text };
      else line.push(piece);
    }
    return line;
  }

  #piece(token: Token, depth: number): Inline[] {
    if (!isMarked(token)) {
      const tex = texOf(token);
      return [this.#canDraw(tex) ? { kind: "formula", tex, isDisplayed: "isDisplayed" in token && token["isDisplayed"] === true } : { kind: "text", text: token.raw }];
    }
    if (depth > DEEPEST) return [{ kind: "text", text: token.raw }];
    switch (token.type) {
      case "strong": return [{ kind: "strong", inside: this.#line(token.tokens, depth + 1) }];
      case "em": return [{ kind: "emphasis", inside: this.#line(token.tokens, depth + 1) }];
      case "codespan": return [{ kind: "code", text: token.text }];
      case "br": return [{ kind: "break" }];
      // In physics it is more often "approximately" than something crossed out.
      case "del": {
        const sign = { kind: "text", text: /^~+/.exec(token.raw)?.[0] ?? "" } as const;
        return [sign, ...this.#line(token.tokens, depth + 1), sign];
      }
      // Where it leads is said, and nothing opens it.
      case "link": return token.text === token.href || `mailto:${token.text}` === token.href ? [{ kind: "text", text: token.text }] : [...this.#line(token.tokens, depth + 1), { kind: "text", text: ` (${token.href})` }];
      case "image": return [{ kind: "text", text: `${token.text} (${token.href})` }];
      case "text": case "escape": return [{ kind: "text", text: token.text }];
      default: return [{ kind: "text", text: token.raw }];
    }
  }
}

/** From how long something after a sign that opens a formula is not one. */
const LONGEST = { inline: 200, displayed: 2000 } as const;

/** What can be shown of a text that is still arriving: all but a formula at its end that is not whole. */
export function arrived(text: string): string {
  for (let at = text.indexOf("$"); at !== -1; at = text.indexOf("$", at)) {
    const isDisplayed = text.startsWith("$$", at);
    const sign = isDisplayed ? "$$" : "$";
    const [close, blank] = [text.indexOf(sign, at + sign.length), isDisplayed ? -1 : text.indexOf("\n\n", at)];
    const isOpen = close === -1 && blank === -1;
    if (isOpen && text.length - at < (isDisplayed ? LONGEST.displayed : LONGEST.inline)) return text.slice(0, at);
    at = close === -1 || (blank !== -1 && blank < close) ? at + sign.length : close + sign.length;
  }
  return text;
}
