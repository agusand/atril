import katex from "katex";
import { Marked, type TokenizerAndRendererExtension } from "marked";
import type { Html, Passage } from "../src/study/study-session.ts";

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

/**
 * Cuts a long text where its author named its parts: at the headings or, without them, at the paragraphs that open
 * with a name in bold. What comes before the first name has an empty title.
 */
export function passages(markdown: string): Passage[] {
  const text = markdown.trim();
  if (text === "") return [];
  const headings = [...text.matchAll(/^#{2,4} +(.+?)[ \t]*$/gm)];
  const names = headings.length > 0 ? headings : [...text.matchAll(/(?<=^|\n[ \t]*\n)\*\*([^*\n]+?)\.\*\*[ \t]*/g)];
  const parts = [{ name: "", from: 0, to: names[0]?.index ?? text.length }, ...names.map((match, i) => ({
    name: match[1] ?? "", from: match.index + match[0].length, to: names[i + 1]?.index ?? text.length,
  }))];
  return parts
    .map(({ name, from, to }) => ({ name, title: renderInline(name), html: renderBlock(text.slice(from, to).trim()) }))
    .filter(({ name, html }) => name !== "" || html !== "");
}

function draw(tex: string, displayMode: boolean): string {
  return katex.renderToString(tex.trim(), { displayMode, throwOnError: true, strict: "error" });
}

function escape(text: unknown): string {
  return String(text).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
}
