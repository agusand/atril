import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, type TestContext } from "node:test";
import { changeRelease, ensureRunning, stop } from "../src/change.ts";
import { readConfig } from "../src/config.ts";
import { ask } from "../src/control.ts";
import { filesOf } from "../src/github/connection.ts";
import { folderOf, Problem, readReleases, writeJson } from "../src/home.ts";
import { copyStudy } from "../src/service.ts";
import { activate, place, pretend, served, until, type Pretended } from "./fixtures.ts";
import { it } from "./it.ts";

/** An installation with the release "old" running and "new" ready. */
async function installed(t: TestContext, { old, next }: { old?: Pretended; next?: Pretended }) {
  const at = await place(t);
  pretend(at.home, "old", old);
  pretend(at.home, "new", next);
  const before = activate(at.home, "old", "older");
  at.start();
  await until(async () => await served(at.url) === "old");
  return { ...at, before, calls: () => readFileSync(join(at.home.folder, "calls.txt"), "utf8") };
}

const says = "personal.db is damaged: row 1.";

describe("a change of release", () => {
  it("copies the study with the release that was running, and leaves the new one answering", async (t) => {
    const { home, url, start, data, calls } = await installed(t, {});
    assert.deepEqual(await changeRelease(home, { to: "new", start }), { status: "changed" });
    assert.equal(await served(url), "new");
    assert.equal((await ask(home, "status"))?.release, "new");
    assert.deepEqual(readReleases(home), { active: "new", previous: "old", copyBefore: join(data, "backups", "personal-2027-01-15T08-01-40-000Z.db") });
    assert.match(calls(), /old start[^\n]*\nold backup[^\n]*\nnew start/);
    // Also without a connection, so that nothing has to start again when there is one.
    assert.ok(!existsSync(home.github));
    assert.ok(calls().split("\n").find((call) => call.startsWith("new start"))?.includes(` --outside-copies ${filesOf(home).state} --tutor ${join(home.folder, "tutor")}`), calls());
  });

  it("starts each release with its own code, so one from before an option does not get it", async (t) => {
    const { home } = await place(t);
    pretend(home, "old");
    writeFileSync(join(folderOf(home, "old"), "deploy/src/keep-running.ts"), 'console.log("The code of the old one.");');
    activate(home, "old", "new");
    assert.equal(spawnSync(process.execPath, [home.launcher, "supervise"], { encoding: "utf8" }).stdout, "The code of the old one.\n");
  });

  for (const [what, next] of [["cannot start", { falls: { code: 1, says } }], ["starts and serves something else", { serves: "other" }],
    ["answers, but cannot read the study", { cannotRead: true }]] as const) {
    it(`goes back by itself when the new one ${what}`, async (t) => {
      const { home, url, start, before } = await installed(t, { next });
      const changed = await changeRelease(home, { to: "new", start, patienceMs: 3000 });
      assert.equal(changed.status, "returned");
      assert.ok("problem" in changed && changed.problem !== "");
      assert.equal(await served(url), "old");
      assert.deepEqual(readReleases(home), before);
    });
  }

  it("goes back when Windows refuses to start the new one, or the list of errors is damaged", async (t) => {
    const { home, url, start, before } = await installed(t, {});
    writeFileSync(home.errors, "{ broken");
    let refused = false;
    const changed = await changeRelease(home, { to: "new", start: () => {
      if (refused) return start();
      refused = true;
      throw new Problem("Windows no pudo.");
    } });
    assert.deepEqual(changed, { status: "returned", problem: "Windows no pudo." });
    assert.equal(await served(url), "old");
    assert.deepEqual(readReleases(home), before);
  });

  it("starts Atril again when it is there and does not answer, and leaves it when it does", async (t) => {
    const { home, url, start } = await installed(t, {});
    assert.equal(await ensureRunning(home, start), "already");
    void fetch(`${url}hang`).catch(() => undefined);
    await until(async () => await served(url) === undefined);
    assert.equal(await ensureRunning(home, start), "started");
    assert.equal(await served(url), "old");

    // The supervisor waits a minute after a fall. Whoever asks does not.
    await stop(home);
    pretend(home, "old", { falls: { code: 1, says } });
    start();
    await until(async () => (await ask(home, "status"))?.failures === 1);
    await assert.rejects(ensureRunning(home, start), /no arrancó bien/);
    pretend(home, "old");
    assert.equal(await ensureRunning(home, start), "started");
    assert.equal(await served(url), "old");
  });

  it("leaves the new one when what was recorded with it stops the former one from reading the study", async (t) => {
    const { home, start } = await installed(t, { next: { serves: "other" } });
    pretend(home, "old", { falls: { code: 1, says: "C:\\x\\personal.db was written by a newer version of the application: it has something that this one does not know. Update the application. The file was not changed." } });
    const changed = await changeRelease(home, { to: "new", start, patienceMs: 3000 });
    assert.equal(changed.status, "unreadable");
    assert.equal(readReleases(home)?.active, "new");
    assert.equal(readReleases(home)?.previous, "old");
    assert.equal((await ask(home, "status"))?.release, "new");
  });

  it("does not go back to a release that cannot read the study any more", async (t) => {
    const { home, start } = await installed(t, { next: { falls: { code: 1, says }, databaseVersion: 2 } });
    assert.equal((await changeRelease(home, { to: "new", start })).status, "newer-study");
    assert.equal(readReleases(home)?.active, "new");
    assert.equal(readReleases(home)?.previous, "old");
  });

  it("changes nothing when the study cannot be copied", async (t) => {
    const { home, url, start, before, calls } = await installed(t, { old: { backupFails: true } });
    await assert.rejects(changeRelease(home, { to: "new", start }), /dañado/);
    assert.equal(await served(url), "old");
    assert.deepEqual(readReleases(home), before);
    assert.doesNotMatch(calls(), /new start/);
  });

  it("leaves nothing in use when the first one fails", async (t) => {
    const { home, url, start } = await place(t);
    pretend(home, "new", { falls: { code: 1, says } });
    assert.equal((await changeRelease(home, { to: "new", start })).status, "nothing-before");
    assert.ok(!existsSync(home.state));
    assert.equal(await served(url), undefined);
    assert.equal(await ask(home, "status"), undefined);
  });

  it("puts a copy back with the older release before it starts", async (t) => {
    const { home, start, calls } = await installed(t, {});
    assert.equal((await changeRelease(home, { to: "new", start, restore: "C:\\copy.db" })).status, "changed");
    assert.match(calls(), /old backup[^\n]*\nnew restore C:\\copy\.db --data [^\n]*--replace\nnew start/);
  });

  it("puts back the study of before when the older release does not start with its copy", async (t) => {
    const { home, url, start, before, data, calls } = await installed(t, { old: { databaseVersion: 2 }, next: { falls: { code: 1, says } } });
    const already = calls().length;
    assert.equal((await changeRelease(home, { to: "new", start, restore: "C:\\copy.db" })).status, "returned");
    assert.equal(await served(url), "old");
    assert.deepEqual(readReleases(home), before);
    const made = join(data, "backups", "personal-2027-01-15T08-01-40-000Z.db");
    assert.deepEqual(calls().slice(already).trimEnd().split("\n").map((call) => call.replace(/ --(?:unattended|data) .*$/, "")), [
      "old backup", "new restore C:\\copy.db", "new start", `old restore ${made}`, "old start",
    ]);
  });

  it("does not take for its own copy another one that the service warns about", async (t) => {
    const { home, data } = await place(t);
    pretend(home, "one", {
      backupSays: "Copy: nothing is recorded yet.\nAttention: a copy of January 15, 2027, with 6 changes, has 6 that this study does not have.\n" +
        'If you put an older study back on purpose, run this and it is not said again:\n  node "cli.ts" keep personal-2027-01-15T08-01-40-000Z.db',
    });
    assert.equal(await copyStudy(home, "one", { dataDirectory: data, port: 1, publicAddress: null, second: null, startsWithWindows: null }), null);
  });

  for (const [startsWithWindows, after] of [[true, "new"], [false, undefined]] as const) {
    it(`leaves it ${startsWithWindows ? "running when it starts with Windows" : "stopped when it is started by hand"} if it was stopped`, async (t) => {
      const { home, url, start } = await installed(t, {});
      await stop(home);
      writeJson(home.config, { ...readConfig(home), startsWithWindows });
      assert.deepEqual(await changeRelease(home, { to: "new", start }), { status: "changed" });
      assert.equal(readReleases(home)?.active, "new");
      assert.equal(await served(url), after);
    });
  }

  it("says whether there was something to stop", async (t) => {
    const { home, url } = await installed(t, {});
    assert.equal(await stop(home), true);
    assert.equal(await served(url), undefined);
    assert.equal(await stop(home), false);
  });
});
