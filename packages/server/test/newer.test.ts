import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, it, type TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import { backupState, makeBackups, openStudy, planRecovery, restoreBackup } from "../src/index.ts";
import { digestOfChange } from "../src/journal-digest.ts";
import { backupsAnswer } from "../src/protocol.ts";
import { day, studied, text } from "./copies.ts";
import { accepted, changeId, concept, RECEIVED, record, shown, stamp, task } from "./fixtures.ts";
import { failure, served } from "./served.ts";

const cli = fileURLToPath(new URL("../src/cli.ts", import.meta.url));
const run = (...args: string[]) => spawnSync(process.execPath, [cli, ...args], { encoding: "utf8", input: "no\n" });

const NEWER = "personal-2027-02-01T10-00-00-000Z.db";
const TIME = "2027-02-01T10:00:00.000Z";

function change(file: string, work: (database: DatabaseSync) => void): void {
  const database = new DatabaseSync(file);
  database.exec("PRAGMA foreign_keys = OFF");
  work(database);
  database.close();
}

/** What a later migration could do. */
const migrate = (database: DatabaseSync) => database.exec("ALTER TABLE change ADD COLUMN mood TEXT; PRAGMA user_version = 2");

/** The last change says something that this version does not know, in the same tables and with its right digest. */
function sayUnknown(database: DatabaseSync): void {
  const row = { ...database.prepare("SELECT * FROM change ORDER BY seq DESC LIMIT 1").get() };
  const before = String(database.prepare("SELECT digest FROM change ORDER BY seq DESC LIMIT 1 OFFSET 1").get()?.["digest"]);
  const { digest: _old, ...rest } = row;
  const said = { ...pick(rest), field: "session", reference: "activity:physics.read", item: "mood", based_on: null, apart_from: null, old_value: null, new_value: '{"mood":"good"}', old_source: null };
  database.prepare("DELETE FROM current_state WHERE source = ?").run(said.seq);
  database.prepare("UPDATE change SET field = ?, reference = ?, item = ?, based_on = NULL, apart_from = NULL, old_value = NULL, new_value = ?, old_source = NULL, digest = ? WHERE seq = ?")
    .run(said.field, said.reference, said.item, said.new_value, digestOfChange(before, said), said.seq);
  database.prepare("INSERT INTO current_state VALUES (?, ?, ?, ?, ?)").run(said.field, said.reference, said.item, said.new_value, said.seq);
}
function pick(row: Record<string, unknown>) {
  const { change_id, device_id, occurred_at, utc_offset, received_at, content_fingerprint, undoes, new_source, settles, titles, knows_titles } = row;
  return { seq: Number(row["seq"]), change_id, device_id, occurred_at, utc_offset, received_at, content_fingerprint, undoes, new_source, settles, titles, knows_titles };
}

/** A newer version undid the last change, which can be an undo too. What it brings back keeps its earlier source. */
function undoLast(database: DatabaseSync): void {
  const last = { ...database.prepare("SELECT * FROM change ORDER BY seq DESC LIMIT 1").get() };
  const [target, seq] = [Number(last["seq"]), Number(last["seq"]) + 1];
  const { field, reference, item, old_value, old_source, new_value, new_source } = last;
  const undo = {
    ...pick(last), seq, change_id: changeId(90 + seq), undoes: target, field, reference, item, based_on: null, apart_from: null,
    old_value: new_value, new_value: old_value, old_source: new_source, new_source: old_source,
  };
  database.prepare(`INSERT INTO change (seq, change_id, device_id, occurred_at, received_at, content_fingerprint, undoes, field, reference, item,
      old_value, new_value, old_source, new_source, settles, titles, knows_titles, digest)
    SELECT ?, ?, device_id, occurred_at, received_at, content_fingerprint, seq, field, reference, item, new_value, old_value, new_source, old_source, settles, titles, knows_titles, ?
    FROM change WHERE seq = ?`).run(seq, undo.change_id, digestOfChange(String(last["digest"]), undo), target);
  database.prepare("DELETE FROM current_state WHERE (field, reference, item) IN (SELECT field, reference, item FROM change WHERE seq = ?)").run(seq);
  database.prepare("INSERT INTO current_state SELECT field, reference, item, new_value, new_source FROM change WHERE seq = ? AND new_source IS NOT NULL").run(seq);
}

/** A newer version went on with a change about something else, which has nothing before it. */
function goOn(database: DatabaseSync): void {
  const last = { ...database.prepare("SELECT * FROM change ORDER BY seq DESC LIMIT 1").get() };
  const seq = Number(last["seq"]) + 1;
  const [reference, value] = ["concept:force", '{"status":"understood"}'];
  const next = {
    ...pick(last), seq, change_id: changeId(90 + seq), undoes: null, field: "understanding", reference, item: "", based_on: null, apart_from: null,
    old_value: null, new_value: value, old_source: null, new_source: seq,
  };
  database.prepare(`INSERT INTO change (seq, change_id, device_id, occurred_at, received_at, content_fingerprint, field, reference, item, new_value, new_source, settles, titles, knows_titles, digest)
    SELECT ?, ?, device_id, occurred_at, received_at, content_fingerprint, 'understanding', ?, '', ?, ?, settles, titles, knows_titles, ? FROM change WHERE seq = ?`)
    .run(seq, next.change_id, reference, value, seq, digestOfChange(String(last["digest"]), next), Number(last["seq"]));
  database.prepare("INSERT INTO current_state VALUES ('understanding', ?, '', ?, ?)").run(reference, value, seq);
}

/** The change before the last one said something that this version does not know, and the last one replaced it. The digests are right. */
function replaceUnknown(database: DatabaseSync): void {
  const unknown = '{"status":"paused"}';
  database.prepare("UPDATE change SET new_value = ? WHERE seq = (SELECT max(seq) - 1 FROM change)").run(unknown);
  database.prepare("UPDATE change SET old_value = ? WHERE seq = (SELECT max(seq) FROM change)").run(unknown);
  const [before, ...rows] = database.prepare("SELECT * FROM change ORDER BY seq DESC LIMIT 3").all().reverse();
  let previous = String(before?.["digest"]);
  for (const row of rows) {
    const { field, reference, item, based_on, apart_from, old_value, new_value, old_source } = row;
    previous = digestOfChange(previous, { ...pick(row), field, reference, item, based_on, apart_from, old_value, new_value, old_source });
    database.prepare("UPDATE change SET digest = ? WHERE seq = ?").run(previous, Number(row["seq"]));
  }
}

/** The study went on for three changes with a newer version, which left a copy, and then the older study was put back. */
async function wentBack(t: TestContext, write: (database: DatabaseSync) => void) {
  const place = await studied(t);
  place.backUp();
  const personal = join(place.dataDirectory, "personal.db");
  const older = readFileSync(personal);
  record(place.study, 6, ...[6, 7, 8].map((id) => ({ ...text, writing: `00000000-0000-4000-9000-00000000000${id}` })));
  place.study.close();
  const newer = join(place.folder, NEWER);
  copyFileSync(personal, newer);
  change(newer, write);
  writeFileSync(personal, older);
  return { ...place, personal, newer };
}

const kinds = [["with newer tables", migrate], ["with the same tables and something unknown", sayUnknown]] as const;

for (const [name, write] of kinds) {
  describe(`a copy of a newer version, ${name}`, () => {
    it("is told apart in the state of the copies, and is neither damaged nor one to put back", async (t) => {
      const { dataDirectory, newer } = await wentBack(t, write);
      const { main } = backupState({ dataDirectory });
      assert.deepEqual([main.newer, main.ahead, main.apart], [[{ file: NEWER, time: TIME, changes: 8 }], null, 0]);
      assert.deepEqual(planRecovery({ dataDirectory }), { status: "not-needed", known: 0, newer: [{ file: newer, time: TIME, changes: 8 }] });
    });

    it("is said by recover, which does not say that nothing is missing", async (t) => {
      const { dataDirectory, newer } = await wentBack(t, write);
      const { stdout, status } = run("recover", "--data", dataDirectory);
      assert.equal(status, 0);
      const lines = stdout.trimEnd().split(/\r?\n/);
      assert.equal(lines[0], `The study in ${dataDirectory} is as it was written.`);
      assert.ok(lines[1]?.startsWith(`${newer} was made on `) && lines[1].endsWith(" by a newer version of Atril and has 8 changes. It is not damaged, but this version cannot read it."), lines[1]);
      assert.deepEqual(lines.slice(2), ["Update Atril to use what a newer version wrote. Do not delete those copies: they can have texts that are nowhere else.", "Nothing was changed."]);
    });

    it("is said by the copy, by the start and by the API", async (t) => {
      const { dataDirectory, contentDirectory, newer, beforeDeleting } = await wentBack(t, write);
      const { stdout } = run("backup", "--data", dataDirectory);
      assert.ok(stdout.includes(newer) && /Update Atril/.test(stdout), stdout);
      const { get, log, service } = await served(t, undefined, { dataDirectory, contentDirectory, create: false });
      beforeDeleting(() => service.stop());
      const { main } = backupsAnswer.parse(await (await get("/api/1/backups")).json());
      assert.deepEqual(main.newer, [{ file: NEWER, time: TIME, changes: 8 }]);
      assert.match(log.join("\n"), /1 of a newer version of Atril/);
    });

    it("is not among the damaged ones when the study is lost, and another one can be put back", async (t) => {
      const { dataDirectory, personal, newer, folder, copies } = await wentBack(t, write);
      writeFileSync(personal, "damaged");
      const plan = planRecovery({ dataDirectory });
      assert.ok(plan.status === "ready");
      assert.deepEqual([plan.copy.changes, plan.damaged, plan.newer], [5, [], [{ file: newer, time: TIME, changes: 8 }]]);
      const [older = ""] = copies();
      renameSync(join(folder, older), join(dataDirectory, "..", older));
      assert.deepEqual(planRecovery({ dataDirectory }), { status: "no-copy", damaged: [], newer: [{ file: newer, time: TIME, changes: 8 }] });
      const { stderr, stdout } = run("recover", "--data", dataDirectory);
      assert.ok(stdout.includes(newer));
      assert.equal(stderr.trim(), `There is no copy that this version can put back in ${dataDirectory}. Nothing was changed. Update Atril to use those of the newer version.`);
      renameSync(personal, `${personal}-gone`);
      const started = run("start", "--data", dataDirectory, "--port", "0");
      assert.equal(started.status, 1);
      assert.ok(started.stderr.includes(newer) && /Update Atril/.test(started.stderr), started.stderr);
      assert.doesNotMatch(started.stderr, /--create|recover --data/);
    });

    it("is never deleted when old copies are", async (t) => {
      const { dataDirectory, open, newer } = await wentBack(t, write);
      const study = open();
      const before = readFileSync(newer);
      for (let number = 1; number <= 40; number += 1) {
        record(study, 10 + number, task("physics.read", number % 2 === 0 ? "pending" : "completed"));
        makeBackups({ dataDirectory, now: () => RECEIVED + number * day });
      }
      assert.ok(readdirSync(join(dataDirectory, "backups")).length < 40);
      assert.deepEqual(readFileSync(newer), before);
    });

    it("cannot be answered to with keep, which says why", async (t) => {
      const { dataDirectory } = await wentBack(t, write);
      const { status, stderr } = run("keep", NEWER, "--data", dataDirectory);
      assert.deepEqual([status, stderr.trim()], [1, `${NEWER} is of a newer version of Atril, so this version cannot tell what it has that the study does not. Nothing was changed.`]);
    });

    it("cannot be put in the place of the study", async (t) => {
      const { dataDirectory, personal, newer } = await wentBack(t, write);
      const before = readFileSync(personal);
      assert.throws(() => restoreBackup({ file: newer, dataDirectory, replace: true, now: () => RECEIVED }), { code: "newer-database", message: /newer version of the application.*Update/ });
      assert.deepEqual(readFileSync(personal), before);
    });
  });
}

describe("a copy of a newer version", () => {
  it("does not say how much it has when its history is not where this version knows", async (t) => {
    const { dataDirectory, newer } = await wentBack(t, (database) => { migrate(database); database.exec("ALTER TABLE change RENAME TO event"); });
    assert.deepEqual(backupState({ dataDirectory }).main.newer, [{ file: NEWER, time: TIME, changes: null }]);
    const { stdout } = run("recover", "--data", dataDirectory);
    assert.ok(stdout.includes(`${newer} was made on `) && stdout.includes(" by a newer version of Atril. It is not damaged, but this version cannot read it."), stdout);
  });

  it("is damaged when its file is broken, or something in it changed on the disk", async (t) => {
    const { dataDirectory, newer, personal } = await wentBack(t, migrate);
    writeFileSync(newer, readFileSync(newer).fill(0, 4096 * 2, 4096 * 4));
    assert.deepEqual(backupState({ dataDirectory }).main.newer, []);
    writeFileSync(personal, "damaged");
    const plan = planRecovery({ dataDirectory });
    assert.deepEqual([plan.status !== "not-needed" && plan.damaged, plan.newer], [[newer], []]);
    const other = await wentBack(t, (database) => { sayUnknown(database); database.exec(`UPDATE change SET new_value = '{"mood":"bad!"}' WHERE seq = 8`); });
    writeFileSync(other.personal, "damaged");
    const second = planRecovery({ dataDirectory: other.dataDirectory });
    assert.deepEqual([second.status !== "not-needed" && second.damaged, second.newer], [[other.newer], []]);
  });

  it("is told apart when the study is lost, also with fewer changes than the one to put back", async (t) => {
    const { dataDirectory, folder, study, open } = await studied(t);
    const personal = join(dataDirectory, "personal.db");
    const newer = join(folder, NEWER);
    record(study, 6, { ...text, writing: "00000000-0000-4000-9000-000000000006" });
    study.close();
    mkdirSync(folder);
    copyFileSync(personal, newer);
    change(newer, sayUnknown);
    const again = open();
    record(again, 7, task("physics.read", "pending"), task("physics.read", "completed"));
    again.close();
    const { main } = makeBackups({ dataDirectory, now: () => RECEIVED });
    assert.ok(main.status === "made");

    writeFileSync(personal, "damaged");
    const plan = planRecovery({ dataDirectory });
    assert.ok(plan.status === "ready");
    assert.deepEqual([plan.copy.file, plan.copy.changes, plan.damaged], [join(folder, main.file), 8, []]);
    assert.deepEqual(plan.newer, [{ file: newer, time: TIME, changes: 6 }]);
    assert.deepEqual(backupState({ dataDirectory }).main.newer, [{ file: NEWER, time: TIME, changes: 6 }]);
  });

  it("is told apart in the second folder too", async (t) => {
    const { dataDirectory, newer } = await wentBack(t, migrate);
    const second = join(dataDirectory, "..", "second");
    mkdirSync(second);
    renameSync(newer, join(second, NEWER));
    const state = backupState({ dataDirectory, second });
    assert.deepEqual([state.main.newer, state.second?.newer.length], [[], 1]);
    assert.deepEqual(planRecovery({ dataDirectory, second }).newer.map(({ file }) => file), [join(second, NEWER)]);
  });
});

describe("a study where something that only a newer version knows was undone", () => {
  it("is opened and copied, and its copy is one to put back like any other", async (t) => {
    const { dataDirectory, folder, study, open } = await studied(t);
    const personal = join(dataDirectory, "personal.db");
    makeBackups({ dataDirectory, now: () => RECEIVED });
    const older = readFileSync(personal);
    record(study, 6, { ...text, writing: "00000000-0000-4000-9000-000000000006" });
    study.close();
    change(personal, (database) => { sayUnknown(database); undoLast(database); });
    open().close();
    const { main } = makeBackups({ dataDirectory, now: () => RECEIVED + day });
    assert.ok(main.status === "made");
    assert.deepEqual([main.changes, main.newer], [7, []]);

    writeFileSync(personal, "damaged");
    const plan = planRecovery({ dataDirectory });
    assert.ok(plan.status === "ready");
    assert.deepEqual([plan.copy.file, plan.copy.changes, plan.damaged, plan.newer], [join(folder, main.file), 7, [], []]);
    // The same when it is compared with a study that does not have it.
    writeFileSync(personal, older);
    const state = backupState({ dataDirectory }).main;
    assert.deepEqual([state.ahead?.file, state.ahead?.missing, state.newer], [main.file, 2, []]);
    restoreBackup({ file: plan.copy.file, dataDirectory, replace: true, now: () => RECEIVED });
    open().close();
  });
});

describe("a copy where a newer version brought back what was undone in the study", () => {
  it("is told apart, although the study has the change that said it", async (t) => {
    const { dataDirectory, folder, study, open } = await studied(t);
    const personal = join(dataDirectory, "personal.db");
    record(study, 6, { ...text, writing: "00000000-0000-4000-9000-000000000006" });
    study.close();
    change(personal, (database) => { sayUnknown(database); undoLast(database); });
    open().close();
    mkdirSync(folder);
    const newer = join(folder, NEWER);
    copyFileSync(personal, newer);
    change(newer, undoLast);
    const { main } = backupState({ dataDirectory });
    assert.deepEqual([main.newer, main.ahead, main.apart], [[{ file: NEWER, time: TIME, changes: 8 }], null, 0]);
    assert.deepEqual(planRecovery({ dataDirectory }), { status: "not-needed", known: 0, newer: [{ file: newer, time: TIME, changes: 8 }] });
  });
});

describe("a copy that went on with something that only a newer version knows, which was undone in the study", () => {
  it("is told apart, although the study has the change that said it", async (t) => {
    const { dataDirectory, folder, study, open } = await studied(t);
    const personal = join(dataDirectory, "personal.db");
    record(study, 6, { ...text, writing: "00000000-0000-4000-9000-000000000006" });
    study.close();
    change(personal, sayUnknown);
    mkdirSync(folder);
    const newer = join(folder, NEWER);
    copyFileSync(personal, newer);
    change(newer, goOn);
    change(personal, undoLast);
    open().close();
    const { main } = backupState({ dataDirectory });
    assert.deepEqual([main.newer, main.ahead, main.apart], [[{ file: NEWER, time: TIME, changes: 7 }], null, 0]);
    assert.deepEqual(planRecovery({ dataDirectory }), { status: "not-needed", known: 0, newer: [{ file: newer, time: TIME, changes: 7 }] });
  });
});

describe("a study where something that only a newer version knows was replaced", () => {
  it("is opened, and its copy is one to put back like any other", async (t) => {
    const { dataDirectory, study, open } = await studied(t);
    const personal = join(dataDirectory, "personal.db");
    const older = readFileSync(personal);
    record(study, 6, task("physics.read", "pending"), task("physics.read", "completed"));
    study.close();
    change(personal, replaceUnknown);
    open().close();
    const { main } = makeBackups({ dataDirectory, now: () => RECEIVED });
    assert.ok(main.status === "made");

    writeFileSync(personal, older);
    const state = backupState({ dataDirectory }).main;
    assert.deepEqual([state.ahead?.file, state.ahead?.missing, state.newer], [main.file, 2, []]);
    restoreBackup({ file: join(dataDirectory, "backups", main.file), dataDirectory, replace: true, now: () => RECEIVED });
    open().close();
  });
});

describe("a change of a study that is about something that only a newer version knows", () => {
  it("is refused as one to update for, whether it brings it back or is sent again, and nothing is stored", async (t) => {
    const { dataDirectory, study, open } = await studied(t);
    const personal = join(dataDirectory, "personal.db");
    const last = { ...stamp(7), ...task("physics.read", "completed") };
    record(study, 6, task("physics.read", "pending"), task("physics.read", "completed"));
    study.close();
    change(personal, replaceUnknown);
    const again = open();
    const refusal = { name: "StorageError", code: "newer-database", message: /Update the application/ };
    assert.throws(() => again.undo({ ...stamp(8), undoes: changeId(7) }), refusal);
    assert.throws(() => again.record(last), refusal);
    accepted(again.record({ ...stamp(9), ...concept("force", "understood") }));
    assert.deepEqual(again.history({ limit: 1 }).map(({ seq, changeId: id }) => [seq, id]), [[8, changeId(9)]]);
    assert.deepEqual(shown(again, "physics", "activity:physics.read").value, { status: "completed" });
  });
});

describe("a study with something that only a newer version knows", () => {
  it("is not opened, and nothing advises to replace it", async (t) => {
    const { dataDirectory, contentDirectory, personal, newer } = await wentBack(t, sayUnknown);
    copyFileSync(newer, personal);
    const before = readFileSync(personal);
    for (const work of [() => openStudy({ dataDirectory, contentDirectory }), () => planRecovery({ dataDirectory })]) {
      assert.throws(work, { code: "newer-database", message: /newer version of the application.*Update the application/ });
    }
    for (const command of [["start", "--port", "0"], ["recover"]]) {
      const { stderr, status } = run(...command, "--data", dataDirectory);
      assert.equal(status, 1);
      assert.match(stderr, /personal\.db was written by a newer version of the application/);
      assert.doesNotMatch(stderr, /damaged|in its place| recover /);
    }
    assert.deepEqual(readFileSync(personal), before);
    assert.ok(!readdirSync(dataDirectory).some((name) => name.startsWith("replaced-")));
  });

  it("is told to the application as one to update for, and as a failure when a value is damaged", async (t) => {
    const { get, post, dataDirectory, log } = await served(t);
    for (const [index, change] of [task("physics.read", "completed"), concept("force", "understood")].entries()) {
      assert.equal((await post("/api/1/changes", { ...stamp(index + 1), ...change })).status, 201);
    }
    const personal = join(dataDirectory, "personal.db");
    change(personal, sayUnknown);
    await failure(await get("/api/1/history"), 503, "newer-database");
    assert.doesNotMatch(log.join("\n"), /damaged|in its place/);
    change(personal, (database) => database.exec(`UPDATE change SET new_value = '{"mood":"bad!"}' WHERE seq = 2`));
    await failure(await get("/api/1/history"), 500, "internal");
    assert.match(log.join("\n"), /damaged/);
    assert.ok(existsSync(personal));
  });
});
