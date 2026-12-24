import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { disconnect } from "../src/github/connect.ts";
import type { Home } from "../src/home.ts";
import { place } from "./fixtures.ts";

function cutConnection(home: Home): string {
  const half = `${home.github}.new`;
  mkdirSync(half);
  writeFileSync(join(half, "access"), "x");
  return half;
}

test("disconnecting also takes away the key of a connection that was cut in the middle", async (t) => { // S14
  const { home } = await place(t);
  const half = cutConnection(home);
  await disconnect(home, { gh: () => ({ isWell: false, stdout: "", stderr: "" }), say: () => undefined });
  assert.equal(existsSync(half), false);
});

test("uninstalling takes it away too", async (t) => {
  const { home } = await place(t);
  const half = cutConnection(home);
  const { status, stderr } = spawnSync(process.execPath, [fileURLToPath(new URL("../src/cli.ts", import.meta.url)), "desinstalar"], { encoding: "utf8", env: { ...process.env, ATRIL_HOME: home.folder } });
  assert.equal(status, 0, stderr);
  assert.equal(existsSync(half), false);
});
