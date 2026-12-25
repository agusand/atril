import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe } from "node:test";
import { assemble, changedParts, discardOld, sourcesOf } from "../src/assemble.ts";
import { changeRelease, stop } from "../src/change.ts";
import { readConfig } from "../src/config.ts";
import { filesOf, NEVER_SENT } from "../src/github/connection.ts";
import { folderOf, readRelease, readReleases, releasesIn, writeJson } from "../src/home.ts";
import { createStudy, rehearse } from "../src/rehearse.ts";
import { noteContent } from "../src/installed-contents.ts";
import { inSpanish } from "../src/spanish.ts";
import { activate, place, pretend, repository, served } from "./fixtures.ts";
import { it } from "./it.ts";

const english = /\b(?:the|study|copy|changes|nothing|write|restored)\b/i;

describe("a release", () => {
  it("has all that it needs, runs with the real service, and what recovering says is in Spanish", async (t) => {
    const { home, data, url, start } = await place(t);
    const web = join(home.folder, "..", "web");
    mkdirSync(join(web, "assets"), { recursive: true });
    writeFileSync(join(web, "index.html"), '<script type="module" src="/assets/index-1.js"></script>');
    writeFileSync(join(web, "assets", "index-1.js"), "1");
    const release = async (day: number) => (await assemble(home, { repository, web, now: new Date(Date.UTC(2027, 0, day)), tested: {} }, t.signal)).id;
    const id = await release(15);
    const folder = folderOf(home, id);
    assert.deepEqual(readRelease(folder)?.sources, sourcesOf(repository));
    assert.ok(existsSync(join(folder, "packages/tutor/src/engine/tutor-prompt.md")), "Without its instructions the tutor does not start.");
    const packages = readdirSync(join(folder, "node_modules"));
    assert.ok(packages.includes("hono") && existsSync(join(folder, "node_modules/zod/LICENSE")) && !existsSync(join(folder, "node_modules/zod/src/index.ts")) && !packages.includes("vite") && !packages.includes("typescript"));
    assert.equal(realpathSync(join(folder, "node_modules", "academic-content")), realpathSync(join(folder, "packages", "academic-content")));

    const config = readConfig(home);
    assert.ok(config);
    await rehearse(home, config, id, null, t.signal);
    assert.ok(!existsSync(home.rehearsal) && !existsSync(data));
    await createStudy(home, config, id, t.signal);
    assert.deepEqual(await changeRelease(home, { to: id, start }), { status: "changed" });
    assert.equal(await served(url), id);
    // What was compiled is kept with the release, so that running it does not need the compiler.
    assert.ok(readdirSync(join(folder, "cache")).length > 0);

    await noteContent(data, { release: id, folder, commit: "a".repeat(40), now: new Date(0) });
    await noteContent(data, { release: "other", folder, commit: "b".repeat(40), now: new Date(1) });
    const { contentFingerprint } = await (await fetch(`${url}api/1/content`)).json() as { contentFingerprint: string };
    assert.deepEqual(readFileSync(join(data, "installed-contents.jsonl"), "utf8").trimEnd().split("\n").map((line): unknown => JSON.parse(line)), [
      { installedAt: "1970-01-01T00:00:00.000Z", contentFingerprint, commit: "a".repeat(40), release: id },
      { installedAt: "1970-01-01T00:00:00.001Z", contentFingerprint, commit: "b".repeat(40), release: "other" },
    ]);

    const outside = async () => (await (await fetch(`${url}api/1/backups`)).json() as { outside: unknown }).outside;
    assert.equal(await outside(), null);
    const time = "2027-01-15T08:01:40.000Z";
    writeJson(filesOf(home).state, { ...NEVER_SENT, lastWell: time, lastTry: time, sent: { name: "personal-2027-01-15T08-01-40-000Z.db", time, changes: 3 } });
    assert.deepEqual(await outside(), { last: { time, changes: 3 }, foundAt: time, lastTry: time, hasFailed: false, isPublic: false });

    const stored = await fetch(`${url}api/1/changes`, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({
        changeId: crypto.randomUUID(), deviceId: crypto.randomUUID(), occurredAt: Date.now(),
        field: "activity", reference: "activity:variational.hamilton-principle", value: { status: "completed" },
      }),
    });
    assert.equal(stored.status, 201, await stored.text());

    const next = await release(16);
    assert.deepEqual(await changeRelease(home, { to: next, start }), { status: "changed" });
    const copy = readReleases(home)?.copyBefore ?? "";
    assert.ok(existsSync(copy));
    await rehearse(home, config, next, copy, t.signal);
    assert.ok(!existsSync(home.rehearsal));

    await stop(home);
    const recover = (input: string) => {
      const { stdout, stderr } = spawnSync(process.execPath, [join(folder, "packages/server/src/cli.ts"), "recover", "--data", data], { encoding: "utf8", input });
      return inSpanish(stdout + stderr);
    };
    const sound = recover("");
    writeFileSync(join(data, "personal.db"), "damaged");
    for (const said of [sound, recover(""), recover("yes\n")]) {
      assert.notEqual(said, "");
      assert.doesNotMatch(said.replaceAll(data, ""), english);
    }
    assert.match(recover(""), /tiene todo/);
  });

  it("is discarded when it is old or half done, and never the ones in use", async (t) => {
    const { home } = await place(t);
    for (const id of ["1", "2", "3", "4", "5"]) pretend(home, id);
    mkdirSync(folderOf(home, "6"));
    activate(home, "2", "1");
    discardOld(home);
    assert.deepEqual(releasesIn(home), ["5", "2", "1"]);
  });

  it("tests only what changed, and everything when it is not known", () => {
    assert.deepEqual(changedParts({ server: "a", web: "b" }, { server: "a", web: "c" }), ["web"]);
    assert.deepEqual(changedParts({ server: "a", web: "b" }, undefined), ["server", "web"]);
    assert.deepEqual(changedParts({ server: "a" }, { server: "a" }), []);
  });

  it("is not used when it does not start with a copy of the study, and leaves no copy behind", async (t) => {
    const { home } = await place(t);
    pretend(home, "bad", { falls: { code: 1, says: "personal.db is damaged: row 1." } });
    const config = readConfig(home);
    assert.ok(config);
    await assert.rejects(rehearse(home, config, "bad", null, t.signal), /dañado/);
    pretend(home, "other", { cannotRead: true });
    await assert.rejects(rehearse(home, config, "other", null, t.signal), /no puede leer/);
    assert.ok(!existsSync(home.rehearsal));
    // Nobody sends the copies of a rehearsal, or asks its tutor.
    assert.doesNotMatch(readFileSync(join(home.folder, "calls.txt"), "utf8"), /--outside-copies|--tutor/);
  });
});
