import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, type TestContext } from "node:test";
import { howTo, writeCommand } from "../src/command.ts";
import { homeFrom, type Home } from "../src/home.ts";
import { activate, place, pretend, served, until } from "./fixtures.ts";
import { it } from "./it.ts";

function installedIn(t: TestContext, name: string): Home {
  const root = mkdtempSync(join(tmpdir(), "atril-command-"));
  t.after(() => { rmSync(root, { recursive: true, force: true }); });
  const home = homeFrom({ ATRIL_HOME: join(root, name) });
  mkdirSync(home.folder);
  copyFileSync(new URL("../src/launcher.mjs", import.meta.url), home.launcher);
  pretend(home, "one");
  activate(home, "one");
  writeCommand(home);
  return home;
}

describe("the command that the person writes", () => {
  it("is the one of the repository while there is no other", () => {
    assert.equal(howTo(homeFrom({ ATRIL_HOME: "C:\\nothing here" }), "configurar"), "npm run atril -- configurar");
  });

  it("is still that one when an installation failed and left no release in use", (t) => {
    const home = installedIn(t, "programa");
    rmSync(home.state);
    assert.equal(howTo(home, "recuperar"), "npm run atril -- recuperar");
  });

  for (const name of ["programa", "José", "con espacio", "R&D (1)"]) {
    for (const [terminal, args] of [["powershell.exe", ["-NoProfile", "-Command"]], ["cmd.exe", ["/d", "/c"]]] as const) {
      it(`works as it is in ${terminal}, from another folder, when it is installed in "${name}"`, (t) => {
        const home = installedIn(t, name);
        const written = howTo(home, "borrar");
        assert.doesNotMatch(written, /npm/);
        const { status, stderr } = spawnSync(terminal, [...args, written], { encoding: "utf8", cwd: "C:\\", windowsVerbatimArguments: terminal === "cmd.exe" });
        assert.match(stderr, /No conozco "borrar"/);
        // PowerShell only says that it failed, with any code.
        assert.notEqual(status, 0);
      });
    }
  }

  it("is what the service shows to recover, and what the messages say", async (t) => {
    const { home, url, start } = await place(t);
    pretend(home, "one");
    activate(home, "one");
    writeCommand(home);
    start();
    await until(async () => await served(url) === "one");
    const recover = howTo(home, "recuperar");
    assert.ok(readFileSync(join(home.folder, "calls.txt"), "utf8").includes(`--recover-command ${recover}`));
    const { stdout } = spawnSync(process.execPath, [home.launcher, "parar"], { encoding: "utf8" });
    assert.ok(stdout.includes(howTo(home, "arrancar")));
    assert.doesNotMatch(spawnSync(process.execPath, [home.launcher, "estado"], { encoding: "utf8" }).stdout, /npm run atril/);
  });
});
