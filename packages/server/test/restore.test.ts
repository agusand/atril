import assert from "node:assert/strict";
import fs, { chmodSync, existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { basename, dirname, join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, it, type TestContext } from "node:test";
import { createStudy, holdData, keepStudy, openStudy, planRecovery, restoreBackup, StorageError } from "../src/index.ts";
import { changeLetter, chapter, day, NOW, studied, text } from "./copies.ts";
import { RECEIVED, record, shown, task, workspace } from "./fixtures.ts";

const heldByAnother = (code: string) => Object.assign(new Error(code), { code, syscall: "test" });

/** Replaces a function of the file system during some work, also for the modules that already imported it. */
function whileFailing(t: TestContext, name: "renameSync" | "rmSync", instead: (from: string, to: string) => void, work: () => void): void {
  const replaced = t.mock.method(fs, name, instead);
  syncBuiltinESMExports();
  try {
    work();
  } finally {
    replaced.mock.restore();
    syncBuiltinESMExports();
  }
}

describe("restoring", () => {
  it("into an empty folder gives the same study, and it goes on", async (t) => {
    const { study, backUp, copy } = await studied(t);
    backUp();
    const clean = workspace(t);
    const target = join(clean.dataDirectory, "new", "place");
    assert.deepEqual(restoreBackup({ file: copy(), dataDirectory: target, now: () => RECEIVED }), { changes: 5, kept: [], later: null });
    assert.deepEqual(readdirSync(target).sort(), ["in-use.lock", "personal.db"]);

    restoreBackup({ file: copy(), dataDirectory: clean.dataDirectory, now: () => RECEIVED });
    const restored = clean.open();
    await restored.content.refresh();
    assert.deepEqual(restored.history(), study.history());
    assert.deepEqual(shown(restored, "physics", chapter), shown(study, "physics", chapter));
    record(restored, 6, task("physics.read", "pending"));
  });

  it("does not replace anything without confirmation, and then keeps what was there", async (t) => {
    const { study, backUp, copy, dataDirectory, open } = await studied(t);
    backUp();
    const file = copy();
    record(study, 6, task("physics.read", "pending"));
    study.close();
    const personal = join(dataDirectory, "personal.db");
    const before = readFileSync(personal);
    assert.throws(() => restoreBackup({ file, dataDirectory, now: () => RECEIVED }), { code: "already-exists", message: /replace/ });
    assert.deepEqual(readFileSync(personal), before);
    const { kept, later } = restoreBackup({ file, dataDirectory, replace: true, now: () => RECEIVED });
    assert.equal(later, 1);
    assert.deepEqual(kept, [`replaced-${NOW}-personal.db`]);
    assert.deepEqual(readFileSync(join(dataDirectory, kept[0] ?? "")), before);
    assert.equal(open().history().length, 5);
  });

  it("puts aside a journal that would change the restored database", async (t) => {
    const { backUp, copy } = await studied(t);
    backUp();
    const { dataDirectory } = workspace(t);
    writeFileSync(join(dataDirectory, "personal.db-journal"), "what is left");
    const { kept } = restoreBackup({ file: copy(), dataDirectory, now: () => RECEIVED });
    assert.deepEqual(kept, [`replaced-${NOW}-personal.db-journal`]);
    assert.equal(readFileSync(join(dataDirectory, kept[0] ?? ""), "utf8"), "what is left");
  });

  it("leaves everything as it was when the journal cannot be put aside", async (t) => {
    const { study, backUp, copy, dataDirectory } = await studied(t);
    backUp();
    study.close();
    const at = (name: string) => join(dataDirectory, name);
    // SQLite applies or deletes a journal when it opens the database, unless its first byte is zero.
    const contents = { "personal.db": "this is not a database", "personal.db-journal": "\0what is left", [`replaced-${NOW}-personal.db-journal`]: "from before" };
    for (const [name, content] of Object.entries(contents)) writeFileSync(at(name), content);
    const before = readdirSync(dataDirectory).sort();
    assert.throws(() => restoreBackup({ file: copy(), dataDirectory, replace: true, now: () => RECEIVED }), { code: "already-exists", message: /personal\.db-journal/ });
    for (const [name, content] of Object.entries(contents)) assert.equal(readFileSync(at(name), "utf8"), content);
    assert.deepEqual(readdirSync(dataDirectory).filter((name) => name !== "in-use.lock").sort(), before);
  });

  it("works with a copy that is only to read, and the study can be written", async (t) => {
    const { backUp, copy } = await studied(t);
    backUp();
    const { dataDirectory, open } = workspace(t);
    const file = copy();
    chmodSync(file, 0o444);
    try {
      restoreBackup({ file, dataDirectory, now: () => RECEIVED });
      const restored = open();
      await restored.content.refresh();
      record(restored, 6, task("physics.read", "pending"));
      assert.equal(restored.history().length, 6);
    } finally {
      chmodSync(file, 0o644);
    }
  });

  it("can be repeated when it was interrupted, and until then says so (F7)", async (t) => {
    const { study, backUp, copy, dataDirectory, create, open } = await studied(t);
    backUp();
    study.close();
    const aside = `replaced-${NOW}-personal.db`;
    renameSync(join(dataDirectory, "personal.db"), join(dataDirectory, aside));
    writeFileSync(join(dataDirectory, "restoring.partial"), "half");
    assert.throws(open, { code: "restore-interrupted", message: new RegExp(`Do it again.*${aside}`) });
    // Even without the copy of the content, it is a sign that there was a study.
    renameSync(join(dataDirectory, "content.db"), join(dataDirectory, "content-aside"));
    assert.throws(create, { code: "lost-database", message: new RegExp(aside) });
    assert.deepEqual(restoreBackup({ file: copy(), dataDirectory, now: () => RECEIVED }), { changes: 5, kept: [], later: null });
    assert.equal(open().history().length, 5);
    assert.deepEqual(readdirSync(dataDirectory).filter((name) => /partial|replaced/.test(name)), [aside]);
  });

  it("still says that one was interrupted when doing it again fails, until one ends", async (t) => {
    const { study, backUp, copy, dataDirectory, open } = await studied(t);
    backUp();
    study.close();
    const at = (name: string) => join(dataDirectory, name);
    renameSync(at("personal.db"), at(`replaced-${NOW}-personal.db`));
    writeFileSync(at("restoring.partial"), "half");
    writeFileSync(at("personal.db-journal"), "what is left");
    writeFileSync(at(`replaced-${NOW}-personal.db-journal`), "from before");
    const again = (time: number) => restoreBackup({ file: copy(), dataDirectory, now: () => time });
    for (let time = 0; time < 2; time += 1) {
      assert.throws(() => again(RECEIVED), { code: "already-exists" });
      assert.throws(open, { code: "restore-interrupted" });
    }
    again(RECEIVED + 1);
    assert.ok(!existsSync(at("restoring.partial")));
    assert.equal(open().history().length, 5);
  });

  it("can be done again when the one that was interrupted left its file only to read", async (t) => {
    const { backUp, copy } = await studied(t);
    backUp();
    const { dataDirectory, open } = workspace(t);
    const partial = join(dataDirectory, "restoring.partial");
    writeFileSync(partial, "half");
    chmodSync(partial, 0o444);
    assert.throws(open, { code: "restore-interrupted" });
    assert.equal(restoreBackup({ file: copy(), dataDirectory, now: () => RECEIVED }).changes, 5);
    assert.ok(!existsSync(partial));
    assert.equal(open().history().length, 5);
  });

  it("is said to be interrupted when what was put aside cannot be put back", async (t) => {
    const { study, backUp, copy, dataDirectory, open } = await studied(t);
    backUp();
    study.close();
    const { renameSync: rename } = fs;
    let calls = 0;
    whileFailing(t, "renameSync", (from: string, to: string) => {
      calls += 1;
      // The study is put aside, and then another program holds the files.
      if (calls > 1) throw heldByAnother("EPERM");
      rename(from, to);
    }, () => {
      assert.throws(() => restoreBackup({ file: copy(), dataDirectory, replace: true, now: () => RECEIVED }), { code: "copy-failed" });
    });
    assert.equal(calls, 3);
    assert.throws(open, { code: "restore-interrupted", message: new RegExp(`Do it again.*replaced-${NOW}-personal\\.db`) });
    assert.equal(restoreBackup({ file: copy(), dataDirectory, now: () => RECEIVED + 1 }).changes, 5);
    assert.equal(open().history().length, 5);
  });

  it("says why it failed also when what it left cannot be deleted", async (t) => {
    const { study, backUp, copy, dataDirectory, open } = await studied(t);
    backUp();
    study.close();
    whileFailing(t, "renameSync", () => { throw heldByAnother("EPERM"); }, () => whileFailing(t, "rmSync", () => { throw heldByAnother("EBUSY"); }, () => {
      assert.throws(() => restoreBackup({ file: copy(), dataDirectory, replace: true, now: () => RECEIVED }), {
        name: "StorageError", code: "copy-failed", message: /EPERM/,
      });
    }));
    assert.ok(existsSync(join(dataDirectory, "restoring.partial")));
    assert.equal(open().history().length, 5);
    assert.ok(!existsSync(join(dataDirectory, "restoring.partial")));
  });

  it("does not leave the sign of an interrupted one when the first one fails in a clean folder", async (t) => {
    const { backUp, copy } = await studied(t);
    backUp();
    const { dataDirectory, open } = workspace(t);
    writeFileSync(join(dataDirectory, "personal.db-journal"), "what is left");
    writeFileSync(join(dataDirectory, `replaced-${NOW}-personal.db-journal`), "from before");
    assert.throws(() => restoreBackup({ file: copy(), dataDirectory, now: () => RECEIVED }), { code: "already-exists" });
    assert.throws(open, { code: "missing-database" });
  });

  it("is not looked for in a data folder that is a file, which fails as a storage error", (t) => {
    const { dataDirectory, contentDirectory } = workspace(t);
    const file = join(dataDirectory, "file");
    writeFileSync(file, "");
    assert.throws(() => openStudy({ dataDirectory: file, contentDirectory }), { name: "StorageError", code: "missing-database" });
    assert.throws(() => createStudy({ dataDirectory: file, contentDirectory }), { name: "StorageError", code: "cannot-open" });
  });

  it("does not say months later that one was interrupted, if the study was opened well since then (R4)", async (t) => {
    const { study, dataDirectory, open, create } = await studied(t);
    study.close();
    const [personal, partial] = [join(dataDirectory, "personal.db"), join(dataDirectory, "restoring.partial")];
    const starts = [open, () => { renameSync(personal, join(dataDirectory, "first")); return create({ startOver: true }); }];
    for (const [index, start] of starts.entries()) {
      writeFileSync(partial, "half");
      start().close();
      assert.ok(!existsSync(partial));
      if (index === 0) continue;
      renameSync(personal, join(dataDirectory, "lost"));
      assert.throws(open, { code: "missing-database" });
    }
  });

  it("does not say that one was interrupted when it ended and the study was lost later (N2)", async (t) => {
    const { study, backUp, copy, dataDirectory, open } = await studied(t);
    backUp();
    study.close();
    const { kept: [aside = ""] } = restoreBackup({ file: copy(), dataDirectory, replace: true, now: () => RECEIVED });
    const again = open();
    record(again, 6, task("physics.read", "pending"));
    again.close();
    renameSync(join(dataDirectory, "personal.db"), join(dataDirectory, "lost"));
    assert.throws(open, (error: unknown) => {
      assert.ok(error instanceof StorageError);
      assert.equal(error.code, "missing-database");
      assert.match(error.message, new RegExp(`${aside}.*does not have what was recorded after`));
      assert.doesNotMatch(error.message, /interrupted|do it again|Nothing was lost/i);
      return true;
    });
  });

  it("is not begun over in silence when it was interrupted in a clean folder", (t) => {
    const { dataDirectory, create } = workspace(t);
    writeFileSync(join(dataDirectory, "restoring.partial"), "half");
    assert.throws(create, { code: "lost-database", message: /restoring\.partial/ });
  });

  it("refuses a file that is not a good backup, or a study in use, and changes nothing", async (t) => {
    const { study, backUp, copy, dataDirectory, folder } = await studied(t);
    backUp();
    const clean = workspace(t).dataDirectory;
    const restore = (file: string, to = clean) => () => restoreBackup({ file, dataDirectory: to, replace: true, now: () => RECEIVED });
    const release = holdData(clean);
    assert.throws(restore(copy()), { code: "in-use", message: /in use/ });
    release();
    assert.throws(restore(join(dataDirectory, "content.db")), { code: "wrong-database", message: /content\.db/ });
    assert.throws(restore(join(folder, "other.db")), { code: "missing-database", message: /other\.db/ });
    const newer = join(clean, "newer.db");
    writeFileSync(newer, readFileSync(copy()));
    const database = new DatabaseSync(newer);
    database.exec("PRAGMA user_version = 99");
    database.close();
    assert.throws(restore(newer), { code: "newer-database" });
    const nothing = join(clean, "nothing.db");
    writeFileSync(nothing, "");
    assert.throws(restore(nothing), { code: "missing-database", message: /nothing\.db is empty/ });
    assert.throws(restore(folder), { code: "missing-database", message: /is not a file/ });
    changeLetter(copy(), "# ¿Por qu");
    assert.throws(restore(copy(), dataDirectory), { code: "damaged", message: /another copy/ });
    assert.ok(!existsSync(join(clean, "personal.db")));
    assert.equal(study.history().length, 5);
  });
});

describe("planning a recovery", () => {
  it("chooses the good copy with more changes of the same history, in both folders, and says what would be missing", async (t) => {
    const { study, backUp, copy, clock, dataDirectory } = await studied(t);
    const second = join(dataDirectory, "..", "second");
    backUp(second);
    const first = copy();
    clock.now += day;
    record(study, 6, task("physics.read", "pending"));
    backUp(second);
    const newest = copy();
    record(study, 7, task("physics.read", "skipped"));
    study.close();
    assert.deepEqual(planRecovery({ dataDirectory, second }), { status: "not-needed", known: 0, newer: [] });
    const personal = join(dataDirectory, "personal.db");
    changeLetter(personal, "# ¿Por qu");
    const time = new Date(clock.now).toISOString();
    assert.deepEqual(planRecovery({ dataDirectory }), { status: "ready", copy: { file: newest, time, changes: 6, missing: 0, later: 1 }, damaged: [], newer: [] });
    changeLetter(newest, "# ¿Por qu");
    const other = join(second, basename(newest));
    assert.deepEqual(planRecovery({ dataDirectory, second }), { status: "ready", copy: { file: other, time, changes: 6, missing: 0, later: 1 }, damaged: [newest], newer: [] });
    assert.deepEqual(planRecovery({ dataDirectory }), {
      status: "ready", copy: { file: first, time: new Date(RECEIVED).toISOString(), changes: 5, missing: 0, later: 2 }, damaged: [newest], newer: [],
    });
    changeLetter(first, "# ¿Por qu");
    assert.deepEqual(planRecovery({ dataDirectory }), { status: "no-copy", damaged: [newest, first], newer: [] });
    renameSync(personal, `${personal}-gone`);
    assert.deepEqual(planRecovery({ dataDirectory, second }), { status: "ready", copy: { file: other, time, changes: 6, missing: null, later: null }, damaged: [newest], newer: [] });
  });

  it("finds the copy when the study opens but its journal cannot be read", async (t) => {
    const { study, backUp, copy, dataDirectory } = await studied(t);
    backUp();
    study.close();
    const personal = join(dataDirectory, "personal.db");
    const database = new DatabaseSync(personal, { readOnly: true });
    const page = Number(database.prepare("SELECT rootpage FROM sqlite_master WHERE name = 'change'").get()?.["rootpage"]);
    const size = Number(database.prepare("PRAGMA page_size").get()?.["page_size"]);
    database.close();
    writeFileSync(personal, readFileSync(personal).fill(0, (page - 1) * size, page * size));
    assert.deepEqual(planRecovery({ dataDirectory }), {
      status: "ready", copy: { file: copy(), time: new Date(RECEIVED).toISOString(), changes: 5, missing: null, later: null }, damaged: [], newer: [],
    });
  });

  it("offers nothing in the place of a study that is newer than this version or is busy", async (t) => {
    const { study, backUp, dataDirectory } = await studied(t);
    backUp();
    study.close();
    const database = new DatabaseSync(join(dataDirectory, "personal.db"));
    try {
      database.exec("BEGIN EXCLUSIVE");
      assert.throws(() => planRecovery({ dataDirectory }), { code: "locked" });
      database.exec("ROLLBACK; PRAGMA user_version = 99");
      assert.throws(() => planRecovery({ dataDirectory }), { code: "newer-database", message: /Update the application/ });
    } finally {
      database.close();
    }
  });

  it("offers nothing in the place of a study that there is no permission to open", { skip: process.platform === "win32" }, async (t) => {
    const { study, backUp, dataDirectory } = await studied(t);
    backUp();
    study.close();
    const personal = join(dataDirectory, "personal.db");
    chmodSync(personal, 0o000);
    try {
      assert.throws(() => planRecovery({ dataDirectory }), { code: "cannot-open" });
    } finally {
      chmodSync(personal, 0o644);
    }
  });

  it("names the copies that cannot even be opened", async (t) => {
    const { study, backUp, copy, clock, dataDirectory } = await studied(t);
    backUp();
    const older = copy();
    clock.now += day;
    record(study, 6, task("physics.read", "pending"));
    backUp();
    study.close();
    const newest = copy();
    writeFileSync(newest, "this is not a database");
    renameSync(join(dataDirectory, "personal.db"), join(dataDirectory, "gone"));
    const plan = planRecovery({ dataDirectory });
    assert.ok(plan.status === "ready");
    assert.deepEqual([plan.copy.file, plan.damaged], [older, [newest]]);
  });

  it("does not take a longer copy of another study, and takes one that goes on from this one", async (t) => {
    const { study, backUp, copy, clock, dataDirectory, create } = await studied(t);
    backUp();
    study.close();
    const personal = join(dataDirectory, "personal.db");
    renameSync(personal, `${personal}-gone`);
    const again = create({ startOver: true });
    record(again, 1, { ...text, value: { ...text.value, text: "otro" } });
    clock.now -= day;
    backUp();
    const [mine] = readdirSync(join(dataDirectory, "backups")).filter((name) => name.endsWith(".db"));
    const older = readFileSync(join(dataDirectory, "backups", mine ?? ""));
    record(again, 2, task("physics.read", "pending"));
    clock.now -= day;
    backUp();
    again.close();
    changeLetter(personal, "otr");
    const plan = planRecovery({ dataDirectory });
    assert.ok(plan.status === "ready" && plan.copy.changes === 2 && plan.copy.file !== copy());
    writeFileSync(personal, older);
    const behind = planRecovery({ dataDirectory });
    assert.ok(behind.status === "ready" && behind.copy.changes === 2 && behind.copy.missing === 1 && behind.copy.later === 0);
  });
});

describe("planning a recovery when the study went another way (R1, R2)", () => {
  /** A study of 7 changes with a copy, whose place an older one of 5 takes. Then something is recorded. */
  async function diverged(t: TestContext) {
    const place = await studied(t);
    const { study, backUp, copy, clock, dataDirectory, open } = place;
    backUp();
    const older = readFileSync(copy());
    for (const number of [6, 7]) record(study, number, task("physics.read", "pending"));
    clock.now += day;
    backUp();
    const long = copy();
    study.close();
    writeFileSync(join(dataDirectory, "personal.db"), older);
    const again = open();
    record(again, 8, { ...text, value: { ...text.value, text: "una duda más" } });
    clock.now += day;
    backUp();
    again.close();
    return { ...place, long, short: copy(), ready: () => {
      const plan = planRecovery({ dataDirectory });
      assert.ok(plan.status === "ready", plan.status);
      return plan.copy;
    } };
  }

  it("offers what was lost and says what each side would lose, until the person knows about it", async (t) => {
    const { dataDirectory, long, short, ready, clock, open } = await diverged(t);
    assert.deepEqual(ready(), { file: long, time: new Date(clock.now - day).toISOString(), changes: 7, missing: 2, later: 1 });
    const { later } = restoreBackup({ file: long, dataDirectory, replace: true, isLossKnown: true, now: () => clock.now });
    assert.equal(later, 1);
    // Who said yes to losing the doubt is not asked about it.
    assert.deepEqual(planRecovery({ dataDirectory }), { status: "not-needed", known: 1, newer: [] });
    restoreBackup({ file: short, dataDirectory, replace: true, now: () => clock.now + 1 });
    assert.equal(open().history().length, 6);
    assert.equal(ready().file, long);
    assert.ok(keepStudy({ dataDirectory }, ({ name }) => name === basename(long)));
    assert.deepEqual(planRecovery({ dataDirectory }), { status: "not-needed", known: 1, newer: [] });
  });

  it("prefers the copy with more of a damaged study, and never offers an older one of a sound study", async (t) => {
    const { dataDirectory, long, short, ready } = await diverged(t);
    changeLetter(long, "# ¿Por qu");
    assert.deepEqual(planRecovery({ dataDirectory }), { status: "no-copy", damaged: [long], newer: [] });
    changeLetter(join(dataDirectory, "personal.db"), "una duda m");
    assert.deepEqual([ready().file, ready().later], [short, 0]);
  });

  it("compares the copies by their history and not by their date when the study is gone (R2)", async (t) => {
    const { study, backUp, copies, folder, clock, dataDirectory } = await studied(t);
    backUp();
    clock.now -= 300 * day;
    record(study, 6, { ...task("physics.read", "pending"), occurredAt: clock.now });
    backUp();
    study.close();
    const personal = join(dataDirectory, "personal.db");
    renameSync(personal, `${personal}-gone`);
    const plan = planRecovery({ dataDirectory });
    assert.ok(plan.status === "ready");
    assert.deepEqual([plan.copy.file, plan.copy.changes], [join(folder, copies()[0] ?? ""), 6]);
  });

  it("no longer takes as left behind what a restore brought back", async (t) => {
    const { dataDirectory, long, short, ready, clock } = await diverged(t);
    const keep = () => assert.ok(keepStudy({ dataDirectory }, ({ name }) => name === basename(long)));
    const restore = (file: string, after: number) => restoreBackup({ file, dataDirectory, replace: true, now: () => clock.now + after });
    keep();
    restore(long, 0);
    restore(short, 1);
    assert.equal(ready().file, long);
    keep();
    restore(long, 2);
    renameSync(join(dataDirectory, "personal.db"), join(dataDirectory, "gone"));
    assert.deepEqual([ready().file, ready().changes], [long, 7]);
  });

  it("leaves for the end the longer one that the person left behind on purpose, when the study is gone", async (t) => {
    const { dataDirectory, long, short, ready } = await diverged(t);
    assert.ok(keepStudy({ dataDirectory }, ({ name }) => name === basename(long)));
    const personal = join(dataDirectory, "personal.db");
    renameSync(personal, `${personal}-gone`);
    assert.deepEqual([ready().file, ready().missing], [short, null]);
    changeLetter(short, "una duda m");
    assert.equal(ready().file, join(dirname(short), `personal-${new Date(RECEIVED).toISOString().replace(/[:.]/g, "-")}.db`));
  });
});

describe("copies after restoring an older one", () => {
  it("says how many have something that the study does not have", async (t) => {
    const { study, backUp, copy, dataDirectory, clock, open } = await studied(t);
    backUp();
    const first = copy();
    clock.now += day;
    record(study, 6, task("physics.read", "pending"));
    backUp();
    study.close();
    restoreBackup({ file: first, dataDirectory, replace: true, now: () => clock.now });
    clock.now += day;
    record(open(), 7, task("physics.read", "skipped"));
    const { main } = backUp();
    assert.ok(main.status === "made");
    assert.equal(main.apart, 1);
  });
});
