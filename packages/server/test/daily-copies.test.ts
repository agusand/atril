import assert from "node:assert/strict";
import childProcess, { type ForkOptions } from "node:child_process";
import { existsSync, readdirSync, renameSync, writeFileSync } from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, it, type TestContext } from "node:test";
import { setTimeout } from "node:timers/promises";
import { DailyCopies, type DailyCopiesOptions } from "../src/daily-copies.ts";
import type { Study } from "../src/index.ts";
import { backupsAnswer } from "../src/protocol.ts";
import { day } from "./copies.ts";
import { record, task, workspace, type Workspace } from "./fixtures.ts";

/** Waits for something that another process does. If it never happens, the test runner stops it. */
async function until(isDone: () => boolean): Promise<void> {
  while (!isDone()) await setTimeout(10);
}

async function begin(place: Workspace, more: Partial<DailyCopiesOptions> = {}): Promise<{ study: Study; copies: DailyCopies }> {
  const study = place.create();
  await study.content.refresh();
  const copies = await DailyCopies.start({ dataDirectory: place.dataDirectory, now: () => place.clock.now, log: () => undefined, ...more });
  place.beforeDeleting(() => copies.stop());
  return { study, copies };
}

/** Makes the copies with another program instead of the real one, until the test ends. */
function replaceProcess(t: TestContext, place: Workspace, program: string, more: ForkOptions = {}): ForkOptions[] {
  const file = join(place.dataDirectory, "..", "other.mjs");
  writeFileSync(file, program);
  const asked: ForkOptions[] = [];
  const { fork } = childProcess;
  const replaced = t.mock.method(childProcess, "fork", (_file: string, args: string[], options: ForkOptions) => {
    asked.push(options);
    return fork(file, args, { ...options, ...more });
  });
  syncBuiltinESMExports();
  t.after(() => {
    replaced.mock.restore();
    syncBuiltinESMExports();
  });
  return asked;
}

describe("daily copies", { timeout: 60_000 }, () => {
  it("makes a copy when it starts and then each day while it runs, and says when one fails", async (t) => {
    t.mock.timers.enable({ apis: ["setInterval"] });
    const place = workspace(t);
    const second = join(place.dataDirectory, "..", "second");
    const log: string[] = [];
    const { study, copies: daily } = await begin(place, { second, log: (line) => log.push(line) });
    /** The copies are made in another process. While one is being made, another is not begun, so the timer goes on until it is done. */
    const pass = async (hours: number, isDone: () => boolean = () => true) => {
      for (let hour = 0; hour < hours; hour += 1) {
        place.clock.now += day / 24;
        t.mock.timers.tick(day / 24);
      }
      await until(() => {
        if (isDone()) return true;
        t.mock.timers.tick(day / 24);
        return false;
      });
    };
    const copies = () => (existsSync(second) ? readdirSync(second).filter((name) => name.endsWith(".db")).length : 0);
    const state = () => backupsAnswer.parse(daily.state());
    record(study, 1, task("physics.read", "completed"));
    await pass(23);
    assert.equal(copies(), 0);
    await pass(1, () => copies() === 1);
    record(study, 2, task("physics.read", "pending"));
    await pass(24, () => copies() === 2 && daily.state().second?.last === new Date(place.clock.now).toISOString());
    assert.deepEqual(state().second, {
      folder: second, last: new Date(place.clock.now).toISOString(), copies: 2, sameVolume: true, failure: null, notDeleted: 0, apart: 0,
      ahead: null, newer: [],
    });

    renameSync(second, `${second}-gone`);
    writeFileSync(second, "not a folder");
    record(study, 3, task("physics.read", "completed"));
    await pass(24, () => daily.state().second?.failure === "copy-failed");
    const { main, lastTry } = state();
    assert.deepEqual([main.copies, main.failure], [3, null]);

    // While the other disk is not there only that folder is tried, without reading the study again (N5).
    const damaged = new DatabaseSync(join(place.dataDirectory, "personal.db"));
    damaged.exec("UPDATE title SET title = title || '!'");
    const tries = () => log.filter((line) => line.startsWith("The second copy failed")).length;
    const before = tries();
    await pass(1, () => tries() > before);
    assert.equal(state().main.failure, null);
    assert.equal(state().lastTry, lastTry);
    damaged.exec("UPDATE title SET title = rtrim(title, '!')");
    damaged.close();
    // The other disk is back: it does not wait for the next day.
    renameSync(second, `${second}-file`);
    await pass(1, () => copies() === 1);
    await pass(0, () => daily.state().second?.failure === null);
  });

  it("goes on making copies when the clock was ahead and is corrected (F2)", async (t) => {
    t.mock.timers.enable({ apis: ["setInterval"] });
    const place = workspace(t);
    place.clock.now += 400 * day;
    const { study, copies: daily } = await begin(place);
    place.clock.now -= 400 * day;
    record(study, 1, task("physics.read", "completed"));
    t.mock.timers.tick(day / 24);
    await until(() => daily.state().main.copies === 1);
    assert.equal(daily.state().lastTry, new Date(place.clock.now).toISOString());
  });

  it("goes on when a daily copy fails for any reason, and says so (F3)", async (t) => {
    t.mock.timers.enable({ apis: ["setInterval"] });
    const place = workspace(t);
    const { study, copies: daily } = await begin(place);
    record(study, 1, task("physics.read", "completed"));
    writeFileSync(join(place.dataDirectory, "backups"), "not a folder");
    place.clock.now += day;
    t.mock.timers.tick(day / 24);
    await until(() => daily.state().main.failure === "copy-failed");
    renameSync(join(place.dataDirectory, "backups"), join(place.dataDirectory, "file"));
    const other = new DatabaseSync(join(place.dataDirectory, "personal.db"));
    other.exec("UPDATE change SET field = 'activitz'");
    other.close();
    t.mock.timers.tick(day / 24);
    await until(() => daily.state().main.failure === "damaged");
  });

  it("take an answer that they do not understand as a failure, for example of a newer version", async (t) => {
    const place = workspace(t);
    replaceProcess(t, place, 'process.send({ status: "tried", other: true }, () => process.disconnect());');
    const { copies } = await begin(place);
    assert.equal(copies.state().main.failure, "failed");
  });

  it("end a process that hangs after an hour, and take it as a failure", async (t) => {
    const place = workspace(t);
    const asked = replaceProcess(t, place, "setInterval(() => undefined, 1000);", { timeout: 300 });
    const { copies } = await begin(place);
    assert.equal(copies.state().main.failure, "failed");
    assert.deepEqual(asked.map(({ timeout }) => timeout), [day / 24]);
  });
});
