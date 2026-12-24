import assert from "node:assert/strict";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { TestContext } from "node:test";
import { makeBackups, type Study } from "../src/index.ts";
import { accepted, changeId, concept, part, ready, record, stamp, task, type Workspace } from "./fixtures.ts";

export const day = 24 * 60 * 60 * 1000;
export const chapter = "part:book/first/ch1";
/** The time of `RECEIVED`, as names of files have it. */
export const NOW = "2027-01-15T08-01-40-000Z";
export const text = {
  field: "writing", reference: "activity:physics.read", writing: "00000000-0000-4000-9000-000000000001",
  value: { kind: "doubt", text: "# ¿Por qué?\n\n$x^2$", resolved: false, place: { where: chapter, page: "39" } },
};

export interface Studied extends Workspace {
  study: Study;
  folder: string;
  /** The names of the copies. */
  copies: () => string[];
  /** The newest copy. */
  copy: () => string;
  backUp: (second?: string) => ReturnType<typeof makeBackups>;
}

/** Five changes of every kind, and an undo. */
export async function studied(t: TestContext): Promise<Studied> {
  const place = await ready(t);
  record(place.study, 1, part("book/first/ch1", { status: "in-progress", page: "39" }), task("physics.read", "completed"), concept("force", "understood"), text);
  accepted(place.study.undo({ ...stamp(5), undoes: changeId(3) }));
  const folder = join(place.dataDirectory, "backups");
  const copies = () => readdirSync(folder).filter((name) => name.endsWith(".db")).sort();
  return {
    ...place, folder, copies, copy: () => join(folder, copies().at(-1) ?? ""),
    backUp: (second) => makeBackups({ dataDirectory: place.dataDirectory, ...(second === undefined ? {} : { second }), now: () => place.clock.now }),
  };
}

export const files = (folder: string) => Object.fromEntries(readdirSync(folder).sort().map((name) => [name, readFileSync(join(folder, name), "utf8")]));

/** Changes the letter that follows some text, in a place where SQLite does not notice it. */
export function changeLetter(file: string, after: string): void {
  const bytes = readFileSync(file);
  const at = bytes.lastIndexOf(after) + Buffer.byteLength(after);
  assert.ok(at >= Buffer.byteLength(after), "the text is not there");
  bytes[at] = bytes[at] === 0x7a ? 0x79 : 0x7a;
  writeFileSync(file, bytes);
}

/** Damages pages in the middle, which opening does not notice. */
export function damage(file: string): void {
  const bytes = readFileSync(file);
  bytes.fill(0, 4096 * 2, 4096 * 6);
  writeFileSync(file, bytes);
}

export function pragma(file: string, name: string): unknown {
  const database = new DatabaseSync(file, { readOnly: true });
  try {
    return database.prepare(`PRAGMA ${name}`).get()?.[name];
  } finally {
    database.close();
  }
}
