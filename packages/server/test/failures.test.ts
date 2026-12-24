import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { chmodSync, copyFileSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { DatabaseSync } from "node:sqlite";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { Database, migrate } from "../src/storage.ts";
import { accepted, changeId, concept, part, ready, record, shown, stamp, workspace, type Workspace } from "./fixtures.ts";

const chapter = "part:book/first/ch1";
const reading = part("book/first/ch1", { status: "read" });

function write(place: Workspace, prefix: string, count: number) {
  const script = fileURLToPath(new URL("writer.ts", import.meta.url));
  return spawn(process.execPath, [script, place.dataDirectory, place.contentDirectory, prefix, String(count)], {
    stdio: ["ignore", "pipe", "inherit"],
  });
}

describe("several processes", () => {
  it("write to the same database without losing or repeating anything", async (t) => {
    const place = await ready(t);
    const writers = ["aaaaaaaa", "bbbbbbbb"].map((prefix) => write(place, prefix, 40));
    for (const writer of writers) writer.stdout.resume();
    const codes = await Promise.all(writers.map(async (writer) => (await once(writer, "exit"))[0]));
    assert.deepEqual(codes, [0, 0]);

    const history = place.study.history({ limit: 1000 }).reverse();
    assert.deepEqual(history.map(({ seq }) => seq), Array.from({ length: 80 }, (_, index) => index + 1));
    for (const [index, entry] of history.entries()) assert.deepEqual(entry.oldValue, history[index - 1]?.newValue ?? null);
    assert.deepEqual(shown(place.study, "physics", chapter).value, history.at(-1)?.newValue);
  });

  it("find everything that was confirmed when one was killed while writing", async (t) => {
    const place = await ready(t);
    const writer = write(place, "aaaaaaaa", 1_000_000);
    let confirmed = 0;
    for await (const line of createInterface({ input: writer.stdout })) {
      confirmed = Number(line);
      if (confirmed === 20) writer.kill("SIGKILL");
    }
    const study = place.open();
    const [last] = study.history({ limit: 1 });
    assert.ok(last !== undefined && confirmed >= 20 && last.seq >= confirmed);
    assert.deepEqual(shown(study, "physics", chapter).value, last.newValue);
    record(study, 1, reading);
    assert.equal(study.history({ limit: 1 })[0]?.seq, last.seq + 1);
  });

  it("get a clear error, with nothing stored, when another one keeps the database locked", async (t) => {
    const { study, dataDirectory } = await ready(t);
    const other = new DatabaseSync(join(dataDirectory, "personal.db"));
    try {
      other.exec("BEGIN IMMEDIATE");
      assert.throws(() => study.record({ ...stamp(1), ...reading }), { name: "StorageError", code: "locked", message: /personal\.db/ });
      other.exec("ROLLBACK");
    } finally {
      other.close();
    }
    assert.deepEqual(study.history(), []);
    record(study, 1, reading);
  });
});

describe("a personal database that cannot be written", () => {
  it("can still be read, and a change ends in a clear error", async (t) => {
    const { study, dataDirectory, open } = await ready(t);
    record(study, 1, reading);
    study.close();
    const file = join(dataDirectory, "personal.db");
    chmodSync(file, 0o444);
    try {
      const reopened = open();
      assert.deepEqual(shown(reopened, "physics", chapter).value, { status: "read" });
      assert.throws(() => reopened.record({ ...stamp(2), ...reading }), { name: "StorageError", code: "read-only", message: /personal\.db/ });
      assert.equal(reopened.history().length, 1);
    } finally {
      chmodSync(file, 0o644);
    }
  });
});

describe("versions of the personal database", () => {
  it("refuses one that is newer than the code and does not touch it", async (t) => {
    const { study, dataDirectory, open } = await ready(t);
    record(study, 1, concept("force", "understood"));
    study.close();
    const file = join(dataDirectory, "personal.db");
    const database = new DatabaseSync(file);
    database.exec("PRAGMA user_version = 9999");
    database.close();
    const before = readFileSync(file);
    assert.throws(open, { name: "StorageError", code: "newer-database", message: /newer version.*9999/ });
    assert.deepEqual(readFileSync(file), before);
  });

  it("refuses to write once a newer process has changed it", async (t) => {
    const { study, dataDirectory } = await ready(t);
    record(study, 1, concept("force", "understood"));
    const newer = new DatabaseSync(join(dataDirectory, "personal.db"));
    newer.exec("PRAGMA user_version = 9999");
    const refusal = { name: "StorageError", code: "newer-database", message: /newer version.*9999/ };
    assert.throws(() => study.record({ ...stamp(2), ...reading }), refusal);
    assert.throws(() => study.undo({ ...stamp(2), undoes: changeId(1) }), refusal);
    assert.equal(newer.prepare("SELECT count(*) AS total FROM change").get()?.["total"], 1);
    newer.close();
  });

  it("recognises another database in its place, names it and does not touch it", async (t) => {
    const { study, dataDirectory, create, open } = await ready(t);
    study.close();
    const file = join(dataDirectory, "personal.db");
    copyFileSync(join(dataDirectory, "content.db"), file);
    const before = readFileSync(file);
    for (const start of [create, open]) assert.throws(start, { name: "StorageError", code: "wrong-database", message: /personal\.db/ });
    assert.deepEqual(readFileSync(file), before);

    const foreign = workspace(t);
    const database = new DatabaseSync(join(foreign.dataDirectory, "personal.db"));
    database.exec("CREATE TABLE mine (body TEXT)");
    database.close();
    for (const start of [foreign.create, foreign.open]) assert.throws(start, { code: "wrong-database" });
  });

  // The way SQLite recommends to change a table: https://sqlite.org/lang_altertable.html#otheralter
  const rebuild = `
    CREATE TABLE new_change (
      seq INTEGER PRIMARY KEY, change_id TEXT NOT NULL UNIQUE, device_id TEXT NOT NULL, occurred_at INTEGER NOT NULL, utc_offset INTEGER, received_at INTEGER NOT NULL,
      content_fingerprint TEXT,
      undoes INTEGER REFERENCES change (seq), field TEXT NOT NULL, reference TEXT NOT NULL, item TEXT NOT NULL,
      based_on TEXT, apart_from TEXT, old_value TEXT, new_value TEXT,
      old_source INTEGER REFERENCES change (seq), new_source INTEGER REFERENCES change (seq), settles TEXT NOT NULL, titles TEXT NOT NULL,
      knows_titles INTEGER NOT NULL, digest TEXT NOT NULL, extra TEXT NOT NULL DEFAULT 'new'
    ) STRICT;
    INSERT INTO new_change SELECT *, 'new' FROM change;
    DROP TABLE change;
    ALTER TABLE new_change RENAME TO change;
  `;
  const versions = [
    { name: "can rebuild the journal in a later migration", script: rebuild, version: 2 },
    { name: "leaves the data as it was when a migration that rebuilds the journal fails", script: `${rebuild}; INSERT INTO missing VALUES (1)`, version: 1 },
    { name: "leaves the data as it was when a migration breaks a reference between tables", script: `${rebuild}; DELETE FROM change WHERE seq = 1`, version: 1 },
  ];
  for (const { name, script, version } of versions) {
    it(name, async (t) => {
      const { study, dataDirectory, open } = await ready(t);
      record(study, 1, reading, concept("force", "understood"));
      accepted(study.undo({ ...stamp(3), undoes: changeId(2) }));
      const history = study.history();
      study.close();
      const database = Database.open(join(dataDirectory, "personal.db"));
      try {
        const run = () => migrate(database, ["", script], database.applicationId(), () => undefined);
        if (version === 2) run();
        else assert.throws(run, { name: "StorageError", code: "migration-failed", message: /personal\.db.*as it was/ });
        assert.equal(database.version(), version);
        const columns = database.all(({ name: column }) => column, "SELECT name FROM pragma_table_info('change')");
        assert.equal(columns.includes("extra"), version === 2);
        assert.throws(() => database.run("UPDATE current_state SET source = 99"), { code: "failed", message: /FOREIGN KEY/ });
        // Only to read it with this version of the code.
        if (version === 2) database.transaction(() => database.changeTables("", 1, database.applicationId()));
      } finally {
        database.close();
      }
      assert.deepEqual(open().history(), history);
    });
  }
});

describe("storage module", () => {
  const texts = (database: Database) => database.all(({ body }) => body, "SELECT body FROM note");

  it("applies only the migrations that are missing, and keeps those that worked before one failed", (t) => {
    const database = Database.open(join(workspace(t).dataDirectory, "test.db"));
    try {
      const first = "CREATE TABLE note (body TEXT) STRICT; INSERT INTO note VALUES ('one')";
      migrate(database, [first], 7, () => undefined);
      migrate(database, [first, "INSERT INTO note VALUES ('two')"], 7, () => undefined);
      migrate(database, [first, "INSERT INTO note VALUES ('two')"], 7, () => undefined);
      assert.equal(database.applicationId(), 7);
      assert.deepEqual(texts(database), ["one", "two"]);
      const failing = [first, "", "INSERT INTO note VALUES ('three')", "INSERT INTO note VALUES ('four'); INSERT INTO missing VALUES (1)"];
      assert.throws(() => migrate(database, failing, 7, () => undefined), { code: "migration-failed", message: /4/ });
      assert.deepEqual(texts(database), ["one", "two", "three"]);
      assert.equal(database.version(), 3);
    } finally {
      database.close();
    }
  });

  it("reports a full disk and undoes the whole transaction", (t) => {
    const database = Database.open(join(workspace(t).dataDirectory, "test.db"));
    try {
      migrate(database, ["CREATE TABLE note (body TEXT) STRICT; INSERT INTO note VALUES ('one')"], 7, () => undefined);
      database.all(() => null, "PRAGMA max_page_count = 10");
      assert.throws(
        () => database.transaction(() => {
          for (let index = 0; index < 100; index += 1) database.run("INSERT INTO note VALUES (?)", "x".repeat(4000));
        }),
        { name: "StorageError", code: "disk-full", message: /test\.db/ },
      );
      assert.deepEqual(texts(database), ["one"]);
      database.transaction(() => database.run("INSERT INTO note VALUES (?)", "two"));
      assert.deepEqual(texts(database), ["one", "two"]);
    } finally {
      database.close();
    }
  });

  it("reports a row that is not what the code expects instead of returning it", (t) => {
    const database = Database.open(join(workspace(t).dataDirectory, "test.db"));
    try {
      const decode = () => { throw new TypeError("Expected a number"); };
      assert.throws(() => database.all(decode, "SELECT 1"), { name: "StorageError", code: "damaged", message: /cannot read(?!.*Expected)/ });
    } finally {
      database.close();
    }
  });
});
