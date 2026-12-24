import assert from "node:assert/strict";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it, type TestContext } from "node:test";
import { backupsAnswer } from "../src/protocol.ts";
import { base, workspace } from "./fixtures.ts";
import { served } from "./served.ts";

/** As `deploy/` writes it. */
const state = {
  lastWell: "2026-12-24T17:13:20.000Z", lastTry: "2026-12-24T17:13:20.000Z", seen: "personal-2026-12-24T17-12-00-000Z.db",
  sent: { name: "personal-2026-12-24T17-12-00-000Z.db", time: "2026-12-24T17:12:00.000Z", changes: 42 }, apart: 0, problem: null, isPublic: false, warnedAt: null,
};

async function withFile(t: TestContext) {
  const file = join(workspace(t).dataDirectory, "state.json");
  const service = await served(t, base, { outsideFile: file });
  const outside = async () => {
    const answer = await service.get("/api/1/backups");
    assert.equal(answer.status, 200);
    const said = await answer.text();
    return { said, outside: backupsAnswer.parse(JSON.parse(said)).outside };
  };
  return { file, outside, write: (value: unknown) => writeFileSync(file, typeof value === "string" ? value : JSON.stringify(value)), log: service.log };
}

describe("the copy outside of this computer", () => {
  it("is what whoever sends it says, each time that it is asked", async (t) => {
    const { outside, write, file } = await withFile(t);
    write(state);
    const well = { last: { time: state.sent.time, changes: 42 }, foundAt: state.lastWell, lastTry: state.lastTry, hasFailed: false, isPublic: false };
    assert.deepEqual((await outside()).outside, well);
    write({ ...state, lastTry: "2026-12-25T10:00:00.000Z", problem: "No envié. Mirá https://github.com/some-person/atril-copias", isPublic: true });
    const failed = await outside();
    assert.deepEqual(failed.outside, { ...well, lastTry: "2026-12-25T10:00:00.000Z", hasFailed: true, isPublic: true });
    // What it says of the failure can name the account.
    assert.doesNotMatch(failed.said, /some-person|github/i);
    write({ ...state, lastWell: null, sent: null });
    assert.deepEqual((await outside()).outside, { ...well, last: null, foundAt: null });
    rmSync(file);
    assert.equal((await outside()).outside, null);
  });

  it("is not known, and never an error, when nobody says it or it cannot be understood", async (t) => {
    const { get } = await served(t);
    assert.equal(backupsAnswer.parse(await (await get("/api/1/backups")).json()).outside, null);
    const { outside, write, log } = await withFile(t);
    for (const value of ["", "{", "null", "[]", { ...state, sent: 3 }, { ...state, isPublic: "no" }, { ...state, sent: { ...state.sent, time: "some-person" } }, {}]) {
      write(value);
      assert.equal((await outside()).outside, null, JSON.stringify(value));
    }
    assert.deepEqual(log, []);
  });

  it("is not known when it is a folder", async (t) => {
    const { get } = await served(t, base, { outsideFile: workspace(t).dataDirectory });
    assert.equal(backupsAnswer.parse(await (await get("/api/1/backups")).json()).outside, null);
  });
});
