import assert from "node:assert/strict";
import { it } from "node:test";
import { homeFrom } from "../src/home.ts";
import { menuOf } from "../src/menu.ts";
import { taskName } from "../src/windows-task.ts";
import "./fixtures.ts";

it("no test can reach the installation of the person, also if it forgets to say where", () => {
  const home = homeFrom(process.env);
  assert.equal(home.isUsual, false);
  assert.notEqual(taskName(home), "Atril");
  for (const path of [home.folder, menuOf(home), process.env["LOCALAPPDATA"] ?? "", process.env["APPDATA"] ?? "", process.env["GH_CONFIG_DIR"] ?? ""]) assert.match(path, /atril-nowhere-/);
});
