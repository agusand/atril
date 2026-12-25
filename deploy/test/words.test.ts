import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { text } from "node:stream/consumers";
import { describe, type TestContext } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readConfig } from "../src/config.ts";
import { alone, ask } from "../src/control.ts";
import { homeFrom, readReleases, writeJson, type Releases } from "../src/home.ts";
import { menuOf, removeMenu, writeMenu } from "../src/menu.ts";
import { dateInSpanish, inSpanish } from "../src/spanish.ts";
import { describeCopies } from "../src/state.ts";
import { supervise } from "../src/supervisor.ts";
import { taskFor, taskName } from "../src/windows-task.ts";
import { activate, place, pretend, served, until } from "./fixtures.ts";
import { it } from "./it.ts";
import { studyIn } from "./study-fixture.ts";

const cli = fileURLToPath(new URL("../src/cli.ts", import.meta.url));

function run(t: TestContext, ...args: string[]) {
  const folder = mkdtempSync(join(tmpdir(), "atril-words-"));
  t.after(() => { rmSync(folder, { recursive: true, force: true }); });
  const { status, stdout, stderr } = spawnSync(process.execPath, [cli, ...args], {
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
    ["C:\\x\\personal.db has data that this version cannot read. Stop the service, keep the damaged file.", /algo de C.*que esta versión no puede leer/],
    ["C:\\x\\copy.db was made on 15 de enero de 2027, 12:00 by a newer version of Atril and has 3 changes. It is not damaged, but this version cannot read it.", /La copia .* es del 15 de enero.*3 cambios.*versión más nueva.*No está dañada/],
    ["C:\\x\\copy.db was made on 15 de enero de 2027, 12:00 by a newer version of Atril. It is not damaged, but this version cannot read it.", /No está dañada/],
    ["Update Atril to use what a newer version wrote. Do not delete those copies: they can have texts that are nowhere else.", /actualizá[^]*No borres/i],
    ["There is no copy that this version can put back in C:\\x. Nothing was changed. Update Atril to use those of the newer version.", /No hay ninguna copia que esta versión pueda/],
    ["personal-1.db is of a newer version of Atril, so this version cannot tell what it has that the study does not. Nothing was changed.", /personal-1\.db es de una versión más nueva.*No cambié nada/],
    ["C:\\x\\copy.db was made on 15 de enero de 2027, 12:00 by a newer version of Atril and has 1 change. It is not damaged, but this version cannot read it.", /tiene 1 cambio y es/],
    ["C:\\x\\personal.db was written by a newer version of the application: it has something that this one does not know. Update the application. The file was not changed.", /versión más nueva/],
    ["The study in C:\\x is as it was written.", /está bien/],
    ["The service stopped answering.", /dejó de contestar/],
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

  it("gives the hour of a copy always in the same way, and not in that of the service", () => {
    const name = "personal-2027-01-15T16-02-40-000Z.db";
    const same = dateInSpanish("2027-01-15T16:02:40.000Z");
    assert.ok(inSpanish(`The copy to put back is of 15 de enero de 2027, 1:02 p. m. and has 3 changes: C:\\x\\${name}.`).includes(`es del ${same} y`));
    assert.ok(inSpanish(`C:\\x\\${name} was made on 15 de enero de 2027, 1:02 p. m. by a newer version of Atril. It is not damaged, but this version cannot read it.`).includes(`es del ${same} y`));
  });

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
  assert.match(stderr, /ya está instalado.*npm run deploy --prefix /);
  assert.match(inSpanish("C:\\x\\personal.db already exists. Open it instead of creating it."), /Ya hay un estudio en .*sin --primera-vez/);
});

it("does not stop Atril when there is nothing to recover from, and says why", async (t) => {
  const { home, url, start } = await place(t);
  pretend(home, "one", { cannotRecover: "There is no good copy to put back in C:\\x. Nothing was changed. If there is another folder with copies, say it with --second." });
  activate(home, "one");
  start();
  await until(async () => await served(url) === "one");
  const since = (await ask(home, "status"))?.since;
  const { status, stderr } = spawnSync(process.execPath, [home.launcher, "recuperar"], { encoding: "utf8" });
  assert.equal(status, 1);
  assert.match(stderr, /No hay ninguna copia buena para recuperar C:\\x\..*configurar --segunda/);
  assert.equal((await ask(home, "status"))?.since, since);
});

it("asks before it stops Atril, which goes on if the window is closed at the question", async (t) => {
  const { home, url, start } = await place(t);
  pretend(home, "one", { cannotPutBack: "x" });
  activate(home, "one");
  start();
  await until(async () => await served(url) === "one");
  const since = (await ask(home, "status"))?.since;
  const child = spawn(process.execPath, [home.launcher, "recuperar"], { stdio: ["pipe", "pipe", "ignore"] });
  let said = "";
  child.stdout.setEncoding("utf8").on("data", (text: string) => { said += text; });
  await until(() => Promise.resolve(said.includes("Escribí sí")));
  assert.equal(await served(url), "one");
  child.kill("SIGKILL");
  await once(child, "exit");
  assert.equal((await ask(home, "status"))?.since, since);
});

it("says why the study could not be recovered, also when Atril does not start afterwards", async (t) => {
  const { home, url, start } = await place(t);
  pretend(home, "one", { cannotPutBack: "C:\\x\\personal.db could not grow because the disk is full. Free some space and try again." });
  activate(home, "one");
  start();
  await until(async () => await served(url) === "one");
  // This installation has no scheduled task, so it cannot start again.
  const { status, stderr } = spawnSync(process.execPath, [home.launcher, "recuperar"], { encoding: "utf8", input: "sí\n" });
  assert.equal(status, 1);
  assert.match(stderr, /tarea programada/);
  assert.match(stderr, /El disco está lleno/);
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
  assert.match(stderr, /no hay una copia de antes de actualizar que se pueda usar\. No cambié nada\./);
  assert.doesNotMatch(stdout, /Escribí sí/);
  assert.equal(await served(url), "newer");
  assert.equal((await ask(home, "status"))?.since, since);
});

it("goes back with the copy made before the migration when the other one is gone, saying its date and what would be missing", async (t) => {
  const { home, data } = await place(t);
  const study = studyIn(data);
  await study.create();
  const made = await study.write(0, "Uno", "Dos");
  renameSync(join(data, "backups", made), join(data, "backups", made.replace(".db", "-before-version-2.db")));
  await study.write(5, "Tres", "Cuatro", "Cinco");
  pretend(home, "older", { databaseVersion: 1 });
  pretend(home, "newer", { databaseVersion: 2 });
  writeJson(home.state, { active: "newer", previous: "older", copyBefore: join(data, "backups", "gone.db") } satisfies Releases);
  const { status, stdout, stderr } = spawnSync(process.execPath, [home.launcher, "volver"], { encoding: "utf8", input: "no\n" });
  assert.equal(status, 0, stderr);
  assert.match(stdout, /15 de enero de 2027.*2 cambios/);
  assert.match(stdout, /3 cambios/);
  assert.match(stdout, /No cambié nada/);
});

it("goes back to the version that works when the other one cannot read what was recorded, and says why", async (t) => {
  const { home, url, start } = await place(t);
  // Both know the same tables, so it is only noticed when the other one starts.
  pretend(home, "older", { falls: { code: 1, says: "C:\\x\\personal.db was written by a newer version of the application: it has something that this one does not know. Update the application. The file was not changed." } });
  pretend(home, "newer");
  const before = activate(home, "newer", "older");
  start();
  await until(async () => await served(url) === "newer");
  // This installation has no scheduled task, so what the task does is done here.
  const patch = join(home.folder, "patch.mjs");
  writeFileSync(patch, `import child from "node:child_process"; import { syncBuiltinESMExports } from "node:module";
    const { spawnSync } = child;
    child.spawnSync = (program, args, options) => {
      if (!String(program).endsWith("schtasks.exe")) return spawnSync(program, args, options);
      child.spawn(process.execPath, [${JSON.stringify(home.launcher)}, "supervise"], { detached: true, stdio: "ignore", windowsHide: true }).unref();
      return { status: 0, stdout: "", stderr: "" };
    };
    syncBuiltinESMExports();`);
  const { status, stderr } = spawnSync(process.execPath, ["--import", pathToFileURL(patch).href, home.launcher, "volver"], { encoding: "utf8" });
  assert.equal(status, 1);
  assert.equal(stderr, "La otra versión no arrancó bien. El archivo C:\\x\\personal.db tiene algo de una versión más nueva de Atril, que esta no puede leer. No está dañado.\nDejé la que estaba, que funciona.\n");
  assert.equal(await served(url), "newer");
  assert.deepEqual(readReleases(home), before);
});

it("says that it gave up, why, and how to go on", async (t) => {
  const { home } = await place(t);
  pretend(home, "old");
  pretend(home, "one", { falls: { code: 1, says: "Port 1 is in use by another program." } });
  activate(home, "one", "old");
  const state = () => spawnSync(process.execPath, [home.launcher, "estado"], { encoding: "utf8" }).stdout;
  await supervise(home, { retryMs: 1, limit: 2 });
  assert.match(state(), /^Atril dejó de intentar arrancar.*El puerto 1 lo está usando otro programa\.[^]*volver/);
  assert.doesNotMatch(state(), /está parado/);
  // Whoever stops it knows about it.
  spawnSync(process.execPath, [home.launcher, "parar"]);
  assert.match(state(), /^Atril está parado/);
});

it("does not say that it fell several times when an option was wrong once", async (t) => {
  const { home } = await place(t);
  pretend(home, "one", { falls: { code: 2, says: '"https://x" is not a public address such as https://name.example.ts.net:8443.' } });
  activate(home, "one");
  await supervise(home, { retryMs: 1 });
  const { stdout } = spawnSync(process.execPath, [home.launcher, "estado"], { encoding: "utf8" });
  assert.match(stdout, /^Atril no pudo arrancar el .*no es una dirección pública/);
  assert.doesNotMatch(stdout, /varias veces|veces seguidas/);
});

it("says what to do after the first configuration, and not when it is installed", async (t) => {
  const { home } = await place(t);
  const configure = () => spawnSync(process.execPath, [cli, "configurar"], { encoding: "utf8", env: { ...process.env, ATRIL_HOME: home.folder } }).stdout;
  assert.match(configure(), /Para instalarlo por primera vez: npm run deploy .*--primera-vez[^]*recuperar --github/);
  pretend(home, "one");
  activate(home, "one");
  assert.doesNotMatch(configure(), /primera/);
});

it("says that Atril is there and does not answer, instead of that it is starting", async (t) => {
  const { home, url, start } = await place(t);
  pretend(home, "one");
  activate(home, "one");
  start();
  await until(async () => await served(url) === "one");
  void fetch(`${url}hang`).catch(() => undefined);
  await until(async () => await served(url) === undefined);
  const { stdout } = spawnSync(process.execPath, [home.launcher, "estado"], { encoding: "utf8" });
  assert.match(stdout, /^Atril está prendido, pero no contesta/);
});

describe("when a file of the program is damaged or cannot be written", () => {
  it("uninstalls without the configuration, puts it aside, and does not say that nothing changed", async (t) => {
    const { home } = await place(t);
    pretend(home, "one");
    activate(home, "one");
    mkdirSync(home.tutor);
    writeFileSync(home.config, "{ broken");
    const { status, stdout, stderr } = spawnSync(process.execPath, [cli, "desinstalar"], { encoding: "utf8", env: { ...process.env, ATRIL_HOME: home.folder } });
    assert.equal(status, 0, stderr);
    assert.doesNotMatch(stdout + stderr, /No cambié nada/);
    assert.match(stdout, /ya no está instalado[^]*configurar/);
    assert.ok(!existsSync(home.releases) && !existsSync(home.tutor) && !existsSync(home.config));
    assert.deepEqual(readdirSync(home.folder).filter((name) => name.startsWith("config")).map((name) => readFileSync(join(home.folder, name), "utf8")), ["{ broken"]);
  });

  it("says in Spanish that the list of releases is damaged, and what to do", async (t) => {
    const { home } = await place(t);
    writeFileSync(home.state, "{ broken");
    const { status, stderr } = spawnSync(process.execPath, [home.launcher, "estado"], { encoding: "utf8" });
    assert.equal(status, 1);
    assert.match(stderr, /releases\.json[^]*desinstalar/);
    assert.doesNotMatch(stderr, /^\s+at /m);
  });

  for (const [code, message] of [["ENOSPC", /El disco está lleno/], ["EACCES", /No puedo escribir/], ["EIO", /Algo falló/]] as const) {
    it(`says ${code} in Spanish, without a stack`, async (t) => {
      const { home } = await place(t);
      const patch = join(home.folder, "patch.mjs");
      writeFileSync(patch, `import fs from "node:fs"; import { syncBuiltinESMExports } from "node:module";
        fs.writeFileSync = (file) => { throw Object.assign(new Error("${code}: no space left on device, write"), { code: "${code}", syscall: "write", path: String(file) }); };
        syncBuiltinESMExports();`);
      const { status, stderr } = spawnSync(process.execPath, ["--import", pathToFileURL(patch).href, cli, "configurar", "--puerto", "4300"], { encoding: "utf8", env: { ...process.env, ATRIL_HOME: home.folder } });
      assert.equal(status, 1);
      assert.match(stderr, message);
      assert.doesNotMatch(stderr, /^\s+at /m);
    });
  }
});

it("speaks of the same copy that recovering would choose, when both folders have one ahead", () => {
  const folder = (day: string, missing: number, later: number) => {
    const time = `2027-01-${day}T12:00:00.000Z`;
    return Object.assign({
      folder: `C:\\${day}`, last: time, copies: 1, sameVolume: false, failure: null, notDeleted: 0, apart: 1,
      ahead: { file: `${day}.db`, time, changes: 9, missing, later, branch: "0".repeat(64) },
    // From the service on, it also says which copies are of a newer version.
    }, { newer: day === "20" ? [{ file: "n.db", time, changes: 4 }] : [] });
  };
  const said = describeCopies(homeFrom({ ATRIL_HOME: "C:\\nothing here" }), { main: folder("10", 9, 3), second: folder("20", 2, 0) }).join("\n");
  assert.match(said, /Atención: la copia del 20 de enero de 2027 .* \(2\)\./);
  assert.match(said, /1 copia de una versión más nueva.*No est[^]*dañad/);
});

it("copies what was written when it is stopped, and says how to start it again", async (t) => {
  const { home, url, start } = await place(t);
  writeJson(home.config, { ...readConfig(home), startsWithWindows: false });
  pretend(home, "one");
  activate(home, "one");
  start();
  await until(async () => await served(url) === "one");
  const calls = () => readFileSync(join(home.folder, "calls.txt"), "utf8").split("\n").filter((call) => call.startsWith("one backup")).length;
  const stopIt = () => spawnSync(process.execPath, [home.launcher, "parar"], { encoding: "utf8" });
  assert.match(stopIt().stdout, /quedó parado.*Abrir Atril[^]*copia/);
  assert.equal(calls(), 1);
  assert.match(stopIt().stdout, /ya estaba parado/);
  assert.equal(calls(), 1);
  assert.match(spawnSync(process.execPath, [home.launcher, "estado"], { encoding: "utf8" }).stdout, /Se prende a mano.*Abrir Atril.*--inicio con-windows/);
  // If it cannot be copied, it is stopped anyway, and it says so.
  pretend(home, "one", { backupFails: true });
  start();
  await until(async () => await served(url) === "one");
  const { status, stdout, stderr } = stopIt();
  assert.equal(status, 1);
  assert.match(stdout, /quedó parado/);
  assert.match(stderr, /No pude hacer una copia/);
});

describe("how it starts", () => {
  it("is asked before anything else in the first installation, and nothing is done without an answer", async (t) => {
    const { home } = await place(t);
    const config = readConfig(home);
    writeJson(home.config, { ...config, startsWithWindows: null });
    const { status, stdout, stderr } = spawnSync(process.execPath, [cli, "actualizar", "--primera-vez"], { encoding: "utf8", input: "no sé\n", env: { ...process.env, ATRIL_HOME: home.folder } });
    assert.equal(status, 1);
    assert.match(stdout, /1\. Solo, cuando entrás a Windows[^]*2\. A mano, cuando vas a estudiar[^]*Escribí 1 o 2/);
    assert.match(stderr, /No cambié nada[^]*--inicio con-windows[^]*--inicio a-mano/);
    assert.ok(!existsSync(home.releases));
  });

  it("is not changed while an update or another change is in progress, which would register the task with the former choice", async (t) => {
    const { home } = await place(t);
    const { status, stderr } = await alone(home, async () => {
      const child = spawn(process.execPath, [cli, "configurar", "--inicio", "a-mano"], { env: { ...process.env, ATRIL_HOME: home.folder }, stdio: ["ignore", "ignore", "pipe"] });
      const [said] = await Promise.all([text(child.stderr), once(child, "exit")]);
      return { status: child.exitCode, stderr: said };
    });
    assert.equal(status, 1);
    assert.match(stderr, /Hay otra actualización u otro cambio/);
    assert.equal(readConfig(home)?.startsWithWindows, true);
  });

  it("is a double click in the Start menu, that has the commands of this installation and goes away", (t) => {
    const root = mkdtempSync(join(tmpdir(), "atril menú-"));
    t.after(() => { rmSync(root, { recursive: true, force: true }); });
    const home = homeFrom({ ATRIL_HOME: join(root, "José & co") });
    const menu = join(root, "Menú Inicio", "Atril");
    writeMenu(home, menu);
    writeMenu(home, menu);
    assert.deepEqual(readdirSync(menu).sort(), ["Abrir Atril.lnk", "Apagar Atril.lnk"]);
    const read = (name: string) => spawnSync("powershell.exe", ["-NoProfile", "-Command",
      "$s = (New-Object -ComObject WScript.Shell).CreateShortcut($env:LINK); [Console]::OutputEncoding = [Text.Encoding]::UTF8; $s.TargetPath + '|' + $s.Arguments"], { encoding: "utf8", env: { ...process.env, LINK: join(menu, name) } }).stdout.trim();
    assert.equal(read("Abrir Atril.lnk"), `${process.execPath}|"${home.launcher}" open-from-menu`);
    assert.equal(read("Apagar Atril.lnk"), `${process.execPath}|"${home.launcher}" stop-from-menu`);
    removeMenu(menu);
    assert.ok(!existsSync(menu));
    assert.match(menuOf(homeFrom({ LOCALAPPDATA: "C:\\a" }), { APPDATA: "C:\\r" }), /^C:\\r\\.*\\Programs\\Atril$/);
    assert.notEqual(menuOf(home, { APPDATA: "C:\\r" }), menuOf(homeFrom({ LOCALAPPDATA: "C:\\a" }), { APPDATA: "C:\\r" }));
  });
});

describe("the scheduled task", () => {
  it("does not start by itself when the person starts it", () => {
    const task = taskFor(homeFrom({ ATRIL_HOME: "C:\\a" }), "PC\\José", "C:\\node.exe", false);
    assert.doesNotMatch(task, /LogonTrigger/);
    assert.match(task, /supervise/);
  });

  it("has another name for an installation that is not the usual one", () => {
    assert.equal(taskName(homeFrom({ LOCALAPPDATA: "C:\\a" })), "Atril");
    assert.notEqual(taskName(homeFrom({ LOCALAPPDATA: "C:\\a", ATRIL_HOME: "C:\\b" })), "Atril");
  });

  it("starts with the session of one user, without a window, once, for as long as needed", () => {
    const task = taskFor(homeFrom({ ATRIL_HOME: "C:\\R&D" }), "PC\\José", "C:\\node.exe", true);
    assert.match(task, /<LogonTrigger>[^]*<UserId>PC\\José<\/UserId>/);
    assert.match(task, /<RunLevel>LeastPrivilege<\/RunLevel>/);
    assert.match(task, /<MultipleInstancesPolicy>IgnoreNew</);
    assert.match(task, /<ExecutionTimeLimit>PT0S</);
    assert.match(task, /conhost\.exe<\/Command>\s*<Arguments>--headless "C:\\node\.exe" "C:\\R&amp;D\\atril\.mjs" supervise</);
  });
});
