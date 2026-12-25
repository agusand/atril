import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import type { TestContext } from "node:test";
import { stringify } from "yaml";
import { createStudy, openStudy, type JournalEntry, type RecordResult, type Study } from "../src/index.ts";

type Fields = Record<string, unknown>;
export type Files = Record<string, Fields | string | undefined>;

export const DEVICE = "00000000-0000-4000-8000-00000000000a";
/** What the clock of the service says in the tests, unless they change it. */
export const RECEIVED = 1_800_000_100_000;

const activity = (id: string, rest: Fields = {}): Fields => ({
  format: 1, kind: "activity", id, type: "reading", title: id, resources: [{ edition: "book/first", parts: ["ch1"] }],
  concepts: [{ concept: "force" }], ...rest,
});

const program = (id: string, activities: readonly string[], rest: Fields = {}): Fields => ({
  format: 1, kind: "program", id, version: "0.1.0", title: id,
  route: { stages: [{ id: "start", title: "Start", steps: activities.map((step) => ({ activity: step })) }] }, ...rest,
});

/** A book and a concept, used by a physics program. */
export const base: Files = {
  "catalogue/book.yaml": {
    format: 1, kind: "work", id: "book", type: "book", title: "Book",
    editions: [{ id: "first", contents: [
      { id: "ch1", type: "chapter", title: "One", parts: [{ id: "ch1-s1", type: "section" }] }, { id: "ch2", type: "chapter" },
    ] }],
  },
  "catalogue/concepts.yaml": {
    format: 1, kind: "concepts", concepts: [{ id: "force", name: "Force" }, { id: "field", name: "Field" }],
  },
  "programs/physics/program.yaml": program("physics", ["physics.read"], { pedagogy: { modality: "One book at a time." } }),
  "programs/physics/read.yaml": activity("physics.read"),
};

/** Another program, with another pedagogy, that uses the same book and concept. */
export const secondProgram: Files = {
  "programs/software/program.yaml": program("software", ["software.build"], { pedagogy: { modality: "Projects first." } }),
  "programs/software/build.yaml": activity("software.build", { type: "project" }),
};

export const contentOf = { activity, program };

/** What became of an identifier: each successor with its equivalence. */
export interface Outcome {
  from: string;
  to: readonly (readonly [successor: string, equivalence: string])[];
}

export function changes(...entries: readonly Outcome[]): Fields {
  return {
    format: 1, kind: "changes",
    changes: entries.map(({ from, to }) => ({
      from, to: to.map(([target, equivalence]) => ({ target, equivalence })), date: "2026-01-31", reason: "Test.",
    })),
  };
}

export interface Workspace {
  dataDirectory: string;
  contentDirectory: string;
  /** Writes content files. One that is undefined is deleted. */
  write(files: Files): void;
  clock: { now: number };
  /** What to do before the folders are deleted. The last one goes first. */
  beforeDeleting(close: () => unknown): void;
  /** The first run. */
  create(more?: { startOver: boolean }): Study;
  open(): Study;
}

/** Folders of its own in the temporary directory. Databases are closed and folders deleted when the test ends. */
export function workspace(t: TestContext, files: Files = base): Workspace {
  const root = mkdtempSync(join(tmpdir(), "study-server-"));
  const closing: (() => unknown)[] = [];
  t.after(async () => {
    for (const close of closing.reverse()) await close();
    // Windows lets go of the folder of a process a moment after it ended.
    rmSync(root, { recursive: true, maxRetries: 10, retryDelay: 100 });
  });
  const dataDirectory = join(root, "data");
  const contentDirectory = join(root, "content");
  mkdirSync(dataDirectory);
  mkdirSync(contentDirectory);
  const write = (changed: Files) => {
    for (const [name, document] of Object.entries(changed)) {
      const path = join(contentDirectory, name);
      if (document === undefined) {
        rmSync(path);
        continue;
      }
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, typeof document === "string" ? document : stringify(document));
    }
  };
  write(files);
  const clock = { now: RECEIVED };
  const options = { dataDirectory, contentDirectory, now: () => clock.now };
  const track = (study: Study) => {
    closing.push(() => study.close());
    return study;
  };
  return {
    dataDirectory, contentDirectory, write, clock, beforeDeleting: (close) => { closing.push(close); },
    create: (more = { startOver: false }) => track(createStudy({ ...options, ...more })), open: () => track(openStudy(options)),
  };
}

export async function ready(t: TestContext, files: Files = base): Promise<Workspace & { study: Study }> {
  const place = workspace(t, files);
  const study = place.create();
  assert.deepEqual(await study.content.refresh(), { status: "rebuilt" });
  return { ...place, study };
}

/** Identifiers that are easy to recognise: change 7 is `00000000-0000-4000-8000-000000000007`. */
export const changeId = (number: number) => `00000000-0000-4000-8000-${String(number).padStart(12, "0")}`;

export const stamp = (number: number) => ({ changeId: changeId(number), deviceId: DEVICE, occurredAt: 1_800_000_000_000 + number });

export function accepted(result: RecordResult): JournalEntry {
  assert.ok(result.ok, result.ok ? "" : JSON.stringify(result.refusal));
  return result.change;
}

export function refused(result: RecordResult, code: string, says: RegExp): void {
  assert.ok(!result.ok, "expected the change to be refused");
  assert.equal(result.refusal.code, code);
  assert.match(result.refusal.message, says);
}

/** The version of a text that a client has in view when it knows everything. */
export const inView = (study: Study, { field, reference, writing }: Fields): Fields => (field !== "writing" ? {} : {
  basedOn: study.history({ limit: 10_000, reference: String(reference) }).find((entry) => entry.field === "writing" && entry.writing === writing)?.changeId ?? null,
});

/** Records statements in order, numbered from `first`, as a client that shows the content in use. */
export function record(study: Study, first: number, ...statements: readonly Fields[]): void {
  const contentFingerprint = study.content.fingerprint();
  for (const [index, statement] of statements.entries()) {
    accepted(study.record({ ...stamp(first + index), contentFingerprint, ...inView(study, statement), ...statement }));
  }
}

export const part = (id: string, value: Fields): Fields => ({ field: "reading", reference: `part:${id}`, value });
export const concept = (id: string, status: string): Fields => ({ field: "understanding", reference: `concept:${id}`, value: { status } });
export const task = (id: string, status: string): Fields => ({ field: "activity", reference: `activity:${id}`, value: { status } });

/** What a program shows of one thing: its value and the old identifiers it was carried over from. */
export function shown(study: Study, program: string, reference: string): { value: unknown; carriedFrom: readonly string[] } {
  const progress = study.progressOf(program);
  assert.ok(progress);
  const item = [...progress.activities, ...progress.parts, ...progress.concepts].find((candidate) => candidate.reference === reference);
  assert.ok(item, `${program} does not show ${reference}`);
  return { value: item.value, carriedFrom: item.carriedFrom };
}

/** What became of an activity. */
export const became = (from: string, ...to: [string, string][]): Outcome =>
  ({ from: `activity:${from}`, to: to.map(([id, equivalence]) => [`activity:${id}`, equivalence] as const) });

/** A decision about an activity and one of its successors, or about one that was retired. */
export const decide = (from: string, to: string | null, decision: string): Fields =>
  ({ field: "succession", reference: `activity:${from}`, successor: to === null ? null : `activity:${to}`, value: { decision } });

/** A physics program with these activities, that can change them. */
export async function start(t: TestContext, ...ids: string[]) {
  const version = (now: readonly string[], ledger: readonly Outcome[]): Files => ({
    "programs/physics/program.yaml": contentOf.program("physics", now),
    ...Object.fromEntries(now.map((id) => [`${id}.yaml`, contentOf.activity(id)])),
    ...(ledger.length === 0 ? {} : { "changes.yaml": changes(...ledger) }),
  });
  const place = await ready(t, { ...base, ...version(ids, []) });
  let current = ids;
  return { ...place, async evolve(next: string[], ...ledger: Outcome[]) {
    const gone = current.filter((id) => !next.includes(id)).map((id) => [`${id}.yaml`, undefined]);
    place.write({ ...Object.fromEntries(gone), ...version(next, ledger) });
    current = next;
    assert.deepEqual(await place.study.content.refresh(), { status: "rebuilt" });
  } };
}
