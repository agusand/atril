import { readdir, readFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { checkClaims } from "./check-claims.ts";
import { checkLinks } from "./check-links.ts";
import { checkOrder } from "./check-order.ts";
import type { LoadedFile } from "./ledger.ts";
import { parseDocument, type ContentFile } from "./parse-document.ts";
import type { Problem } from "./problem.ts";
import type { Activity } from "./schema/activity.ts";
import type { Change } from "./schema/changes.ts";
import type { Evaluation } from "./schema/evaluation.ts";
import type { Exercise } from "./schema/exercise.ts";
import type { Program } from "./schema/program.ts";
import type { Concept, Dimension } from "./schema/vocabularies.ts";
import type { Work } from "./schema/work.ts";

/** Valid content, by identifier. */
export interface Content {
  works: ReadonlyMap<string, Work>;
  concepts: ReadonlyMap<string, Concept>;
  dimensions: ReadonlyMap<string, Dimension>;
  programs: ReadonlyMap<string, Program>;
  activities: ReadonlyMap<string, Activity>;
  exercises: ReadonlyMap<string, Exercise>;
  evaluations: ReadonlyMap<string, Evaluation>;
  changes: readonly Change[];
}

export type LoadResult = { ok: true; content: Content } | { ok: false; problems: readonly Problem[] };

/** Files as they were found: those that could be read, and a problem for each of the others. */
export interface Source {
  files: readonly ContentFile[];
  unreadable: readonly Problem[];
}

export type ParsedFiles = { ok: true; files: readonly LoadedFile[] } | { ok: false; problems: readonly Problem[] };

/** Validates a set of files that refer to each other. Either all of them are valid or no content is returned. */
export function loadContent(files: readonly ContentFile[]): LoadResult {
  return validate({ files, unreadable: [] });
}

/**
 * References are checked only once every file is valid by itself, so that one malformed or unreadable file does
 * not show up as many broken references.
 */
function validate(source: Source): LoadResult {
  const parsed = parseFiles(source);
  if (!parsed.ok) return parsed;
  const problems = checkTogether(parsed.files);
  return problems.length > 0 ? { ok: false, problems } : { ok: true, content: collect(parsed.files) };
}

/** Validates each file by itself. */
export function parseFiles({ files, unreadable }: Source): ParsedFiles {
  if (files.length === 0 && unreadable.length === 0) {
    const message = "There are no .yaml files to load.";
    return { ok: false, problems: [{ code: "no-content", file: "", path: "", message, remedy: "Check the directory." }] };
  }

  const loaded: LoadedFile[] = [];
  const invalid: Problem[] = [...unreadable];
  for (const file of files) {
    const result = parseDocument(file);
    if (result.ok) loaded.push({ file: file.path, document: result.document });
    else for (const problem of result.problems) invalid.push(problem);
  }
  return invalid.length > 0 ? { ok: false, problems: invalid } : { ok: true, files: loaded };
}

/** Checks what files that are valid by themselves say about each other. */
export function checkTogether(files: readonly LoadedFile[]): Problem[] {
  return [...checkLinks(files), ...checkClaims(files), ...checkOrder(files)];
}

/**
 * Loads every `.yaml` and `.yml` file under a directory, whatever the case of the extension. Links are not followed, so nothing outside it is read.
 * Rejects only when the directory itself cannot be listed.
 */
export async function loadContentDirectory(root: string): Promise<LoadResult> {
  return validate(await readDirectory(root));
}

export async function readDirectory(root: string): Promise<Source> {
  const entries = await readdir(root, { recursive: true, withFileTypes: true });
  const paths = entries
    .filter((entry) => entry.isFile() && isContentFile(entry.name))
    .map((entry) => join(entry.parentPath, entry.name))
    .sort();
  const files: ContentFile[] = [];
  const unreadable: Problem[] = [];
  for (const path of paths) {
    const file = relative(root, path).split(sep).join("/");
    try {
      files.push({ path: file, text: decode(await readFile(path)) });
    } catch (error) {
      unreadable.push(unreadableFile(file, error));
    }
  }
  return { files, unreadable };
}

export function isContentFile(name: string): boolean {
  return /\.ya?ml$/i.test(name);
}

export function decode(bytes: Uint8Array): string {
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

export function unreadableFile(file: string, error: unknown): Problem {
  return {
    code: "unreadable-file", file, path: "",
    message: `The file could not be read: ${error instanceof Error ? error.message : String(error)}`,
    remedy: "Check that it can be opened and that it is saved as UTF-8 text.",
  };
}

function collect(files: readonly LoadedFile[]): Content {
  const content = {
    works: new Map<string, Work>(),
    concepts: new Map<string, Concept>(),
    dimensions: new Map<string, Dimension>(),
    programs: new Map<string, Program>(),
    activities: new Map<string, Activity>(),
    exercises: new Map<string, Exercise>(),
    evaluations: new Map<string, Evaluation>(),
    changes: [] as Change[],
  };
  for (const { document } of files) {
    switch (document.kind) {
      case "work": content.works.set(document.id, document); break;
      case "concepts": for (const concept of document.concepts) content.concepts.set(concept.id, concept); break;
      case "dimensions": for (const dimension of document.dimensions) content.dimensions.set(dimension.id, dimension); break;
      case "program": content.programs.set(document.id, document); break;
      case "activity": content.activities.set(document.id, document); break;
      case "exercise": content.exercises.set(document.id, document); break;
      case "evaluation": content.evaluations.set(document.id, document); break;
      case "changes": for (const change of document.changes) content.changes.push(change); break;
    }
  }
  return content;
}
