import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, truncateSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, it, type TestContext } from "node:test";
import { setTimeout } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { backupState, keepStudy, makeBackups } from "../src/index.ts";
import { copyBefore } from "../src/backup.ts";
import { holdCopies } from "../src/data-lock.ts";
import { APPLICATION_ID, MIGRATIONS } from "../src/personal-schema.ts";
import { Database, migrate } from "../src/storage.ts";
import { changeLetter, damage, day, files, NOW, pragma, studied, text } from "./copies.ts";
import { accepted, ready, RECEIVED, record, stamp, task } from "./fixtures.ts";

/** The copies have nothing that the study does not have. */
const EQUAL = { apart: 0, ahead: null, newer: [] };

describe("a backup", () => {
  it("is one dated file that is complete, also while the study is open", async (t) => {
    const { backUp, copies, copy } = await studied(t);
    assert.deepEqual(backUp(), { main: { status: "made", file: `personal-${NOW}.db`, changes: 5, notDeleted: [], ...EQUAL }, second: null });
    assert.deepEqual(copies(), [`personal-${NOW}.db`]);
    assert.equal(pragma(copy(), "application_id"), APPLICATION_ID);
    assert.equal(pragma(copy(), "user_version"), MIGRATIONS.length);
  });

  it("is made after a crash in the middle of a change, without what was not confirmed", async (t) => {
    const { study, backUp, dataDirectory } = await studied(t);
    study.close();
    const personal = join(dataDirectory, "personal.db");
    const crash = `const { DatabaseSync } = require("node:sqlite"); const database = new DatabaseSync(process.argv[1]);
      database.exec("PRAGMA cache_size = 1; BEGIN; UPDATE change SET field = printf('%.*c', 100000, 'x')"); process.kill(process.pid, "SIGKILL");`;
    spawnSync(process.execPath, ["-e", crash, personal]);
    assert.ok(existsSync(`${personal}-journal`));
    assert.deepEqual(backUp().main, { status: "made", file: `personal-${NOW}.db`, changes: 5, notDeleted: [], ...EQUAL });
  });

  it("is not repeated while nothing changes, nor made of nothing", async (t) => {
    const { backUp, copies, clock, study } = await studied(t);
    backUp();
    clock.now += day;
    assert.deepEqual(backUp().main, { status: "unchanged", file: `personal-${NOW}.db`, changes: 5, ...EQUAL });
    record(study, 6, task("physics.read", "pending"));
    assert.equal(backUp().main.status, "made");
    assert.equal(copies().length, 2);

    const other = await ready(t);
    assert.deepEqual(makeBackups({ dataDirectory: other.dataDirectory, now: () => RECEIVED }).main, { status: "nothing-recorded", ...EQUAL });
    assert.ok(!existsSync(join(other.dataDirectory, "backups")));
  });

  it("is made again when the last one was damaged, and that one is kept", async (t) => {
    const { backUp, copies, copy, clock } = await studied(t);
    backUp();
    damage(copy());
    clock.now += 1;
    assert.equal(backUp().main.status, "made");
    assert.equal(copies().length, 2);
  });

  it("is never made of a damaged or empty database, and the good ones stay", async (t) => {
    const { study, backUp, folder, dataDirectory, clock } = await studied(t);
    backUp();
    const good = files(folder);
    record(study, 6, task("physics.read", "pending"));
    study.close();
    const personal = join(dataDirectory, "personal.db");
    clock.now += day;
    damage(personal);
    assert.throws(() => backUp(), { name: "StorageError", code: "damaged", message: /personal\.db/ });
    assert.deepEqual(files(folder), good);
    truncateSync(personal, 0);
    assert.throws(() => backUp(), { name: "StorageError", code: "missing-database", message: /personal\.db/ });
    assert.deepEqual(files(folder), good);
  });

  it("is kept if it is one of the last 10, or the last of one of 14 days, of 12 months or of any year", async (t) => {
    const { study, backUp, copies, clock, folder } = await studied(t);
    const made: string[] = [];
    const { main: first } = backUp();
    assert.ok(first.status === "made");
    // One made before a migration is not counted, and never goes away.
    const early = first.file.replace(".db", "-before-version-9.db");
    renameSync(join(folder, first.file), join(folder, early));
    const times = [
      // One in each month from March 2027 to June 2028, and two in each day of July 2028.
      ...Array.from({ length: 16 }, (_, month) => Date.UTC(2027, 2 + month, 5)),
      ...Array.from({ length: 60 }, (_, half) => Date.UTC(2028, 6, 1) + (half * day) / 2),
    ];
    for (const [index, time] of times.entries()) {
      clock.now = time;
      accepted(study.record({ ...stamp(10 + index), occurredAt: time, ...task("physics.read", "completed") }));
      const { main } = backUp();
      assert.ok(main.status === "made");
      made.push(main.file);
    }
    const lastOfEachDay = made.slice(-28).filter((_, index) => index % 2 === 1);
    // From August 2027; December is also the last of its year.
    const lastOfEachMonth = made.slice(5, 16);
    assert.deepEqual(copies(), [early, ...new Set([...made.slice(-10), ...lastOfEachDay, ...lastOfEachMonth])].sort());
  });

  it("is not deleted if it has something that the present database does not have", async (t) => {
    const { study, backUp, copies, create, clock, dataDirectory } = await studied(t);
    backUp();
    const [old = ""] = copies();
    study.close();
    renameSync(join(dataDirectory, "personal.db"), join(dataDirectory, "lost"));
    const again = create({ startOver: true });
    for (let number = 1; number <= 12; number += 1) {
      clock.now += 60_000;
      record(again, 100 + number, task("physics.read", "completed"));
      backUp();
    }
    assert.ok(copies().includes(old));
    // The last 10 of the 12, and the old one.
    assert.equal(copies().length, 11);
  });

  it("goes to a second folder too, and says when it cannot, without losing the first", async (t) => {
    const { backUp, dataDirectory, contentDirectory, folder, clock, study } = await studied(t);
    const second = join(dataDirectory, "..", "second", "copies");
    assert.equal(backupState({ dataDirectory }).main.last, null);
    const report = backUp(second);
    assert.deepEqual(report.second, report.main);
    assert.deepEqual(Object.keys(files(second)), Object.keys(files(folder)));
    const copy = { folder, last: "2027-01-15T08:01:40.000Z", copies: 1, sameVolume: true, ...EQUAL };
    assert.deepEqual(backupState({ dataDirectory, second }), { main: copy, second: { ...copy, folder: second } });
    assert.deepEqual(backupState({ dataDirectory }), { main: copy, second: null });

    clock.now += day;
    record(study, 6, task("physics.read", "pending"));
    const impossible = join(contentDirectory, "catalogue", "book.yaml", "folder");
    const other = backUp(impossible);
    assert.equal(other.main.status, "made");
    assert.ok(other.second?.status === "failed");
    assert.equal(other.second.code, "copy-failed");
    assert.deepEqual(backupState({ dataDirectory, second: impossible }).second, { folder: impossible, last: null, copies: 0, sameVolume: false, ...EQUAL });
  });

  it("is made before a migration, which does not start if it cannot be made", async (t) => {
    const { study, dataDirectory, copies, copy, folder } = await studied(t);
    study.close();
    const database = Database.open(join(dataDirectory, "personal.db"));
    try {
      const next = [...MIGRATIONS, "CREATE TABLE extra (body TEXT) STRICT"];
      const run = () => migrate(database, next, APPLICATION_ID, () => copyBefore(database, next.length, RECEIVED));
      writeFileSync(folder, "a file where the folder should be");
      assert.throws(run, { code: "copy-failed" });
      assert.equal(database.version(), MIGRATIONS.length);
      renameSync(folder, `${folder}-file`);
      run();
      assert.equal(database.version(), next.length);
      assert.deepEqual(copies(), [`personal-${NOW}-before-version-${next.length}.db`]);
      assert.equal(pragma(copy(), "user_version"), MIGRATIONS.length);
      run();
      assert.equal(copies().length, 1);
    } finally {
      database.close();
    }
  });
});

describe("copies when something goes wrong", () => {
  it("are not repeated each time that a migration fails", async (t) => {
    const { study, dataDirectory, copies, copy } = await studied(t);
    study.close();
    const database = Database.open(join(dataDirectory, "personal.db"));
    try {
      const next = [...MIGRATIONS, "INSERT INTO missing VALUES (1)"];
      const run = (now: number) => () => migrate(database, next, APPLICATION_ID, () => copyBefore(database, next.length, now));
      for (const now of [RECEIVED, RECEIVED + day]) assert.throws(run(now), { code: "migration-failed" });
      assert.deepEqual(copies(), [`personal-${NOW}-before-version-${next.length}.db`]);
      // One that is damaged does not count.
      changeLetter(copy(), "# ¿Por qu");
      assert.throws(run(RECEIVED + 2 * day), { code: "migration-failed" });
      assert.equal(copies().length, 2);
    } finally {
      database.close();
    }
  });

  it("are not repeated while nothing changes, although a damaged one has a later date", async (t) => {
    const { backUp, copies, copy, clock } = await studied(t);
    clock.now += day;
    backUp();
    changeLetter(copy(), "# ¿Por qu");
    clock.now -= day;
    assert.equal(backUp().main.status, "made");
    clock.now += 1;
    assert.deepEqual(backUp().main, { status: "unchanged", file: `personal-${NOW}.db`, changes: 5, ...EQUAL });
    assert.equal(copies().length, 2);
  });

  it("never deletes the one just made, nor stops making them, when the clock was ahead and is corrected (F1)", async (t) => {
    const { study, backUp, copies, clock, dataDirectory } = await studied(t);
    const save = (number: number) => {
      record(study, number, task("physics.read", "completed"));
      const { main } = backUp();
      assert.ok(main.status === "made");
      return main.file;
    };
    const ahead = Array.from({ length: 15 }, (_, index) => {
      clock.now += day;
      accepted(study.record({ ...stamp(100 + index), occurredAt: clock.now, ...task("physics.read", "completed") }));
      const { main } = backUp();
      assert.ok(main.status === "made");
      return main.file;
    });
    clock.now = RECEIVED;
    for (let number = 200; number < 212; number += 1) {
      clock.now += 60_000;
      const made = save(number);
      assert.ok(copies().includes(made), made);
    }
    assert.equal(backupState({ dataDirectory }).main.last, new Date(clock.now).toISOString());
    assert.ok(ahead.some((name) => copies().includes(name)));
  });

  it("notes and skips an old one that another program has open (F3)", { skip: process.platform !== "win32" }, async (t) => {
    const { study, backUp, copies, folder, clock } = await studied(t);
    backUp();
    const [old = ""] = copies();
    const other = new DatabaseSync(join(folder, old), { readOnly: true });
    let last = backUp().main;
    try {
      for (let number = 6; number < 18; number += 1) {
        clock.now += 60_000;
        record(study, number, task("physics.read", "completed"));
        last = backUp().main;
      }
    } finally {
      other.close();
    }
    assert.ok(last.status === "made");
    assert.deepEqual(last.notDeleted.slice(-1), [old]);
    clock.now += 60_000;
    record(study, 18, task("physics.read", "completed"));
    backUp();
    assert.ok(!copies().includes(old));
  });

  it("are a sign that there was a study, so a first run does not begin another in silence", async (t) => {
    const { study, backUp, dataDirectory, create } = await studied(t);
    backUp();
    study.close();
    for (const name of ["personal.db", "content.db"]) renameSync(join(dataDirectory, name), join(dataDirectory, "..", name));
    assert.throws(create, { code: "lost-database", message: /backups/ });
    assert.ok(!existsSync(join(dataDirectory, "personal.db")));
    assert.deepEqual(create({ startOver: true }).history(), []);
  });

  it("notices one letter that changed in a text, and says what to do (F4)", async (t) => {
    const { study, backUp, folder, dataDirectory, clock } = await studied(t);
    backUp();
    const good = files(folder);
    record(study, 6, { ...text, value: { ...text.value, resolved: true } });
    study.close();
    changeLetter(join(dataDirectory, "personal.db"), "# ¿Por qu");
    clock.now += day;
    assert.throws(() => backUp(), { code: "damaged", message: /personal\.db is damaged.*put a copy in its place.*backups/ });
    assert.deepEqual(files(folder), good);
  });

  it("notices a title that is not as it was written (F4)", async (t) => {
    const { backUp, dataDirectory } = await studied(t);
    const database = new DatabaseSync(join(dataDirectory, "personal.db"));
    database.exec("UPDATE title SET title = 'Forze' WHERE title = 'Force'");
    database.close();
    assert.throws(() => backUp(), { code: "damaged", message: /title/ });
  });

  it("makes another when an index of the last one is damaged", async (t) => {
    const { backUp, copies, copy, clock } = await studied(t);
    backUp();
    const database = new DatabaseSync(copy(), { readOnly: true });
    const page = Number(database.prepare("SELECT rootpage FROM sqlite_master WHERE name = 'change_by_reference'").get()?.["rootpage"]);
    const size = Number(database.prepare("PRAGMA page_size").get()?.["page_size"]);
    database.close();
    const bytes = readFileSync(copy());
    writeFileSync(copy(), bytes.fill(0, (page - 1) * size, page * size));
    clock.now += 1;
    assert.equal(backUp().main.status, "made");
    assert.equal(copies().length, 2);
  });

  it("notices that titles that a copy has are gone", async (t) => {
    const { backUp, copies, dataDirectory } = await studied(t);
    backUp();
    const database = new DatabaseSync(join(dataDirectory, "personal.db"));
    database.exec("DELETE FROM title WHERE title = 'Force'");
    database.close();
    assert.throws(() => backUp(), { code: "damaged", message: /titles.*gone/ });
    assert.equal(copies().length, 1);
  });

  it("makes another when a letter changed in the last one, and keeps that one", async (t) => {
    const { backUp, copies, copy, clock } = await studied(t);
    backUp();
    changeLetter(copy(), "# ¿Por qu");
    clock.now += 1;
    assert.equal(backUp().main.status, "made");
    assert.equal(copies().length, 2);
  });

  it("can be made while another process records, with at least what there was (F5)", async (t) => {
    const place = await studied(t);
    const writer = spawn(process.execPath, [fileURLToPath(new URL("writer.ts", import.meta.url)), place.dataDirectory, place.contentDirectory, "aaaaaaaa", "100000"], {
      stdio: ["ignore", "pipe", "inherit"],
    });
    place.beforeDeleting(async () => { if (writer.exitCode === null && writer.kill("SIGKILL")) await once(writer, "exit"); });
    await once(writer.stdout, "data");
    for (let number = 0; number < 12; number += 1) {
      const before = place.study.history({ limit: 1 })[0]?.seq ?? 0;
      place.clock.now += 1000;
      const { main } = place.backUp();
      assert.ok(main.status === "made" && main.changes >= before);
      await setTimeout(5);
    }
  });

  it("cleans what interrupted ones left, but not what another process is making (F6)", async (t) => {
    const { backUp, folder, study, clock } = await studied(t);
    backUp();
    const left = ["personal-2027-01-01T00-00-00-000Z.db.partial", "personal-2027-01-01T00-00-00-000Z.db.partial-journal", "personal-2027-01-01T00-00-00-000Z-before-version-2.db.partial"];
    for (const name of [...left, "mine.partial"]) writeFileSync(join(folder, name), "x");
    clock.now += day;
    record(study, 6, task("physics.read", "pending"));
    const release = holdCopies(folder);
    assert.throws(() => backUp(), { code: "in-use", message: /Another copy/ });
    assert.ok(left.every((name) => existsSync(join(folder, name))));
    release();
    backUp();
    assert.deepEqual(readdirSync(folder).filter((name) => name.includes("partial")), ["mine.partial"]);
  });

  it("says which folder could not be written, and not that it was the database (F7)", async (t) => {
    const { backUp, folder, dataDirectory } = await studied(t);
    mkdirSync(join(folder, `personal-${NOW}.db.partial`), { recursive: true });
    assert.throws(() => backUp(), { code: "copy-failed", message: /backups.*could not be written/ });
    assert.throws(() => makeBackups({ dataDirectory, second: dataDirectory, now: () => RECEIVED }), { code: "same-folder", message: /not a second place/ });
    assert.throws(() => makeBackups({ dataDirectory, second: join(dataDirectory, "..copies"), now: () => RECEIVED }), { code: "same-folder" });
    assert.throws(() => makeBackups({ dataDirectory, second: join(dataDirectory, "..", "data", "backups"), now: () => RECEIVED }), { code: "same-folder" });
  });
});

describe("copies that have more than the study (N1, R1)", () => {
  /** A study of 7 changes with two copies, whose place an older one of 5 takes. */
  async function replaced(t: TestContext) {
    const place = await studied(t);
    const { study, backUp, copy, clock, dataDirectory, open } = place;
    const personal = join(dataDirectory, "personal.db");
    backUp();
    const older = readFileSync(copy());
    for (const number of [6, 7]) record(study, number, task("physics.read", "pending"));
    clock.now += day;
    backUp();
    study.close();
    writeFileSync(personal, older);
    const { ahead } = backUp().main.status === "unchanged" ? backupState({ dataDirectory }).main : { ahead: null };
    assert.ok(ahead);
    const told = () => backupState({ dataDirectory }).main.ahead;
    const keep = () => keepStudy({ dataDirectory }, ({ branch }) => branch?.digest === ahead.branch);
    return { ...place, personal, older, ahead, told, keep, study: open() };
  }

  it("are told in every result and in the state, with what each one lacks, also after recording something", async (t) => {
    const { study, backUp, told, ahead, create, personal } = await replaced(t);
    const { branch } = ahead;
    assert.match(branch, /^[0-9a-f]{64}$/);
    const copy = { file: "personal-2027-01-16T08-01-40-000Z.db", time: "2027-01-16T08:01:40.000Z", changes: 7, missing: 2, later: 0, branch };
    assert.deepEqual(backUp().main, { status: "unchanged", file: `personal-${NOW}.db`, changes: 5, apart: 1, ahead: copy, newer: [] });
    assert.deepEqual(told(), copy);
    for (const number of [8, 9, 10]) record(study, number, { ...text, value: { ...text.value, text: `duda ${number}` } });
    assert.deepEqual(told(), { ...copy, later: 3 });
    const { main } = backUp();
    assert.deepEqual([main.status, main.apart, main.ahead], ["made", 1, { ...copy, later: 3 }]);

    study.close();
    renameSync(personal, `${personal}-old`);
    const empty = create({ startOver: true });
    const { status, apart, ahead: most } = backUp().main;
    assert.deepEqual([status, apart, most?.missing, most?.later], ["nothing-recorded", 3, 8, 0]);
    record(empty, 1, task("physics.read", "skipped"));
    const { apart: all, ahead: still } = backUp().main;
    assert.deepEqual([all, still?.missing, still?.later], [3, 8, 1]);
  });

  it("are not told again once the person says to know, whatever is recorded, until something else is lost", async (t) => {
    const { study, backUp, told, keep, clock, personal, older, create, dataDirectory } = await replaced(t);
    assert.equal(keepStudy({ dataDirectory }, () => false), false);
    assert.ok(told());
    assert.ok(keep());
    assert.equal(told(), null);
    for (const number of [8, 9]) record(study, number, task("physics.read", "completed"));
    clock.now += day;
    const { main } = backUp();
    assert.deepEqual([main.status, main.apart, main.ahead], ["made", 1, null]);
    // The older one takes its place once more: now it is other changes that were lost.
    study.close();
    writeFileSync(personal, older);
    assert.deepEqual([told()?.missing, told()?.changes], [2, 7]);
    assert.equal(told()?.time, new Date(clock.now).toISOString());
    // One that is older still lacks more than what the person said to know, also of the first copy.
    assert.ok(keepStudy({ dataDirectory }, ({ name }) => name === told()?.file));
    assert.equal(told(), null);
    renameSync(personal, `${personal}-old`);
    create({ startOver: true });
    assert.equal(told()?.missing, 7);
  });

  it("are told again if the study had them back and they are lost another time", async (t) => {
    const { study, backUp, told, keep, clock, personal, older, copies, folder } = await replaced(t);
    assert.ok(keep());
    study.close();
    writeFileSync(personal, readFileSync(join(folder, copies().at(-1) ?? "")));
    clock.now += day;
    assert.equal(backUp().main.status, "unchanged");
    writeFileSync(personal, older);
    assert.equal(told()?.missing, 2);
  });

  it("are told again if the answer cannot be read", async (t) => {
    const { told, keep, dataDirectory } = await replaced(t);
    assert.ok(keep());
    writeFileSync(join(dataDirectory, "known-branches.json"), "{");
    assert.equal(told()?.missing, 2);
    assert.ok(keep());
    assert.equal(told(), null);
  });
});
