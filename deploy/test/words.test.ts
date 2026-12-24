import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it, type TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import type { BackupsAnswer } from "../../packages/server/src/protocol.ts";
import { ask } from "../src/control.ts";
import { homeFrom, writeJson, type Releases } from "../src/home.ts";
import { inSpanish } from "../src/spanish.ts";
import { describeCopies } from "../src/state.ts";
import { taskFor, taskName } from "../src/windows-task.ts";
import { activate, place, pretend, served, until } from "./fixtures.ts";

function run(t: TestContext, ...args: string[]) {
  const folder = mkdtempSync(join(tmpdir(), "atril-words-"));
  t.after(() => { rmSync(folder, { recursive: true, force: true }); });
  const { status, stdout, stderr } = spawnSync(process.execPath, [fileURLToPath(new URL("../src/cli.ts", import.meta.url)), ...args], {
    encoding: "utf8", env: { ...process.env, ATRIL_HOME: join(folder, "programa") },
  });
  return { status, stdout, stderr, folder };
}

describe("what the person reads", () => {
  it("says in Spanish what the service said, and the rest as it is", () => {
    assert.equal(inSpanish("Port 4187 is in use by another program. Stop it, or choose another port."), "El puerto 4187 lo está usando otro programa.");
    assert.match(inSpanish("C:\\x\\personal.db was written by a newer version of the application: it is at version 2."), /versión más nueva/);
    assert.equal(inSpanish("Something nobody expected.\nat line 3"), "Something nobody expected.\nat line 3");
  });

  // As the service writes them. What the person can do about each one is in the messages of the commands.
  for (const [said, spanish] of [
    ["C:\\x\\personal.db is in use by another process. Try again, and close the other program if it goes on.", /personal\.db lo está usando otro programa/],
    ["C:\\x\\personal.db is in use by another operation. Try again.", /lo está usando otro programa/],
    ["Another copy is being made in C:\\x\\backups. Try again when it ends.", /otra copia/],
    ["C:\\x\\personal.db cannot be written. Check the permissions of the file and of its folder.", /No puedo escribir/],
    ["C:\\x\\personal.db could not grow because the disk is full. Free some space and try again.", /disco está lleno/],
    ["C:\\x\\personal.db could not be opened. Check that its folder exists and that it can be written.", /No puedo abrir/],
    ["C:\\x\\backups could not be written: EACCES: permission denied, open 'x'.", /No puedo escribir.*EACCES/],
    ["C:\\x\\personal.db is damaged or is not a database. Stop the service, keep the damaged file and put a copy in its place. The copies are in C:\\x\\backups.", /personal\.db está dañado/],
    ["C:\\x\\personal.db has data that this version cannot read. Stop the service, keep the damaged file.", /personal\.db está dañado/],
    ["C:\\x\\content.db is damaged. Stop the service and delete it.", /content\.db.*[Bb]orrala.*no tiene nada tuyo/],
    ["C:\\x\\content.db was made by an earlier version of the application. Delete it.", /content\.db.*[Bb]orrala/],
    ["C:\\x\\personal.db is another database, not the one that belongs there. Put the right file in its place. It was not changed.", /no es el del estudio/],
    ["Migration 2 of C:\\x\\personal.db failed, and the data is as it was before it. x", /Quedó como estaba/],
    ["C:\\x\\copy.db is not a file.", /No existe/],
    ["C:\\x\\copy.db is empty.", /no tiene nada/],
    ["C:\\x\\copy.db has nothing.", /no tiene nada/],
    ["E:\\x is in the same folder as the data, so it is not a second place. Choose one on another disk or device.", /adentro de la del estudio/],
    ["C:\\x is inside the repository, where personal data does not belong.", /repositorio/],
    ["C:\\x is inside OneDrive, which can damage a database that is in use. Copies can go there, with --second.", /OneDrive/],
    ['"https://x" is not a public address such as https://name.example.ts.net:8443.', /dirección pública/],
  ] as const) {
    it(`says in Spanish: ${said.slice(0, 60)}`, () => {
      assert.match(inSpanish(said), spanish);
      assert.doesNotMatch(inSpanish(said), /\b(?:the|is|of|that|try|check|not)\b/i);
    });
  }

  it("lists the commands without arguments, and refuses what it does not know with code 2", (t) => {
    const help = run(t);
    assert.equal(help.status, 0);
    for (const command of ["configurar", "estado", "parar", "arrancar", "volver", "recuperar", "desinstalar"]) assert.match(help.stdout, new RegExp(`^  ${command} `, "m"));
    const wrong = run(t, "borrar");
    assert.deepEqual([wrong.status, wrong.stdout], [2, ""]);
    assert.match(wrong.stderr, /No conozco "borrar"/);
    assert.equal(run(t, "estado", "--puerto", "1").status, 2);
  });

  for (const command of ["estado", "parar", "arrancar", "volver", "actualizar", "recuperar"]) {
    it(`${command} says what to do when Atril is not installed, and creates nothing`, (t) => {
      const { status, stderr, folder } = run(t, command);
      assert.equal(status, 1);
      assert.match(stderr, /configurar/);
      assert.ok(!existsSync(join(folder, "programa")));
    });
  }
});

it("does not create a study where Atril is already installed, or where there is one", async (t) => {
  const { home } = await place(t);
  pretend(home, "one");
  activate(home, "one");
  const { status, stdout, stderr } = spawnSync(process.execPath, [home.launcher, "actualizar", "--primera-vez"], { encoding: "utf8" });
  assert.deepEqual([status, stdout], [1, ""]);
  assert.match(stderr, /ya está instalado.*npm run deploy$/m);
  assert.match(inSpanish("C:\\x\\personal.db already exists. Open it instead of creating it."), /Ya hay un estudio en .*sin --primera-vez/);
});

it("says why the study could not be recovered, also when Atril does not start afterwards", async (t) => {
  const { home, url, start } = await place(t);
  pretend(home, "one", { cannotRecover: "There is no good copy to put back in C:\\x. Nothing was changed. If there is another folder with copies, say it with --second." });
  activate(home, "one");
  start();
  await until(async () => await served(url) === "one");
  // This installation has no scheduled task, so it cannot start again.
  const { status, stderr } = spawnSync(process.execPath, [home.launcher, "recuperar"], { encoding: "utf8" });
  assert.equal(status, 1);
  assert.match(stderr, /tarea programada/);
  assert.match(stderr, /No hay ninguna copia buena para recuperar C:\\x\..*configurar --segunda/);
});

it("does not offer to go back with a copy that is gone, and leaves Atril running", async (t) => {
  const { home, data, url, start } = await place(t);
  pretend(home, "older", { databaseVersion: 1 });
  pretend(home, "newer", { databaseVersion: 2 });
  writeJson(home.state, { active: "newer", previous: "older", copyBefore: join(data, "backups", "personal-2027-01-15T08-01-40-000Z.db") } satisfies Releases);
  start();
  await until(async () => await served(url) === "newer");
  const since = (await ask(home, "status"))?.since;
  const { status, stdout, stderr } = spawnSync(process.execPath, [home.launcher, "volver"], { encoding: "utf8", input: "sí\n" });
  assert.equal(status, 1);
  assert.match(stderr, /no hay una copia de antes de actualizar\. No cambié nada\./);
  assert.doesNotMatch(stdout, /Escribí sí/);
  assert.equal(await served(url), "newer");
  assert.equal((await ask(home, "status"))?.since, since);
});

it("speaks of the same copy that recovering would choose, when both folders have one ahead", () => {
  const folder = (day: string, missing: number, later: number): BackupsAnswer["main"] => {
    const time = `2027-01-${day}T12:00:00.000Z`;
    return {
      folder: `C:\\${day}`, last: time, copies: 1, sameVolume: false, failure: null, notDeleted: 0, apart: 1,
      ahead: { file: `${day}.db`, time, changes: 9, missing, later, branch: "0".repeat(64) },
    };
  };
  assert.match(describeCopies(homeFrom({ ATRIL_HOME: "C:\\nothing here" }), { main: folder("10", 9, 3), second: folder("20", 2, 0) }).join("\n"), /Atención: la copia del 20 de enero de 2027 .* \(2\)\./);
});

describe("the scheduled task", () => {
  it("has another name for an installation that is not the usual one", () => {
    assert.equal(taskName(homeFrom({ LOCALAPPDATA: "C:\\a" })), "Atril");
    assert.notEqual(taskName(homeFrom({ LOCALAPPDATA: "C:\\a", ATRIL_HOME: "C:\\b" })), "Atril");
  });

  it("starts with the session of one user, without a window, once, for as long as needed", () => {
    const task = taskFor(homeFrom({ ATRIL_HOME: "C:\\R&D" }), "PC\\José", "C:\\node.exe");
    assert.match(task, /<LogonTrigger>[^]*<UserId>PC\\José<\/UserId>/);
    assert.match(task, /<RunLevel>LeastPrivilege<\/RunLevel>/);
    assert.match(task, /<MultipleInstancesPolicy>IgnoreNew</);
    assert.match(task, /<ExecutionTimeLimit>PT0S</);
    assert.match(task, /conhost\.exe<\/Command>\s*<Arguments>--headless "C:\\node\.exe" "C:\\R&amp;D\\atril\.mts" supervise</);
  });
});
