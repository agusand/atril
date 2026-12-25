import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, type TestContext } from "node:test";
import { changeConfig, readConfig } from "../src/config.ts";
import { homeFrom, writeWhole } from "../src/home.ts";
import { repository } from "./fixtures.ts";
import { it } from "./it.ts";

const LOCALAPPDATA = "C:\\Users\\ana\\AppData\\Local";
const environment = { LOCALAPPDATA, OneDrive: "C:\\Users\\ana\\OneDrive" };

function emptyHome(t: TestContext) {
  const folder = mkdtempSync(join(tmpdir(), "atril-config-"));
  t.after(() => { rmSync(folder, { recursive: true }); });
  return homeFrom({ ATRIL_HOME: folder });
}

describe("the configuration", () => {
  it("begins with the usual folder and port, and is kept", (t) => {
    const home = emptyHome(t);
    assert.equal(readConfig(home), undefined);
    const usual = { dataDirectory: join(LOCALAPPDATA, "Atril"), port: 4187, publicAddress: null, second: null, startsWithWindows: null };
    assert.deepEqual(changeConfig(home, {}, environment), usual);
    assert.deepEqual(readConfig(home), usual);
  });

  it("changes only what is said, and can take the second folder away", (t) => {
    const home = emptyHome(t);
    changeConfig(home, { publica: "https://atril.example.ts.net:8443/", segunda: "E:\\Atril" }, environment);
    const { publicAddress, second } = changeConfig(home, { puerto: "4200" }, environment);
    assert.deepEqual([publicAddress, second], ["https://atril.example.ts.net:8443", "E:\\Atril"]);
    assert.deepEqual(changeConfig(home, { segunda: "ninguna" }, environment), {
      dataDirectory: join(LOCALAPPDATA, "Atril"), port: 4200, publicAddress: "https://atril.example.ts.net:8443", second: null, startsWithWindows: null,
    });
  });

  it("starts with Windows or by hand, as it is said, and keeps it", (t) => {
    const home = emptyHome(t);
    assert.equal(changeConfig(home, { inicio: "con-windows" }, environment).startsWithWindows, true);
    assert.equal(changeConfig(home, { puerto: "4200" }, environment).startsWithWindows, true);
    assert.equal(changeConfig(home, { inicio: "a-mano" }, environment).startsWithWindows, false);
    assert.equal(readConfig(home)?.startsWithWindows, false);
  });

  for (const [what, options, message] of [
    ["a port that is not one", { puerto: "70000" }, /puerto/],
    ["a way to start that is not one", { inicio: "nunca" }, /con-windows.*a-mano/],
    ["an address without https", { publica: "http://atril.example.ts.net" }, /https/],
    ["an address with a path", { publica: "https://atril.example.ts.net/study" }, /https/],
    ["an address that is not a public name", { publica: "https://localhost:8443" }, /https/],
    ["an address with numbers", { publica: "https://100.64.0.1" }, /https/],
    ["a relative folder", { datos: "study" }, /completa/],
    ["a study in the repository", { datos: join(repository, "study") }, /repositorio/],
    ["a study in OneDrive", { datos: "C:\\Users\\ana\\OneDrive\\Atril" }, /OneDrive/],
    ["a second folder inside the study", { segunda: join(LOCALAPPDATA, "Atril", "more") }, /adentro/],
  ] as const) {
    it(`refuses ${what}, and writes nothing`, (t) => {
      const home = emptyHome(t);
      assert.throws(() => changeConfig(home, options, environment), message);
      assert.ok(!existsSync(home.config));
    });
  }

  it("refuses a study inside the program, which can be uninstalled", (t) => {
    const home = emptyHome(t);
    assert.throws(() => changeConfig(home, { datos: join(home.folder, "study") }, environment), /adentro/);
  });

  it("does not replace a file that it does not understand", (t) => {
    const home = emptyHome(t);
    writeWhole(home.config, "{ broken");
    assert.throws(() => changeConfig(home, {}, environment), /No puedo entender (?!.*No cambié)/);
    assert.equal(readFileSync(home.config, "utf8"), "{ broken");
  });
});
