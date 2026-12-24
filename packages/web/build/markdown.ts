import katex from "katex";
import { Marked, type TokenizerAndRendererExtension, type Tokens } from "marked";
import type { Html } from "../src/study/study-session.ts";

/** Inline formula with the punctuation that touches it, so that a line never breaks between them. */
const inlineFormula: TokenizerAndRendererExtension = {
  name: "inlineFormula",
  level: "inline",
  start: (source) => /[([«“¿]?\$/.exec(source)?.index,
  tokenizer(source) {
    const match = /^([([«“¿]*)\$([^$]+)\$([)\]»”?.,;:]*)/.exec(source);
    return match === null ? undefined : { type: "inlineFormula", raw: match[0], before: match[1], tex: match[2], after: match[3] };
  },
  renderer: ({ before, tex, after }) =>
    `<span class="formula">${escape(before)}${draw(String(tex), false)}${escape(after)}</span>`,
};

const blockFormula: TokenizerAndRendererExtension = {
  name: "blockFormula",
  level: "block",
  start: (source) => /^\$\$/m.exec(source)?.index,
  tokenizer(source) {
    const match = /^\$\$([\s\S]+?)\$\$[ \t]*(?:\n|$)/.exec(source);
    return match === null ? undefined : { type: "blockFormula", raw: match[0], tex: match[1] };
  },
  // It scrolls by itself when it does not fit, so it takes the focus.
  renderer: ({ tex }) => `<div class="formula-block" tabindex="0" role="group" aria-label="Fórmula">${draw(String(tex), true)}</div>\n`,
};

const marked = new Marked({
  extensions: [blockFormula, inlineFormula],
  renderer: {
    // The content is Markdown. Markup in it is shown, not run.
    html: ({ text }) => escape(text),
    link({ href, tokens }) {
      const text = this.parser.parseInline(tokens);
      return /^https?:\/\//.test(href) ? `<a href="${escape(href)}" rel="noreferrer">${text}</a>` : text;
    },
  },
});

/** Paragraphs, lists and tables. */
export function renderBlock(markdown: string): Html {
  return marked.parse(markdown, { async: false }).trim();
}

/** A single run of text, without a paragraph around it. */
export function renderInline(markdown: string): Html {
  return marked.parseInline(markdown.replace(/\s+/g, " ").trim(), { async: false });
}

/** The source of each item of the first list. */
export function listItems(markdown: string): string[] {
  const list = marked.lexer(markdown).find((token): token is Tokens.List => token.type === "list");
  return list?.items.map(({ text }) => text) ?? [];
}

function draw(tex: string, displayMode: boolean): string {
  return katex.renderToString(tex.trim(), { displayMode, throwOnError: true, strict: "error" });
}

function escape(text: unknown): string {
  return String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}
