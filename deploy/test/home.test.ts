import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { it } from "node:test";
import { readJson, writeJson } from "../src/home.ts";

it("writes a file that another program is reading, as an antivirus does", async (t) => {
  const folder = mkdtempSync(join(tmpdir(), "atril-home-"));
  t.after(() => { rmSync(folder, { recursive: true, maxRetries: 10, retryDelay: 100 }); });
  const file = join(folder, "state.json");
  writeJson(file, "old");
  const reader = spawn(process.execPath, ["-e", `const fs = require("fs"); const file = fs.openSync(${JSON.stringify(file)}); console.log("open"); setTimeout(() => fs.closeSync(file), 300);`]);
  await once(reader.stdout, "data");
  writeJson(file, "new");
  assert.equal(readJson(file), "new");
  assert.deepEqual(readdirSync(folder), ["state.json"]);
});
