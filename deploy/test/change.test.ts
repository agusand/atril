import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it, type TestContext } from "node:test";
import { changeRelease, stop } from "../src/change.ts";
import { ask } from "../src/control.ts";
import { readReleases } from "../src/home.ts";
import { copyStudy } from "../src/service.ts";
import { activate, place, pretend, served, until, type Pretended } from "./fixtures.ts";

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
  });

  for (const [what, next] of [["cannot start", { falls: { code: 1, says } }], ["starts and serves something else", { serves: "other" }]] as const) {
    it(`goes back by itself when the new one ${what}`, async (t) => {
      const { home, url, start, before } = await installed(t, { next });
      const changed = await changeRelease(home, { to: "new", start, patienceMs: 3000 });
      assert.equal(changed.status, "returned");
      assert.ok("problem" in changed && changed.problem !== "");
      assert.equal(await served(url), "old");
      assert.deepEqual(readReleases(home), before);
    });
  }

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
    assert.equal(copyStudy(home, "one", { dataDirectory: data, port: 1, publicAddress: null, second: null }), null);
  });

  it("says whether there was something to stop", async (t) => {
    const { home, url } = await installed(t, {});
    assert.equal(await stop(home), true);
    assert.equal(await served(url), undefined);
    assert.equal(await stop(home), false);
  });
});
