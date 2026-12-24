import { DatabaseSync, type SQLOutputValue, type StatementSync } from "node:sqlite";

// The only module that uses `node:sqlite`, which is still a release candidate.

export type StorageErrorCode =
  | "cannot-open"
  | "read-only"
  | "locked"
  | "disk-full"
  | "damaged"
  | "missing-database"
  | "lost-database"
  | "already-exists"
  | "wrong-database"
  | "newer-database"
  | "migration-failed"
  | "failed";

/** The database could not do what was asked. Nothing of the operation was stored. */
export class StorageError extends Error {
  override readonly name = "StorageError";
  readonly code: StorageErrorCode;

  constructor(code: StorageErrorCode, message: string, options?: ErrorOptions) {
    super(message, options);
    this.code = code;
  }
}

export type Row = Record<string, SQLOutputValue>;
/** Turns a row into a declared type, or throws. */
export type Decode<T> = (row: Row) => T;
type Value = string | number | null;

/** How long an operation waits for another process to finish writing. Writes take milliseconds. */
const LOCK_TIMEOUT_MS = 2000;

/** Primary result codes of SQLite: https://sqlite.org/rescode.html */
const FAILURES: Readonly<Record<number, { code: StorageErrorCode; says: string }>> = {
  5: { code: "locked", says: "is in use by another process. Try again, and close the other program if it goes on" },
  6: { code: "locked", says: "is in use by another operation. Try again" },
  8: { code: "read-only", says: "cannot be written. Check the permissions of the file and of its folder" },
  11: { code: "damaged", says: "is damaged" },
  13: { code: "disk-full", says: "could not grow because the disk is full. Free some space and try again" },
  14: { code: "cannot-open", says: "could not be opened. Check that its folder exists and that it can be written" },
  26: { code: "damaged", says: "is damaged or is not a database" },
};

export class Database {
  readonly file: string;
  readonly #ifDamaged: string;
  readonly #database: DatabaseSync;
  /** One for each text of SQL in the code, so that it is prepared only once. */
  readonly #statements = new Map<string, StatementSync>();

  private constructor(file: string, ifDamaged: string) {
    this.file = file;
    this.#ifDamaged = ifDamaged;
    this.#database = this.#attempt(() => new DatabaseSync(file, { timeout: LOCK_TIMEOUT_MS }));
  }

  /** Creates the file if it does not exist, but not its folder. */
  static open(file: string, ifDamaged = "Keep a copy of it and restore a backup."): Database {
    return new Database(file, ifDamaged);
  }

  all<T>(decode: Decode<T>, sql: string, ...values: readonly Value[]): T[] {
    const rows = this.#attempt(() => this.#prepare(sql).all(...values));
    try {
      return rows.map(decode);
    } catch (cause) {
      const detail = cause instanceof Error ? cause.message : String(cause);
      throw new StorageError("damaged", `${this.file} has data that this version cannot read. ${this.#ifDamaged} ${detail}`, { cause });
    }
  }

  first<T>(decode: Decode<T>, sql: string, ...values: readonly Value[]): T | undefined {
    return this.all(decode, sql, ...values)[0];
  }

  run(sql: string, ...values: readonly Value[]): void {
    this.#attempt(() => this.#prepare(sql).run(...values));
  }

  /** Runs `work` as one unit: if it throws, or the result cannot be stored, everything is as it was. */
  transaction<T>(work: () => T): T {
    // Taking the write lock at the start makes everything read inside stay true until the end.
    return this.#unit("BEGIN IMMEDIATE", work);
  }

  /** Runs `work`, which only reads, over data that no other process can change meanwhile. It is also faster than separate reads. */
  snapshot<T>(work: () => T): T {
    return this.#unit("BEGIN", work);
  }

  #unit<T>(begin: "BEGIN" | "BEGIN IMMEDIATE", work: () => T): T {
    this.#attempt(() => this.#database.exec(begin));
    try {
      const result = work();
      this.#attempt(() => this.#database.exec("COMMIT"));
      return result;
    } catch (error) {
      // SQLite may have already undone it by itself, for example when the disk is full.
      if (this.#database.isTransaction) this.#attempt(() => this.#database.exec("ROLLBACK"));
      throw error;
    }
  }

  version(): number {
    return this.first((row) => Number(row["user_version"]), "PRAGMA user_version") ?? 0;
  }

  /** What kind of database it is. SQLite keeps this number in the file for that purpose. 0 when nobody set it. */
  applicationId(): number {
    return this.first((row) => Number(row["application_id"]), "PRAGMA application_id") ?? 0;
  }

  /** Whether nothing was ever stored in it. */
  isEmpty(): boolean {
    return this.version() === 0 && this.applicationId() === 0 && this.first(() => true, "SELECT 1 FROM sqlite_master") === undefined;
  }

  /** Refuses a database that something else wrote. An empty one is accepted. */
  checkApplication(applicationId: number): void {
    if (this.isEmpty() || this.applicationId() === applicationId) return;
    throw new StorageError(
      "wrong-database", `${this.file} is another database, not the one that belongs there. Put the right file in its place. It was not changed.`,
    );
  }

  /** Refuses to go on when a newer version of the application changed the tables. */
  checkVersion(newestKnown: number): void {
    const found = this.version();
    if (found <= newestKnown) return;
    throw new StorageError(
      "newer-database",
      `${this.file} was written by a newer version of the application: it is at version ${found} and this one knows up to ` +
        `${newestKnown}. Update the application. The file was not changed.`,
    );
  }

  /** Runs a transaction in which tables that others refer to can be replaced. It fails if a reference is broken at the end. */
  rebuild(work: () => void): void {
    // SQLite ignores this setting inside a transaction.
    this.#attempt(() => this.#database.exec("PRAGMA foreign_keys = OFF"));
    try {
      this.transaction(() => {
        work();
        const [broken] = this.all((row) => `${row["table"]} refers to a missing row of ${row["parent"]}`, "PRAGMA foreign_key_check");
        if (broken !== undefined) throw new StorageError("failed", `${this.file} failed: ${broken}.`);
      });
    } finally {
      this.#attempt(() => this.#database.exec("PRAGMA foreign_keys = ON"));
    }
  }

  /** Runs a script that changes the tables and leaves the database at that version. Call it in a transaction. */
  changeTables(script: string, version: number, applicationId: number): void {
    this.#attempt(() => this.#database.exec(script));
    this.#attempt(() => this.#database.exec(`PRAGMA user_version = ${version}; PRAGMA application_id = ${applicationId}`));
  }

  close(): void {
    if (this.#database.isOpen) this.#database.close();
  }

  #prepare(sql: string): StatementSync {
    const known = this.#statements.get(sql);
    if (known !== undefined) return known;
    const statement = this.#database.prepare(sql);
    this.#statements.set(sql, statement);
    return statement;
  }

  #attempt<T>(operation: () => T): T {
    try {
      return operation();
    } catch (cause) {
      if (!(cause instanceof Error && "errcode" in cause && typeof cause.errcode === "number")) throw cause;
      // The low byte is the primary code; the rest gives detail.
      const failure = FAILURES[cause.errcode & 0xff];
      if (failure === undefined) throw new StorageError("failed", `${this.file} failed: ${cause.message}.`, { cause });
      const advice = failure.code === "damaged" ? ` ${this.#ifDamaged}` : "";
      throw new StorageError(failure.code, `${this.file} ${failure.says}.${advice}`, { cause });
    }
  }
}

/** Brings a database up to date. Migration number n takes it from version n - 1 to n, in a transaction of its own. */
export function migrate(database: Database, migrations: readonly string[], applicationId: number): void {
  database.checkVersion(migrations.length);
  const found = database.version();
  for (const [index, script] of migrations.entries()) {
    const version = index + 1;
    if (version > found) applyMigration(database, script, version, applicationId);
  }
}

function applyMigration(database: Database, script: string, version: number, applicationId: number): void {
  try {
    database.rebuild(() => {
      // Another process may have applied it while this one waited.
      if (database.version() < version) database.changeTables(script, version, applicationId);
    });
  } catch (cause) {
    if (!(cause instanceof StorageError && cause.code === "failed")) throw cause;
    throw new StorageError(
      "migration-failed", `Migration ${version} of ${database.file} failed, and the data is as it was before it. ${cause.message}`, { cause },
    );
  }
}
