import assert from "node:assert/strict";
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { describe, it, type TestContext } from "node:test";
import { setTimeout } from "node:timers/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import { adviceFor } from "../src/advice.ts";
import { StorageError, type BackupFolders } from "../src/index.ts";
import { defaultDataDirectory, whyUnsafe } from "../src/data-folder.ts";
import { backupsAnswer, historyAnswer, tutorAnswer } from "../src/protocol.ts";
import { changeLetter } from "./copies.ts";
import { record, stamp, task, workspace, type Workspace } from "./fixtures.ts";

const cli = fileURLToPath(new URL("../src/cli.ts", import.meta.url));

function run(...args: string[]): { status: number | null; stdout: string; stderr: string } {
  const { status, stdout, stderr } = spawnSync(process.execPath, [cli, ...args], { encoding: "utf8" });
  return { status, stdout, stderr };
}

/** Starts the real command and waits until it says its address. */
async function launch({ dataDirectory, contentDirectory, beforeDeleting }: Workspace, ...more: string[]): Promise<{ child: ChildProcess; url: string; lines: string[] }> {
  // Windows cannot send a signal to another process, so a message stands for it.
  const signal = "data:text/javascript,process.on('message',(name)=>process.emit(name));process.channel.unref()";
  const child = spawn(process.execPath, ["--import", signal, cli, "start", "--data", dataDirectory, "--content", contentDirectory, "--port", "0", ...more], {
    stdio: ["ignore", "pipe", "pipe", "ipc"],
  });
  beforeDeleting(async () => {
    if (child.exitCode === null && child.signalCode === null && child.kill("SIGKILL")) await once(child, "exit");
  });
  const lines: string[] = [];
  assert.ok(child.stdout && child.stderr);
  child.stderr.setEncoding("utf8").on("data", (text: string) => lines.push(text));
  child.stdout.setEncoding("utf8").on("data", (text: string) => lines.push(text));
  const log = join(dataDirectory, "service.log");
  while (child.exitCode === null) {
    const said = more.includes("--unattended") && statSync(log, { throwIfNoEntry: false })?.isFile() ? readFileSync(log, "utf8") : lines.join("");
    const [, url] = /Open (http:\/\/127\.0\.0\.1:\d+)\./.exec(said) ?? [];
    if (url !== undefined) return { child, url, lines };
    await setTimeout(20);
  }
  throw new Error(`It did not start: ${lines.join("")}`);
}

const send = (url: string, number: number) => fetch(`${url}/api/1/changes`, {
  method: "POST", headers: { "content-type": "application/json" },
  body: JSON.stringify({ ...stamp(number), occurredAt: Date.now(), ...task("physics.read", number % 2 === 0 ? "pending" : "completed") }),
});

describe("the service as a process", () => {
  it("is created on purpose the first time, saying where, and warns about a single folder for copies", async (t) => {
    const place = workspace(t);
    const dataDirectory = join(place.dataDirectory, "new");
    const refused = run("start", "--data", dataDirectory, "--content", place.contentDirectory, "--port", "0");
    assert.equal(refused.status, 1);
    assert.match(refused.stderr, /add --create/);
    assert.doesNotMatch(refused.stderr, /cli\.ts" start/);
    assert.ok(!existsSync(dataDirectory));
    const { lines, url } = await launch({ ...place, dataDirectory }, "--create");
    assert.ok(lines.join("\n").includes(dataDirectory));
    assert.match(lines.join("\n"), /second/);
    assert.equal((await fetch(`${url}/api/1/content`)).status, 200);
  });

  it("does not say that the copies are only on this disk when somebody sends them to another place, and says how that goes", async (t) => {
    const place = workspace(t);
    const file = join(place.dataDirectory, "..", "state.json");
    writeFileSync(file, JSON.stringify({ lastWell: null, lastTry: null, sent: null, problem: null, isPublic: false }));
    const { lines, url } = await launch(place, "--create", "--outside-copies", file);
    assert.doesNotMatch(lines.join("\n"), /only on this disk/);
    const { outside } = backupsAnswer.parse(await (await fetch(`${url}/api/1/backups`)).json());
    assert.deepEqual(outside, { last: null, foundAt: null, lastTry: null, hasFailed: false, isPublic: false });
  });

  it("has the tutor only when it is told where its engine works, which cannot be in the repository", async (t) => {
    const place = workspace(t);
    const inside = run("start", "--data", place.dataDirectory, "--create", "--content", place.contentDirectory, "--port", "0", "--tutor", dirname(cli));
    assert.equal(inside.status, 1);
    assert.match(inside.stderr, /inside the repository/);
    const stateOf = async (url: string) => tutorAnswer.parse(await (await fetch(`${url}/api/1/tutor`)).json());
    const { child, url } = await launch(place, "--create");
    assert.equal((await stateOf(url)).problem?.code, "turned-off");
    child.kill("SIGKILL");
    await once(child, "exit");
    const folder = join(place.dataDirectory, "..", "tutor");
    assert.equal((await stateOf((await launch(place, "--tutor", folder)).url)).status, "available");
    assert.ok(!existsSync(folder), "nothing starts until it is used");
  });

  it("runs unattended with its own content and application, and writes what it says in the data folder", async (t) => {
    const place = workspace(t);
    const web = join(place.dataDirectory, "..", "web");
    mkdirSync(web);
    writeFileSync(join(web, "index.html"), "<title>Desplegado</title>");
    const log = join(place.dataDirectory, "service.log");
    writeFileSync(log, "x".repeat(1024 * 1024 + 1));
    const address = "https://atril.example.ts.net:8443";
    const { child, url } = await launch(place, "--create", "--unattended", "--web", web, "--public", address);
    assert.match(await (await fetch(url, { headers: { accept: "text/html" } })).text(), /Desplegado/);
    assert.equal((await fetch(`${url}/api/1/content`, { headers: { origin: address } })).status, 200);
    const second = run("start", "--data", place.dataDirectory, "--content", place.contentDirectory, "--port", "0", "--unattended");
    assert.equal(second.status, 1);
    child.send("SIGTERM");
    await once(child, "exit");
    const lines = readFileSync(log, "utf8").trimEnd().split("\n");
    for (const line of lines) assert.match(line, /^\d{4}-\d\d-\d\dT[\d:.]+Z /);
    assert.match(lines.join("\n"), /Created[^]*It did not start\. .*in use[^]*Stopped\.$/);
    assert.equal(readFileSync(`${log}.before`, "utf8").length, 1024 * 1024 + 1);
  });

  it("says the command to recover that whoever starts it gives, in the API and in its warnings", async (t) => {
    const place = workspace(t);
    const own = 'atril recuperar';
    const { url, child } = await launch(place, "--create", "--recover-command", own);
    const command = async (address: string) => backupsAnswer.parse(await (await fetch(`${address}/api/1/backups`)).json()).recoverCommand;
    assert.equal(await command(url), own);
    child.kill("SIGKILL");
    await once(child, "exit");
    const missing = run("start", "--data", join(place.dataDirectory, "none"), "--content", place.contentDirectory, "--port", "0", "--recover-command", own);
    assert.match(missing.stderr, /add --create/);
    const personal = join(place.dataDirectory, "personal.db");
    writeFileSync(personal, readFileSync(personal).fill(0, 4096, 4096 * 3));
    const damaged = run("start", "--data", place.dataDirectory, "--content", place.contentDirectory, "--port", "0", "--recover-command", own);
    assert.equal(damaged.status, 1);
    assert.match(damaged.stderr, /\n  atril recuperar\n?$/);
    assert.doesNotMatch(damaged.stderr, /cli\.ts/);
    assert.equal(run("start", "--data", place.dataDirectory, "--recover-command", " ").status, 2);
  });

  it("starts and stops well when its log cannot be written, and says it in the error output (G1)", async (t) => {
    const place = workspace(t);
    mkdirSync(join(place.dataDirectory, "service.log"));
    const { child, url, lines } = await launch(place, "--create", "--unattended");
    assert.match(lines.join(""), /service\.log could not be written/);
    assert.equal((await send(url, 1)).status, 201);
    child.send("SIGTERM");
    assert.deepEqual(await once(child, "exit"), [0, null]);
  });

  it("loses no confirmed change when it is killed, and starts again at once", async (t) => {
    const place = workspace(t);
    const first = await launch(place, "--create");
    let confirmed = 0;
    const sending = Array.from({ length: 200 }, (_, index) => send(first.url, index + 1).then(({ status }) => { if (status === 201) confirmed += 1; }, () => undefined));
    while (confirmed < 20) await Promise.race(sending.slice(confirmed));
    first.child.kill("SIGKILL");
    await Promise.all([...sending, once(first.child, "exit")]);

    const second = await launch(place);
    const { changes } = historyAnswer.parse(await (await fetch(`${second.url}/api/1/history?limit=500`)).json());
    assert.ok(changes.length >= confirmed && confirmed >= 20);
    assert.equal(readdirSync(join(place.dataDirectory, "backups")).filter((name) => name.endsWith(".db")).length, 1);
  });

  for (const signal of ["SIGINT", "SIGTERM"]) {
    it(`closes everything with ${signal}, so that the data can be moved`, async (t) => {
      const place = workspace(t);
      const { child, url } = await launch(place, "--create");
      assert.equal((await send(url, 1)).status, 201);
      child.send(signal);
      assert.deepEqual(await once(child, "exit"), [0, null]);
      renameSync(place.dataDirectory, `${place.dataDirectory}-moved`);
      assert.deepEqual(readdirSync(`${place.dataDirectory}-moved`).sort(), ["content.db", "in-use.lock", "personal.db"]);
    });
  }
});

/** What a person does: copies the command from a message, as it is, and answers. */
function follow(message: string, answer: string, name = "recover"): { status: number | null; stdout: string; stderr: string } {
  const command = message.split("\n").findLast((line) => line.startsWith("  node ") && line.includes(`cli.ts" ${name} `));
  assert.ok(command, `there is no command in: ${message}`);
  const { status, stdout, stderr } = spawnSync(command.trim(), { encoding: "utf8", shell: true, input: `${answer}\n` });
  return { status, stdout, stderr };
}

describe("recovering a study by following only the messages", () => {
  async function studyOf(t: TestContext) {
    const outer = workspace(t);
    // With a space, as the folders of a person can have.
    const place = { ...outer, dataDirectory: join(outer.dataDirectory, "mi estudio") };
    const second = join(outer.dataDirectory, "..", "otro disco");
    const session = async (count: number, ...more: string[]) => {
      const { child, url } = await launch(place, "--second", second, ...more);
      for (let number = count; number < count + 3; number += 1) assert.equal((await send(url, number)).status, 201);
      child.send("SIGTERM");
      await once(child, "exit");
    };
    await session(1, "--create");
    await session(4);
    await session(7);
    const personal = join(place.dataDirectory, "personal.db");
    const start = () => run("start", "--data", place.dataDirectory, "--second", second, "--content", place.contentDirectory, "--port", "0");
    const changes = async () => {
      const { child, url, lines } = await launch(place, "--second", second);
      const found = historyAnswer.parse(await (await fetch(`${url}/api/1/history`)).json()).changes.length;
      assert.equal((await send(url, 100 + found)).status, 201);
      child.send("SIGTERM");
      await once(child, "exit");
      return { found, said: lines.join("") };
    };
    return { place, second, personal, start, changes };
  }

  it("works from the damage to going on, and only after a yes", async (t) => {
    const { place, personal, start, changes } = await studyOf(t);
    changeLetter(personal, "physics.rea");
    const failed = start();
    assert.equal(failed.status, 1);
    assert.match(failed.stderr, /is damaged[^]*has 6 changes[^]*recover --data ".*mi estudio" --second ".*otro disco"/);
    const before = readFileSync(personal);
    for (const answer of ["", "no"]) {
      const refused = follow(failed.stderr, answer);
      assert.match(refused.stdout, /has 6 changes[^]*The study has 3 changes that the copy does not have\. They would be missing[^]*Nothing was changed\./);
      assert.deepEqual(readFileSync(personal), before);
    }
    const recovered = follow(failed.stderr, "yes");
    assert.equal(recovered.status, 0, recovered.stderr);
    assert.match(recovered.stdout, /Restored 6 changes[^]*What the copy does not have, 3 changes, is only in .*replaced-.*-personal\.db/);
    assert.deepEqual(readFileSync(join(place.dataDirectory, readdirSync(place.dataDirectory).find((name) => name.startsWith("replaced-")) ?? "")), before);
    assert.equal((await changes()).found, 6);
    assert.match(run("recover", "--data", place.dataDirectory).stdout, /as it was written, and has everything that the copies have\./);
  });

  for (const [name, spoil] of [
    ["the database is gone", (file: string) => renameSync(file, `${file}-gone`)],
    ["the database is empty", (file: string) => writeFileSync(file, "")],
    ["a restore was interrupted", (file: string) => {
      renameSync(file, join(dirname(file), "replaced-2027-01-15T08-01-40-000Z-personal.db"));
      writeFileSync(join(dirname(file), "restoring.partial"), "half");
    }],
  ] as const) {
    it(`works when ${name}, without suggesting to create another`, async (t) => {
      const { personal, start, changes } = await studyOf(t);
      spoil(personal);
      const { status, stderr } = start();
      assert.equal(status, 1);
      assert.doesNotMatch(stderr, /--create/);
      const recovered = follow(stderr, "sí");
      assert.match(recovered.stdout, /what was recorded after that copy would be missing[^]*Restored 6 changes/);
      assert.equal((await changes()).found, 6);
    });
  }

  describe("when an older study took the place of the last one, and something was recorded on it (N1, R1)", () => {
    async function olderStudyOf(t: TestContext) {
      const place = await studyOf(t);
      const [older = ""] = readdirSync(place.second).filter((name) => name.endsWith(".db")).sort();
      writeFileSync(place.personal, readFileSync(join(place.second, older)));
      const { found, said } = await place.changes();
      assert.equal(found, 3);
      assert.match(said, /Attention: a copy of .*, with 6 changes, has 3 that this study does not have\./);
      return place;
    }

    it("is said each time until the changes are back, and what each side loses before asking", async (t) => {
      const { place, changes } = await olderStudyOf(t);
      const { stdout: warning } = run("backup", "--data", place.dataDirectory);
      assert.match(warning, /has 3 that this study does not have\. The study has 1 that the copy does not have/);
      assert.match(follow(warning, "no").stdout, /3 changes that the study does not have\. They would come back[^]*has 1 change that the copy does not have\. They would be missing[^]*Nothing was changed/);
      assert.match(follow(warning, "yes").stdout, /Restored 6 changes[^]*What the copy does not have, 1 change, is only in .*replaced-/);
      const { found, said } = await changes();
      assert.equal(found, 6);
      assert.doesNotMatch(said, /Attention/);
    });

    it("is not said again once the person answers that it was on purpose", async (t) => {
      const { place, changes } = await olderStudyOf(t);
      const { stdout: warning } = run("backup", "--data", place.dataDirectory);
      const kept = follow(warning, "", "keep");
      assert.equal(kept.status, 0, kept.stderr);
      assert.match(kept.stdout, /stays as it is/);
      for (const expected of [4, 5]) {
        const { found, said } = await changes();
        assert.equal(found, expected);
        assert.doesNotMatch(said, /Attention/);
      }
      assert.match(run("recover", "--data", place.dataDirectory).stdout, /except what you said to know about[^]*use restore[^]*Nothing was changed/);
      const wrong = run("keep", "personal-2027-01-15T08-01-40-000Z.db", "--data", place.dataDirectory);
      assert.equal(wrong.status, 1);
      assert.match(wrong.stderr, /not a copy with changes/);
    });
  });

  it("says what to do when no copy is good", async (t) => {
    const { place, personal } = await studyOf(t);
    const folder = join(place.dataDirectory, "backups");
    for (const file of [personal, ...readdirSync(folder).filter((name) => name.endsWith(".db")).map((name) => join(folder, name))]) changeLetter(file, "physics.rea");
    const { status, stdout, stderr } = run("recover", "--data", place.dataDirectory);
    assert.equal(status, 1);
    assert.match(stdout, /is damaged too/);
    assert.match(stderr, /no good copy.*Nothing was changed.*--second/);
  });
});

describe("advice", () => {
  /** What it finds is not there: only the command matters. */
  const recoverWith = (folders: BackupFolders) =>
    adviceFor(new StorageError("restore-interrupted", ""), "start", folders).split("\n").at(-1) ?? "";

  it("gives folders that end with a backslash so that they arrive whole, and the others as they are", () => {
    const [dataDirectory, plain] = [join(tmpdir(), "no study"), join(tmpdir(), "no disk")];
    assert.ok(recoverWith({ dataDirectory, second: "E:\\" }).endsWith(' --second "E:\\\\"'));
    assert.ok(recoverWith({ dataDirectory, second: plain }).endsWith(` recover --data "${dataDirectory}" --second "${plain}"`));
    // As the system gives them to a program.
    const line = recoverWith({ dataDirectory, second: `${plain}\\` }).replace(/^ *node ".*?" /, `node -p "JSON.stringify(process.argv.slice(1))" -- `);
    if (process.platform !== "win32") return;
    const { stdout } = spawnSync(line, { encoding: "utf8", shell: true });
    assert.deepEqual(JSON.parse(stdout), ["recover", "--data", dataDirectory, "--second", `${plain}\\`]);
  });

  /** Commands started from now on cannot list a folder, as if there were no permission. */
  function makeUnreadable(t: TestContext, place: Workspace, folder: string): void {
    mkdirSync(folder, { recursive: true });
    const patch = join(place.dataDirectory, "..", "patch.mjs");
    writeFileSync(patch, `import fs from "node:fs"; import { syncBuiltinESMExports } from "node:module"; const { readdirSync } = fs;
      fs.readdirSync = (path, ...rest) => {
        if (path === ${JSON.stringify(folder)}) throw Object.assign(new Error("EACCES: permission denied"), { code: "EACCES", syscall: "scandir" });
        return readdirSync(path, ...rest);
      };
      syncBuiltinESMExports();`);
    const before = process.env["NODE_OPTIONS"];
    process.env["NODE_OPTIONS"] = `--import ${pathToFileURL(patch).href}`;
    t.after(() => {
      if (before === undefined) delete process.env["NODE_OPTIONS"];
      else process.env["NODE_OPTIONS"] = before;
    });
  }

  async function recorded(t: TestContext): Promise<Workspace & { second: string }> {
    const place = workspace(t);
    const study = place.create();
    await study.content.refresh();
    record(study, 1, task("physics.read", "completed"));
    study.close();
    return { ...place, second: join(place.dataDirectory, "..", "second") };
  }

  it("does not hide what is wrong when the copies cannot be read", async (t) => {
    const place = await recorded(t);
    const { dataDirectory, contentDirectory, second } = place;
    changeLetter(join(dataDirectory, "personal.db"), "physics.rea");
    makeUnreadable(t, place, second);
    const { status, stderr } = run("start", "--data", dataDirectory, "--second", second, "--content", contentDirectory, "--port", "0", "--unattended");
    assert.equal(status, 1);
    for (const said of [stderr, readFileSync(join(dataDirectory, "service.log"), "utf8")]) assert.match(said, /personal\.db is damaged[^]* recover --data/);
    renameSync(join(dataDirectory, "personal.db"), join(dataDirectory, "gone"));
    const missing = run("start", "--data", dataDirectory, "--second", second, "--port", "0").stderr;
    assert.match(missing, / recover --data/);
    assert.doesNotMatch(missing, /--create/);
  });

  it("does not speak of the study when only the copy of the content is damaged", async (t) => {
    const { dataDirectory, contentDirectory } = await recorded(t);
    writeFileSync(join(dataDirectory, "content.db"), "this is not a database, and it is long enough to be read as a header".repeat(20));
    const { status, stderr } = run("start", "--data", dataDirectory, "--content", contentDirectory, "--port", "0");
    assert.equal(status, 1);
    assert.match(stderr, /content\.db.*delete it/);
    assert.doesNotMatch(stderr, /recover/);
  });

  it("is missing, and the service starts and answers, when the second folder cannot be read", async (t) => {
    const place = await recorded(t);
    makeUnreadable(t, place, place.second);
    const { url, lines } = await launch(place, "--second", place.second);
    assert.equal((await fetch(`${url}/api/1/content`)).status, 200);
    assert.match(lines.join(""), /The second copy failed[^]*The copies could not be looked at\. EACCES[^]*The data is in/);
  });
});

describe("the other commands", () => {
  it("back up, export and restore the same study, and never replace without confirmation", async (t) => {
    const place = workspace(t);
    const study = place.create();
    await study.content.refresh();
    record(study, 1, task("physics.read", "completed"));
    study.close();
    const { dataDirectory } = place;
    const at = (name: string) => join(dataDirectory, "..", name);
    const backup = run("backup", "--data", dataDirectory, "--second", at("second"));
    assert.equal(backup.status, 0, backup.stderr);
    const [copy = ""] = readdirSync(at("second")).filter((name) => name.endsWith(".db"));
    assert.match(backup.stdout, /same volume/);
    assert.ok(backup.stdout.includes(copy));

    const file = join(at("second"), copy);
    const restored = run("restore", file, "--data", at("restored"));
    assert.equal(restored.status, 0, restored.stderr);
    for (const [from, to] of [[dataDirectory, "one"], [at("restored"), "two"]] as const) assert.equal(run("export", at(to), "--data", from).status, 0);
    for (const name of readdirSync(at("one"))) assert.deepEqual(readFileSync(join(at("two"), name)), readFileSync(join(at("one"), name)));

    const refused = run("restore", file, "--data", dataDirectory);
    assert.equal(refused.status, 1);
    assert.match(refused.stderr, /--replace/);
    assert.match(run("restore", file, "--data", dataDirectory, "--replace").stdout, /replaced-.*-personal\.db/);
  });

  it("do not suggest to create a study where that would hide a loss (F7)", async (t) => {
    const { dataDirectory, create } = workspace(t);
    create().close();
    const empty = join(dataDirectory, "empty.db");
    writeFileSync(empty, "");
    for (const wrong of [empty, dataDirectory]) {
      const { status, stderr } = run("restore", wrong, "--data", join(dataDirectory, "..", "other"));
      assert.equal(status, 1);
      assert.doesNotMatch(stderr, /--create/);
    }
    assert.match(run("backup", "--data", dataDirectory, "--second", dataDirectory).stderr, /not a second place/);
  });

  it("explain themselves, and what is wrong with what was typed", () => {
    const help = run("--help");
    assert.equal(help.status, 0);
    for (const command of ["start", "backup", "recover", "keep", "restore", "export"]) {
      assert.match(help.stdout, new RegExp(`^  ${command} `, "m"));
      const one = run(command, "--help");
      assert.equal(one.status, 0);
      assert.match(one.stdout, /--data/);
    }
    for (const args of [[], ["other"], ["start", "--other"], ["start", "extra"], ["restore"], ["start", "--port", "x"], ["start", "--port", "70000"]]) {
      const wrong = run(...args);
      assert.equal(wrong.status, 2, args.join(" "));
      assert.match(wrong.stderr, /--help/);
    }
  });

  it("do not put personal data in the repository, nor where another program synchronizes it", () => {
    const repository = fileURLToPath(new URL("../../..", import.meta.url));
    const inside = run("start", "--create", "--data", join(repository, "data"));
    assert.equal(inside.status, 1);
    assert.match(inside.stderr, /repository/);
    assert.ok(!existsSync(join(repository, "data")));
    assert.match(run("export", join(repository, "out"), "--data", repository).stderr, /repository/);

    const cloud = join(repository, "..", "cloud");
    assert.match(whyUnsafe(join(cloud, "study"), { OneDrive: cloud }) ?? "", /OneDrive/);
    assert.equal(whyUnsafe(`${cloud}-other`, { OneDrive: cloud }), undefined);
    assert.equal(defaultDataDirectory("win32", { LOCALAPPDATA: "C:\\Local" }, "C:\\Users\\a"), join("C:\\Local", "Atril"));
    assert.equal(defaultDataDirectory("linux", {}, "/home/a"), join("/home/a", ".local", "share", "atril"));
    assert.equal(defaultDataDirectory("linux", { XDG_DATA_HOME: "" }, "/home/a"), join("/home/a", ".local", "share", "atril"));
    assert.equal(defaultDataDirectory("win32", { LOCALAPPDATA: "" }, "C:\\Users\\a"), join("C:\\Users\\a", "AppData", "Local", "Atril"));
  });
});
