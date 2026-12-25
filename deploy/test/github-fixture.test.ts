import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { text } from "node:stream/consumers";
import { it } from "./it.ts";

it("does not keep the tests waiting for ever when the folder of one cannot be deleted", async (t) => {
  // After a cleaning that fails, Node does not run those that follow, so nobody closes the server.
  const folder = mkdtempSync(join(tmpdir(), "atril-fixture-"));
  t.after(() => { rmSync(folder, { recursive: true, force: true }); });
  const file = join(folder, "one.test.mjs");
  writeFileSync(file, `import { it } from "node:test"; import { pretendGithub } from ${JSON.stringify(new URL("./github-fixture.ts", import.meta.url).href)};
    it("one", async (t) => { t.after(() => { throw new Error("EPERM"); }); await pretendGithub(t, ${JSON.stringify(folder)}); });`);
  const { NODE_TEST_CONTEXT: _, ...env } = process.env;
  const child = spawn(process.execPath, ["--test", file], { env, stdio: ["ignore", "pipe", "ignore"], timeout: 30_000 });
  const [said] = await Promise.all([text(child.stdout), once(child, "exit")]);
  assert.equal(child.signalCode, null, "It never ended.");
  assert.equal(child.exitCode, 1);
  assert.match(said, /EPERM/);
});
