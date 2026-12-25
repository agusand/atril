/** What the person writes to the tutor. The passage is what they copied from a book, which the tutor cannot see. */
export interface Draft { text: string; passage: string }

export const emptyDraft: Draft = { text: "", passage: "" };

/** It goes with the question and is kept with it, so it also tells them apart when they are read again. */
const COPIED = "Copié esto del libro:";

/** The question as it is sent. What is asked goes first: the list of conversations shows how each one begins. */
export function composed({ text, passage }: Draft): string {
  const [asked, copied] = [text.trim(), passage.trim()];
  if (copied === "") return asked;
  const quoted = `${COPIED}\n${copied.split("\n").map((line) => `> ${line}`).join("\n")}`;
  return asked === "" ? quoted : `${asked}\n\n${quoted}`;
}

export function partsOf(question: string): Draft {
  const [, text = "", quoted] = new RegExp(`^(?:([^]*?)\\n\\n)?${COPIED}((?:\\n> .*)+)$`).exec(question) ?? [];
  return quoted === undefined ? { text: question, passage: "" } : { text, passage: quoted.slice(1).split("\n").map((line) => line.slice(2)).join("\n") };
}

/** What a question asks, from its beginning in one line: without the passage, unless there is nothing else. */
export function beginningOf(line: string): string {
  const [asked = "", copied] = line.split(COPIED);
  return asked.trim() !== "" || copied === undefined ? asked.trim() : `«${copied.replaceAll(/(?:^| )> /g, " ").trim()}»`;
}

/** Two drafts in one, when what was asked comes back to a field that has something else. */
export function joined(first: Draft, second: Draft): Draft {
  const join = (one: string, other: string): string => [one, other].filter((text) => text.trim() !== "").join("\n\n");
  return { text: join(first.text, second.text), passage: join(first.passage, second.passage) };
}
