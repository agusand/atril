import assert from "node:assert/strict";
import { stringify } from "yaml";
import { loadContent, type Content, type Problem } from "../src/index.ts";
import type { LoadedFile } from "../src/ledger.ts";
import { parseFiles } from "../src/load-content.ts";
import type { Warning } from "../src/warning.ts";
import { warningsOf } from "../src/warnings.ts";

export type Fields = Record<string, unknown>;

/** Minimal valid documents: only the required fields of each kind. */
export const minimal = {
  work: { format: 1, kind: "work", id: "book", type: "book", title: "Book", editions: [{ id: "first" }] },
  concepts: { format: 1, kind: "concepts", concepts: [{ id: "force", name: "Force" }] },
  dimensions: { format: 1, kind: "dimensions", dimensions: [{ id: "reasoning", name: "Reasoning" }] },
  program: { format: 1, kind: "program", id: "program", version: "0.1.0", title: "Program" },
  activity: { format: 1, kind: "activity", id: "task", type: "project", title: "Task" },
  exercise: {
    format: 1, kind: "exercise", id: "derive", title: "Derive", origin: "original", statement: "Derive it.",
  },
  evaluation: {
    format: 1, kind: "evaluation", id: "exam", title: "Exam",
    questions: [{ id: "why", type: "conceptual", prompt: "Why?" }],
  },
  changes: {
    format: 1, kind: "changes",
    changes: [{ from: "activity:old", to: [], date: "2026-01-31", reason: "Redundant." }],
  },
} satisfies Record<string, Fields>;

/** A reading activity whose references resolve against `library`. */
export const reading = {
  format: 1, kind: "activity", id: "read", type: "reading", title: "Read", resources: [{ edition: "book/first" }],
} satisfies Fields;

export const library = {
  ...minimal.work,
  editions: [{
    id: "first",
    contents: [{ id: "ch1", type: "chapter", number: "1", parts: [{ id: "ch1-s1", type: "section" }] }, { id: "ch2", type: "chapter" }],
  }],
} satisfies Fields;

/** Each document as a file named after its position: `0.yaml`, `1.yaml`... */
const asFiles = (documents: readonly Fields[]) => documents.map((document, index) => ({ path: `${index}.yaml`, text: stringify(document) }));

export function load(...documents: readonly Fields[]): ReturnType<typeof loadContent> {
  return loadContent(asFiles(documents));
}

/** The documents, valid each one by itself, for what compares or advises. */
export function loaded(...documents: readonly Fields[]): readonly LoadedFile[] {
  const result = parseFiles({ files: asFiles(documents), unreadable: [] });
  assert.ok(result.ok, result.ok ? "" : JSON.stringify(result.problems, null, 2));
  return result.files;
}

export function warningsAbout(...documents: readonly Fields[]): readonly Warning[] {
  return warningsOf(loaded(...documents));
}

export function accept(...documents: readonly Fields[]): Content {
  const result = load(...documents);
  assert.ok(result.ok, result.ok ? "" : JSON.stringify(result.problems, null, 2));
  return result.content;
}

export function reject(...documents: readonly Fields[]): readonly Problem[] {
  const result = load(...documents);
  assert.ok(!result.ok, "expected the content to be rejected");
  return result.problems;
}

/** Asserts that there is exactly one problem and checks where it is and what it says. */
export function assertProblem(
  problems: readonly Problem[],
  expected: { code: Problem["code"]; file?: string; path: string; says: RegExp; remedy: RegExp },
): void {
  assert.equal(problems.length, 1, JSON.stringify(problems, null, 2));
  const [problem] = problems;
  assert.ok(problem);
  assert.equal(problem.code, expected.code);
  assert.equal(problem.file, expected.file ?? "0.yaml");
  assert.equal(problem.path, expected.path);
  assert.match(problem.message, expected.says);
  assert.match(problem.remedy, expected.remedy);
}
