import {
  definitionsOf, documentSchemas, loadContentDirectory,
  type Activity, type Concept, type Content, type ContentDocument, type Dimension, type Evaluation, type Exercise, type Problem,
  type Program, type Work,
} from "academic-content";
import { z } from "zod";
import { fingerprintOf } from "./content-fingerprint.ts";
import { Lineage } from "./lineage.ts";
import { scopeOf } from "./program-scope.ts";
import { Database, StorageError, type Decode } from "./storage.ts";
import { titlesOf } from "./titles.ts";

/** Marks the file as this kind of database. It is "SCON" in ASCII. */
const APPLICATION_ID = 0x53434f4e;

/** Raise it when this code can no longer read tables written before. Content stored before is then not served. */
const TABLES_VERSION = 4;

const HOW_TO_REPLACE = "It only holds a copy of the content files: close the application and delete it.";

const TABLES = `
  DROP TABLE IF EXISTS entity;
  DROP TABLE IF EXISTS definition;
  DROP TABLE IF EXISTS program_scope;
  DROP TABLE IF EXISTS ledger;
  -- The files that each build came from. The rest comes from those of the last one.
  CREATE TABLE IF NOT EXISTS build (number INTEGER PRIMARY KEY, fingerprint TEXT NOT NULL) STRICT;
  -- What something was called until a build, if it was called something else in the next one. A client can still show it.
  CREATE TABLE IF NOT EXISTS past_title (
    reference TEXT, until INTEGER,
    title TEXT, -- NULL when it was not there
    PRIMARY KEY (reference, until)
  ) STRICT, WITHOUT ROWID;
  -- Everything with a body of its own, as JSON.
  CREATE TABLE entity (reference TEXT PRIMARY KEY, body TEXT NOT NULL) STRICT, WITHOUT ROWID;
  -- Every identifier in use, nested ones included, with what it is called if something can be recorded about it.
  CREATE TABLE definition (reference TEXT PRIMARY KEY, title TEXT) STRICT, WITHOUT ROWID;
  CREATE TABLE program_scope (
    program TEXT NOT NULL, position INTEGER NOT NULL, reference TEXT NOT NULL, PRIMARY KEY (program, position)
  ) STRICT, WITHOUT ROWID;
  -- What became of old identifiers, as JSON.
  CREATE TABLE ledger (position INTEGER PRIMARY KEY, body TEXT NOT NULL) STRICT;
`;

/** The tables that each build adds to, when they are of another version. */
const START_OVER = "DROP TABLE IF EXISTS build; DROP TABLE IF EXISTS past_title;";

export type RefreshResult =
  | { status: "unchanged" }
  | { status: "rebuilt" }
  /** The files are not valid. `serving` says whether there is content from before to go on with. */
  | { status: "rejected"; problems: readonly Problem[]; serving: "last-valid" | "nothing" };

const conceptSchema = documentSchemas.concepts.shape.concepts.element;
const dimensionSchema = documentSchemas.dimensions.shape.dimensions.element;
const changeSchema = documentSchemas.changes.shape.changes.element;
const referenceRow = z.object({ reference: z.string() });
const titleRow = z.object({ reference: z.string(), title: z.string() });
const pastTitleRow = z.object({ reference: z.string(), title: z.string().nullable() });
const bodyRow = z.object({ body: z.string() });
const buildRow = z.object({ number: z.int() });
const fingerprintRow = z.object({ fingerprint: z.string() });

/** The last valid content, in a database that can be deleted at any time because it comes from the files. */
export class ContentStore {
  readonly #database: Database;
  readonly #directory: string;

  private constructor(database: Database, directory: string) {
    this.#database = database;
    this.#directory = directory;
  }

  /** Uses the content already stored. It does not look at the files: see `refresh`. */
  static open(file: string, directory: string): ContentStore {
    const database = Database.open(file, HOW_TO_REPLACE);
    try {
      // Before they had a mark, only these databases had this table.
      if (database.applicationId() === 0 && database.first(() => true, "SELECT 1 FROM sqlite_master WHERE name = 'program_scope'")) {
        throw new StorageError("wrong-database", `${file} was made by an earlier version of the application. ${HOW_TO_REPLACE}`);
      }
      database.checkApplication(APPLICATION_ID);
      return new ContentStore(database, directory);
    } catch (error) {
      database.close();
      throw error;
    }
  }

  /** Validates and stores the content again if any file changed. */
  async refresh(): Promise<RefreshResult> {
    try {
      // Taken before the files are read: if one changes in between, the next refresh sees a different fingerprint.
      const fingerprint = await fingerprintOf(this.#directory);
      if (this.fingerprint() === fingerprint) return { status: "unchanged" };
      const loaded = await loadContentDirectory(this.#directory);
      if (!loaded.ok) return this.#rejected(loaded.problems);
      this.#store(loaded.content, fingerprint);
      return { status: "rebuilt" };
    } catch (error) {
      if (!(error instanceof Error && "syscall" in error)) throw error;
      return this.#rejected([{
        code: "unreadable-file", file: "", path: "", message: `The content directory could not be read: ${error.message}`,
        remedy: "Check that it exists and that it can be opened.",
      }]);
    }
  }

  /** Whether there is valid content that this version of the code can read. */
  isAvailable(): boolean {
    return this.fingerprint() !== undefined;
  }

  /**
   * Identifies the content in use, or undefined when there is none. A client takes it together with what it shows, and sends it
   * with each change.
   */
  fingerprint(): string | undefined {
    return this.#first((row) => fingerprintRow.parse(row).fingerprint, "SELECT fingerprint FROM build ORDER BY number DESC LIMIT 1");
  }

  programs(): Program[] {
    // Every reference to a program, since ";" is the character that follows ":".
    return this.#all(
      (row) => documentSchemas.program.parse(bodyOf(row)),
      "SELECT body FROM entity WHERE reference > 'program:' AND reference < 'program;' ORDER BY reference",
    );
  }

  program(id: string): Program | undefined { return this.#entity(documentSchemas.program, `program:${id}`); }
  work(id: string): Work | undefined { return this.#entity(documentSchemas.work, `work:${id}`); }
  concept(id: string): Concept | undefined { return this.#entity(conceptSchema, `concept:${id}`); }
  dimension(id: string): Dimension | undefined { return this.#entity(dimensionSchema, `dimension:${id}`); }
  activity(id: string): Activity | undefined { return this.#entity(documentSchemas.activity, `activity:${id}`); }
  exercise(id: string): Exercise | undefined { return this.#entity(documentSchemas.exercise, `exercise:${id}`); }
  evaluation(id: string): Evaluation | undefined { return this.#entity(documentSchemas.evaluation, `evaluation:${id}`); }

  /** Whether a typed reference names something in the content. */
  isDefined(reference: string): boolean {
    return this.#first(() => true, "SELECT 1 FROM definition WHERE reference = ?", reference) ?? false;
  }

  /** What an activity asks, or the questions of an evaluation, as typed references. Nothing else has anything inside that is asked. */
  askedIn(owner: string): string[] {
    const [kind, id] = owner.split(":");
    if (kind !== "activity" && kind !== "evaluation") return [];
    const nested = kind === "activity" ? `prompt:${id}/` : `question:${id}/`;
    // Every reference that starts like that, since "0" is the character that follows "/".
    return this.#all(
      (row) => referenceRow.parse(row).reference, "SELECT reference FROM definition WHERE reference > ? AND reference < ?", nested, nested.replace(/\/$/, "0"),
    );
  }

  /** What these typed references are called, if the content has them. */
  titlesOf(references: readonly string[]): Map<string, string> {
    return new Map(this.#all(
      (row) => titleRow.parse(row), "SELECT reference, title FROM definition WHERE title IS NOT NULL AND reference IN (SELECT value FROM json_each(?))",
      JSON.stringify(references),
    ).map(({ reference, title }) => [reference, title]));
  }

  /** What they were called in the content with that fingerprint, or undefined when it was never here. Deleting this database forgets it. */
  titlesAt(fingerprint: string, references: readonly string[]): Map<string, string> | undefined {
    const [build] = this.#all((row) => buildRow.parse(row), "SELECT number FROM build WHERE fingerprint = ? ORDER BY number DESC LIMIT 1", fingerprint);
    if (build === undefined) return undefined;
    const past = this.#all(
      (row) => pastTitleRow.parse(row),
      // SQLite gives the title of the row with the least `until`.
      `SELECT reference, title, min(until) FROM past_title
       WHERE until >= CAST(? AS INTEGER) AND reference IN (SELECT value FROM json_each(?)) GROUP BY reference`,
      String(build.number), JSON.stringify(references),
    );
    const titles = this.titlesOf(references);
    for (const { reference, title } of past) {
      if (title === null) titles.delete(reference);
      else titles.set(reference, title);
    }
    return titles;
  }

  /** The typed references of this list that name nothing in the content. None when there is no content to compare with. */
  undefinedAmong(references: readonly string[]): string[] {
    return this.#all(
      (row) => referenceRow.parse(row).reference,
      "SELECT value AS reference FROM json_each(?) WHERE value NOT IN (SELECT reference FROM definition)", JSON.stringify(references),
    );
  }

  /** The typed references that a program covers, in order of study. */
  scopeOf(program: string): string[] {
    return this.#all(
      (row) => referenceRow.parse(row).reference, "SELECT reference FROM program_scope WHERE program = ? ORDER BY position", program,
    );
  }

  /** What a program covers that can have texts: its activities, evaluations, problems and phases, and itself. */
  ownersIn(program: string): string[] {
    return this.scopeOf(program).filter((reference) => /^(?:activity|evaluation|exercise|phase|program):/.test(reference));
  }

  /** What the content has to read, to answer or to solve, and no program covers: it left all of them. */
  outsidePrograms(): string[] {
    return this.#all(
      (row) => referenceRow.parse(row).reference,
      `SELECT reference FROM definition
       WHERE (reference LIKE 'activity:%' OR reference LIKE 'evaluation:%' OR reference LIKE 'exercise:%' OR reference LIKE 'edition:%' OR reference LIKE 'part:%')
         AND reference NOT IN (SELECT reference FROM program_scope)
       ORDER BY reference`,
    );
  }

  /** What became of old identifiers. It is read each time because another process may have stored newer content. */
  lineage(): Lineage {
    const changes = this.#all((row) => changeSchema.parse(bodyOf(row)), "SELECT body FROM ledger ORDER BY position");
    return new Lineage(changes, (reference) => this.isDefined(reference));
  }

  /** Runs `work`, which only reads, as if nothing changed in the meantime. */
  snapshot<T>(work: () => T): T {
    return this.#database.snapshot(work);
  }

  close(): void {
    this.#database.close();
  }

  #rejected(problems: readonly Problem[]): RefreshResult {
    return { status: "rejected", problems, serving: this.isAvailable() ? "last-valid" : "nothing" };
  }

  /** Finds nothing in tables written for another version of the code, or before the first build. */
  #all<T>(decode: Decode<T>, sql: string, ...values: readonly string[]): T[] {
    return this.#database.version() === TABLES_VERSION ? this.#database.all(decode, sql, ...values) : [];
  }

  #first<T>(decode: Decode<T>, sql: string, ...values: readonly string[]): T | undefined {
    return this.#all(decode, sql, ...values)[0];
  }

  #entity<Schema extends z.ZodType>(schema: Schema, reference: string): z.output<Schema> | undefined {
    return this.#first((row) => schema.parse(bodyOf(row)), "SELECT body FROM entity WHERE reference = ?", reference);
  }

  /** In one transaction, so that a failure or a crash leaves the previous content in place. */
  #store(content: Content, fingerprint: string): void {
    const database = this.#database;
    database.transaction(() => {
      const before = this.#all((row) => titleRow.parse(row), "SELECT reference, title FROM definition WHERE title IS NOT NULL");
      const last = this.#first((row) => buildRow.parse(row).number, "SELECT number FROM build ORDER BY number DESC LIMIT 1") ?? 0;
      database.changeTables(database.version() === TABLES_VERSION ? TABLES : START_OVER + TABLES, TABLES_VERSION, APPLICATION_ID);
      for (const [reference, body] of entitiesOf(content)) {
        database.run("INSERT INTO entity (reference, body) VALUES (?, ?)", reference, JSON.stringify(body));
      }
      const titles = titlesOf(content);
      for (const { reference, title } of before) {
        if (titles.get(reference) !== title) database.run("INSERT INTO past_title (reference, until, title) VALUES (?, ?, ?)", reference, last, title);
      }
      const known = new Set(before.map(({ reference }) => reference));
      if (last > 0) for (const reference of titles.keys()) {
        if (!known.has(reference)) database.run("INSERT INTO past_title (reference, until, title) VALUES (?, ?, NULL)", reference, last);
      }
      for (const { kind, id } of documentsOf(content).flatMap(definitionsOf)) {
        const reference = `${kind}:${id}`;
        database.run("INSERT INTO definition (reference, title) VALUES (?, ?)", reference, titles.get(reference) ?? null);
      }
      for (const program of content.programs.values()) {
        for (const [position, reference] of scopeOf(program, content).entries()) {
          database.run("INSERT INTO program_scope (program, position, reference) VALUES (?, ?, ?)", program.id, position, reference);
        }
      }
      for (const [position, change] of content.changes.entries()) {
        database.run("INSERT INTO ledger (position, body) VALUES (?, ?)", position, JSON.stringify(change));
      }
      database.run("INSERT INTO build (number, fingerprint) VALUES (?, ?)", last + 1, fingerprint);
    });
  }
}

function bodyOf(row: unknown): unknown {
  return JSON.parse(bodyRow.parse(row).body);
}

function* entitiesOf(content: Content): Generator<[reference: string, body: object]> {
  const { works, concepts, dimensions, programs, activities, exercises, evaluations } = content;
  const kinds = {
    work: works, concept: concepts, dimension: dimensions, program: programs, activity: activities, exercise: exercises, evaluation: evaluations,
  };
  for (const [kind, entities] of Object.entries(kinds)) {
    for (const [id, body] of entities) yield [`${kind}:${id}`, body];
  }
}

function documentsOf(content: Content): ContentDocument[] {
  return [
    ...content.works.values(), ...content.programs.values(), ...content.activities.values(), ...content.exercises.values(),
    ...content.evaluations.values(),
    { format: 1, kind: "concepts", concepts: [...content.concepts.values()] },
    { format: 1, kind: "dimensions", dimensions: [...content.dimensions.values()] },
  ];
}
