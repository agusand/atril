import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { closeSync, cpSync, existsSync, mkdirSync, openSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { text } from "node:stream/consumers";
import { describe, type TestContext } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { alone, ask } from "../src/control.ts";
import { bring } from "../src/github/bring.ts";
import { connect, disconnect } from "../src/github/connect.ts";
import { filesOf, NEVER_SENT, readConnection, readSendState } from "../src/github/connection.ts";
import { describeGithub } from "../src/github/describe.ts";
import { isDue, whyWarn } from "../src/github/due.ts";
import { compressedOf, look, replaceThere } from "../src/github/remote.ts";
import { send } from "../src/github/send.ts";
import { chooseKept, type ShelvedCopy } from "../src/github/shelf.ts";
import { warnIfNeeded } from "../src/github/warn.ts";
import { homeFrom, writeJson, type Home } from "../src/home.ts";
import { supervise } from "../src/supervisor.ts";
import { activate, place, pretend, repository, served, until } from "./fixtures.ts";
import { git, pretendGithub, putSomethingElse } from "./github-fixture.ts";
import { it } from "./it.ts";
import { studyIn } from "./study-fixture.ts";

const cli = fileURLToPath(new URL("../src/cli.ts", import.meta.url));

async function world(t: TestContext) {
  const at = await place(t);
  const root = dirname(at.home.folder);
  const github = await pretendGithub(t, root);
  const said: string[] = [];
  const connectIt = (home: Home = at.home, answer = true, mustExist = false) =>
    connect(home, { gh: github.gh, confirm: () => Promise.resolve(answer), say: (line) => said.push(line), mustExist });
  return { ...at, root, github, said, connectIt, study: studyIn(at.data) };
}

async function connected(t: TestContext) {
  const all = await world(t);
  await all.study.create();
  await all.connectIt();
  const remote = all.github.repositories.get("ana/atril-copias");
  assert.ok(remote);
  const index = (): { latest: string; copies: ShelvedCopy[] } => JSON.parse(git(remote.folder, "show", "copias:atril.json"));
  return { ...all, remote, index, names: () => index().copies.map(({ name }) => name) };
}

describe("connecting with GitHub", () => {
  it("says what, where and who before a yes, and then makes a private repository with an access only for it", async (t) => {
    const { home, github, said, connectIt } = await world(t);
    assert.equal(await connectIt(), true);
    const text = said.join("\n");
    assert.match(text, /borraste/);
    assert.match(text, /ana\/atril-copias/);
    assert.match(text, /GitHub.*orden/s);
    const made = github.repositories.get("ana/atril-copias");
    assert.equal(made?.isPrivate, true);
    assert.equal(made.accesses.length, 1);
    assert.equal(readConnection(home)?.accessId, made.accesses[0]);
    assert.match(github.calls.join("\n"), /repos\/ana\/atril-copias\/keys .*ssh-ed25519 .*read_only=false/);
    assert.doesNotMatch(text + github.calls.join("\n"), /PRIVATE/);
    // Only this user, and nobody by inheritance.
    for (const name of readdirSync(home.github)) {
      const allowed = spawnSync("icacls", [join(home.github, name)], { encoding: "utf8" }).stdout.match(/\S+:\([^\r\n]*\)/g);
      assert.equal(allowed?.length, 1, name);
      assert.ok(allowed[0].toLowerCase().includes(`${process.env["USERNAME"]?.toLowerCase()}:`));
    }
  });

  it("says before a yes what stays in GitHub, how to delete it, and what losing the account means", async (t) => {
    const { home, said, connectIt } = await world(t);
    await connectIt(home, false);
    const text = said.join("\n");
    assert.match(text, /GitHub las borra cuando quiere, no en el momento/);
    assert.match(text, /[Dd]esconectar no borra nada.*https:\/\/github\.com\/ana\/atril-copias\/settings/);
    assert.match(text, /si perdés tu cuenta de GitHub, perdés esta copia/);
  });

  it("does not connect with a repository that anyone can see, whatever gh says", async (t) => {
    const { home, github, said, connectIt } = await world(t);
    const { gh } = github;
    github.gh = (...args) => {
      const answer = gh(...args);
      const made = github.repositories.get("ana/atril-copias");
      if (args.includes("user/repos") && made !== undefined) made.isPrivate = false;
      return answer;
    };
    await assert.rejects(connectIt(), /público/);
    assert.doesNotMatch(said.join("\n"), /Conectado/);
    assert.deepEqual(github.repositories.get("ana/atril-copias")?.accesses, []);
    assert.ok(!existsSync(home.github));
  });

  for (const [what, spoil] of [
    ["there is no answer", (github: Awaited<ReturnType<typeof world>>["github"]) => { github.isOnline = false; }],
    ["GitHub refuses to say it", (github: Awaited<ReturnType<typeof world>>["github"]) => { github.isLimited = true; }],
  ] as const) {
    it(`does not connect when ${what}, and does not promise to try again by itself`, async (t) => {
      const { home, github, connectIt } = await world(t);
      spoil(github);
      await assert.rejects(connectIt(), ({ message }: Error) => {
        assert.match(message, /No pude confirmar que el repositorio ana\/atril-copias sea privado, así que no conecté nada\. Probá de nuevo en un rato: .*conectar$/);
        assert.doesNotMatch(message, /Se prueba de nuevo/);
        return true;
      });
      assert.ok(!existsSync(home.github));
      assert.deepEqual(github.repositories.get("ana/atril-copias")?.accesses, []);
    });
  }

  it("says to try again with the repository that was chosen", async (t) => {
    const { home, github } = await world(t);
    github.isLimited = true;
    await assert.rejects(connect(home, { gh: github.gh, confirm: () => Promise.resolve(true), say: () => undefined, name: "otra" }), /ana\/otra .*conectar --repositorio otra$/);
  });

  for (const [what, left] of [["empty", ""], ["full of zeros", "\0".repeat(90)], ["cut in the middle", "ssh-ed25519 "]] as const) {
    it(`takes away no key of others when the one of a connection that was cut is ${what}, and says it`, async (t) => {
      const { home, github, remote, said } = await connected(t);
      // The access that there is belongs to another computer, and here only the half done one is left.
      renameSync(home.github, `${home.github}.new`);
      writeFileSync(join(`${home.github}.new`, "access.pub"), left);
      const before = [...remote.accesses];
      assert.equal(before.length, 1);
      said.length = 0;
      await disconnect(home, { gh: github.gh, say: (line) => said.push(line) });
      assert.deepEqual(remote.accesses, before);
      assert.match(said.join("\n"), /https:\/\/github\.com\/ana\/atril-copias\/settings\/keys/);
      assert.ok(!existsSync(`${home.github}.new`));
    });
  }

  for (const [what, after] of [
    ["disconnecting", async ({ home, github, said }: Awaited<ReturnType<typeof world>>) => {
      await disconnect(home, { gh: github.gh, say: (line) => said.push(line) });
      assert.match(said.join("\n"), /a medias/);
      assert.deepEqual(github.repositories.get("ana/atril-copias")?.accesses, []);
    }],
    ["connecting again", async ({ github, connectIt }: Awaited<ReturnType<typeof world>>) => {
      await connectIt();
      assert.deepEqual(github.repositories.get("ana/atril-copias")?.accesses, [2]);
    }],
  ] as const) {
    it(`takes away, when ${what}, the key of a connection that was cut after GitHub got it`, async (t) => {
      const all = await world(t);
      const { home, github, root } = all;
      const { gh } = github;
      const [half, seen] = [`${home.github}.new`, join(root, "cut")];
      github.gh = (...args) => {
        const answer = gh(...args);
        if (!args.includes("POST") || !args.some((arg) => arg.endsWith("/keys"))) return answer;
        cpSync(half, seen, { recursive: true });
        throw new Error("The computer turned off.");
      };
      await assert.rejects(all.connectIt());
      github.gh = gh;
      renameSync(seen, half);
      assert.deepEqual(github.repositories.get("ana/atril-copias")?.accesses, [1]);
      await after(all);
      assert.ok(!existsSync(half));
    });
  }

  it("does nothing without a yes", async (t) => {
    const { home, github, connectIt } = await world(t);
    assert.equal(await connectIt(home, false), false);
    assert.equal(github.repositories.size, 0);
    assert.ok(!existsSync(home.github));
  });

  for (const [what, prepare, message] of [
    ["is public", (create: (name: string, isPrivate?: boolean) => { folder: string }) => { create("atril-copias", false); }, /público/],
    ["has another branch", (create: (name: string, isPrivate?: boolean) => { folder: string }) => { putSomethingElse(create("atril-copias").folder, "main", "a.txt"); }, /otra cosa/],
    ["has a branch with the same name", (create: (name: string, isPrivate?: boolean) => { folder: string }) => { putSomethingElse(create("atril-copias").folder, "copias", "atril.json"); }, /otra cosa/],
  ] as const) {
    it(`refuses a repository that ${what}, and leaves it as it is`, async (t) => {
      const { home, github, connectIt } = await world(t);
      prepare(github.create);
      await assert.rejects(connectIt(), message);
      assert.deepEqual(github.repositories.get("ana/atril-copias")?.accesses, []);
      assert.ok(!existsSync(home.github));
    });
  }

  for (const [command, message] of [["enviar", /no está conectada.*conectar/], ["desconectar", /no estaba conectada/]] as const) {
    it(`${command} says that there is no connection`, async (t) => {
      const { home } = await world(t);
      const { stdout, stderr } = spawnSync(process.execPath, [cli, command], { encoding: "utf8", env: { ...process.env, ATRIL_HOME: home.folder } });
      assert.match(stdout + stderr, message);
    });
  }

  it("says what to do when gh has no account, and does not create anything when copies were expected", async (t) => {
    const { home, github, connectIt } = await world(t);
    await assert.rejects(connectIt(home, true, true), /No encuentro/);
    assert.equal(github.repositories.size, 0);
    github.isLoggedIn = false;
    await assert.rejects(connectIt(), /gh auth login/);
  });

  it("names the others who can read a repository that is used again, and leaves only one access", async (t) => {
    const { home, github, said, remote, connectIt, study } = await connected(t);
    await study.write(0, "Uno");
    await send(home);
    github.others.push("beto");
    said.length = 0;
    await connectIt();
    assert.match(said.join("\n"), /beto/);
    assert.equal(remote.accesses.length, 1);
    assert.equal((await send(home)).status, "already-there");
  });

  it("waits its turn while a copy is being sent, and changes nothing", async (t) => {
    const { home, github, remote, connectIt } = await connected(t);
    const { connection, state } = filesOf(home);
    writeJson(state, { ...NEVER_SENT, lastWell: "2027-01-01T00:00:00.000Z", problem: "x" });
    const before = [readFileSync(connection, "utf8"), readFileSync(state, "utf8"), [...remote.accesses]];
    await alone(home, async () => {
      await assert.rejects(connectIt(), /enviando o trayendo/);
      await assert.rejects(disconnect(home, { gh: github.gh, say: () => undefined }), /enviando o trayendo/);
      await assert.rejects(warnIfNeeded(home, new Date("2027-03-01T00:00:00Z"), () => true), /enviando o trayendo/);
    }, "copies");
    assert.deepEqual([readFileSync(connection, "utf8"), readFileSync(state, "utf8"), remote.accesses], before);
  });

  it("leaves the connection that there was when the new one cannot take its place", async (t) => {
    const { home, study, remote, connectIt } = await connected(t);
    const { connection } = filesOf(home);
    const before = [readFileSync(connection, "utf8"), [...remote.accesses]];
    // Windows does not move a folder that has an open file.
    const open = openSync(connection, "r");
    try {
      await assert.rejects(connectIt());
    } finally {
      closeSync(open);
    }
    assert.deepEqual([readFileSync(connection, "utf8"), remote.accesses], before);
    await study.write(0, "Uno");
    assert.equal((await send(home)).status, "sent");
    await connectIt();
    assert.deepEqual(readdirSync(home.folder).filter((name) => name.startsWith("github")), ["github"]);
  });

  it("takes away the access and what is here, and not the copies", async (t) => {
    const { home, github, remote, said, study, names } = await connected(t);
    await study.write(0, "Uno");
    await send(home);
    await disconnect(home, { gh: github.gh, say: (line) => said.push(line) });
    assert.deepEqual(remote.accesses, []);
    assert.ok(!existsSync(home.github));
    assert.equal(names().length, 1);
  });

  it("takes away what is here also without an account, and says how to take away the access by hand", async (t) => {
    const { home, github, remote, said } = await connected(t);
    github.isLoggedIn = false;
    await disconnect(home, { gh: github.gh, say: (line) => said.push(line) });
    assert.equal(remote.accesses.length, 1);
    assert.ok(!existsSync(home.github));
    assert.match(said.join("\n"), /ana\/atril-copias\/settings\/keys/);
  });
});

describe("sending the newest copy", () => {
  it("leaves one commit with the copies, and does not send twice the same", async (t) => {
    const { home, study, remote, index } = await connected(t);
    assert.deepEqual(await send(home), { status: "nothing-yet" });
    const first = await study.write(0, "Uno", "Dos");
    assert.deepEqual(await send(home), { status: "sent", changes: 2, apart: 0 });
    const before = git(remote.folder, "rev-parse", "copias");
    assert.deepEqual(await send(home), { status: "already-there", changes: 2, apart: 0 });
    assert.equal(git(remote.folder, "rev-parse", "copias"), before);
    const second = await study.write(1, "Tres");
    assert.deepEqual(await send(home), { status: "sent", changes: 3, apart: 0 });
    assert.equal(git(remote.folder, "rev-list", "--count", "copias"), "1");
    assert.equal(index().latest, second);
    assert.deepEqual(index().copies.map(({ name }) => name).sort(), [first, second].sort());
    assert.equal(readSendState(home).sent?.name, second);
    assert.match(git(remote.folder, "show", "copias:LEEME.md"), /copy \/b/);
  });

  it("goes on after the computer turned off while the cache was being written", async (t) => {
    const { home, study } = await connected(t);
    await study.write(0, "Uno");
    await send(home);
    const refs = join(filesOf(home).cache, "refs", "atril");
    mkdirSync(refs, { recursive: true });
    writeFileSync(join(refs, "there.lock"), "");
    await study.write(1, "Dos");
    assert.deepEqual(await send(home), { status: "sent", changes: 2, apart: 0 });
  });

  it("keeps the better copy when an older or an empty study takes its place", async (t) => {
    const { home, data, study, names } = await connected(t);
    const old = await study.write(0, "Uno");
    await send(home);
    const good = await study.write(1, "Dos", "Tres");
    await send(home);
    cpSync(join(data, "backups", old), join(data, "personal.db"));
    rmSync(join(data, "backups"), { recursive: true });
    for (let day = 2; day < 14; day += 1) {
      await study.write(day, `Otra ${day}`);
      const sent = await send(home);
      assert.equal(sent.status === "sent" && sent.apart, 1);
    }
    assert.ok(names().includes(good));
    assert.equal(names().length, 8, names().join("\n"));

    renameSync(data, `${data}-lost`);
    await study.create();
    const poor = await study.write(40, "Desde cero");
    await send(home);
    assert.ok(names().includes(good) && names().includes(poor));
    // The one with more study, and not the last one that was sent.
    const { copy, isLatest, other } = await bring(home);
    assert.deepEqual([copy.changes, isLatest], [13, false]);
    // There are two more: what was lost with the older copy, and the one that began from nothing. The one with more is said.
    assert.deepEqual([other?.name, other?.changes], [good, 3]);
  });

  it("does not take away what another computer sent meanwhile", async (t) => {
    const { root, home, study, connectIt, names } = await connected(t);
    const here = await study.write(0, "Acá");
    await send(home);
    const other = homeFrom({ ATRIL_HOME: join(root, "otra") });
    const data = join(root, "otro estudio");
    writeJson(other.config, { dataDirectory: data, port: 1, publicAddress: null, second: null, startsWithWindows: true });
    const theirs = studyIn(data);
    await theirs.create();
    await connectIt(other);
    const there = await theirs.write(1, "Allá", "Y más");
    await send(other);
    const again = await study.write(2, "Acá otra vez");
    await send(home);
    assert.deepEqual(names().sort(), [here, there, again].sort());
  });

  it("keeps the last one of 7 days and of 12 months", () => {
    const copies = Array.from({ length: 800 }, (_, index): ShelvedCopy => {
      const time = new Date(Date.UTC(2027, 0, 1) + index * 12 * 60 * 60 * 1000).toISOString();
      return { name: `personal-${time.replace(/[:.]/g, "-")}.db`, time, changes: index + 1, digest: String(index), version: 1, sha256: "", bytes: 1 };
    });
    const names = chooseKept(copies);
    const kept = copies.filter(({ name }) => names.has(name));
    // January 31 is both the last of its month and one of the last 7 days, like the newest one.
    assert.equal(kept.length, 17);
    assert.equal(kept.at(-1), copies.at(-1));
    assert.equal(new Set(kept.map(({ time }) => time.slice(0, 7))).size, 12);
  });

  type Connected = Awaited<ReturnType<typeof connected>>;
  for (const [what, spoil, message] of [
    ["there is no connection", ({ github }: Connected) => { github.isOnline = false; }, /conexión/],
    ["the access was taken away or the repository deleted", ({ remote }: Connected) => { renameSync(remote.folder, `${remote.folder}-gone`); }, /conectar/],
    ["the repository has something that it does not understand", ({ remote }: Connected) => { putSomethingElse(remote.folder, "copias", "atril.json"); }, /no entiendo/],
  ] as const) {
    it(`fails with its reason, keeps what it knew and says it in estado when ${what}`, async (t) => {
      const all = await connected(t);
      await all.study.write(0, "Uno");
      await send(all.home);
      const { lastWell } = readSendState(all.home);
      await all.study.write(1, "Dos");
      spoil(all);
      await assert.rejects(send(all.home), message);
      const state = readSendState(all.home);
      assert.equal(state.lastWell, lastWell);
      assert.match(state.problem ?? "", message);
      assert.match(describeGithub(all.home, new Date()).join("\n"), message);
    });
  }

  it("notices a repository that became public, and sends nothing more until it is connected again", async (t) => {
    const { home, study, remote, connectIt } = await connected(t);
    await study.write(0, "Uno");
    await send(home);
    const before = git(remote.folder, "rev-parse", "copias");
    await study.write(1, "Dos");
    remote.isPrivate = false;
    await assert.rejects(send(home), /PÚBLICO/);
    remote.isPrivate = true;
    await assert.rejects(send(home), /conectar/);
    assert.equal(git(remote.folder, "rev-parse", "copias"), before);
    assert.match(describeGithub(home, new Date()).join("\n"), /PÚBLICO/);
    assert.equal(isDue(readSendState(home), "another", new Date()), false);
    await connectIt();
    assert.equal((await send(home)).status, "sent");
  });

  it("says that the disk is full, and the study does not notice", async (t) => {
    const { home, study, remote } = await connected(t);
    await study.write(0, "Uno");
    const patch = join(home.folder, "patch.mjs");
    writeFileSync(patch, `import fs from "node:fs"; import { syncBuiltinESMExports } from "node:module";
      fs.copyFileSync = () => { throw Object.assign(new Error("ENOSPC: no space left on device"), { code: "ENOSPC" }); }; syncBuiltinESMExports();`);
    const child = spawn(process.execPath, ["--import", pathToFileURL(patch).href, cli, "enviar"], { env: { ...process.env, ATRIL_HOME: home.folder } });
    const [said] = await Promise.all([text(child.stderr), once(child, "exit")]);
    assert.equal(child.exitCode, 1);
    assert.equal(said.trim(), "El disco está lleno. Liberá espacio y probá de nuevo.");
    assert.match(readSendState(home).problem ?? "", /disco está lleno/);
    assert.equal(git(remote.folder, "for-each-ref"), "");
  });

  it("splits what GitHub would refuse, and puts it together again", async (t) => {
    const { home, remote } = await connected(t);
    const connection = readConnection(home);
    assert.ok(connection);
    const compressed = randomBytes(41 * 1024 * 1024);
    const copy: ShelvedCopy = { name: "personal-2027-01-15T08-01-40-000Z.db", time: "2027-01-15T08:01:40.000Z", changes: 1, digest: "a", version: 1, sha256: "", bytes: 1 };
    await replaceThere(home, connection, () => ({ shelf: { latest: copy.name, copies: [copy] }, added: { name: copy.name, compressed } }));
    assert.deepEqual(git(remote.folder, "ls-tree", "--name-only", "copias").split("\n"), ["LEEME.md", "atril.json", `${copy.name}.gz.001`, `${copy.name}.gz.002`]);
    assert.ok(compressedOf(home, look(home, connection), copy.name).equals(compressed));
  });

  it("sends nothing if the repository turns public after the first look, just before the push", async (t) => {
    const { home, github, study, remote } = await connected(t);
    await study.write(0, "Uno");
    github.afterAsking = () => { remote.isPrivate = false; };
    await assert.rejects(send(home), /PÚBLICO/);
    assert.equal(git(remote.folder, "for-each-ref"), "");
    assert.equal(readSendState(home).isPublic, true);
    assert.equal(readSendState(home).sent, null);
  });

  it("says it plainly if the repository turns public while it sends", async (t) => {
    const { home, github, study, remote, names } = await connected(t);
    await study.write(0, "Uno");
    let asked = 0;
    github.afterAsking = () => { asked += 1; if (asked === 2) remote.isPrivate = false; };
    await assert.rejects(send(home), /mientras se enviaba[^]*pudo leer/);
    assert.equal(names().length, 1);
    const state = readSendState(home);
    assert.deepEqual([state.isPublic, state.sent?.changes], [true, 1]);
    assert.match(describeGithub(home, new Date()).join("\n"), /ATENCIÓN.*mientras se enviaba/);
    assert.equal(isDue(state, "another", new Date()), false);
  });

  it("does not send a copy that is damaged", async (t) => {
    const { home, data, study, remote } = await connected(t);
    const file = join(data, "backups", await study.write(0, "Un texto que se va a dañar"));
    const bytes = readFileSync(file);
    bytes.write("X", bytes.indexOf("Un texto que se va"));
    writeFileSync(file, bytes);
    await assert.rejects(send(home), /dañad/);
    assert.equal(git(remote.folder, "for-each-ref"), "");
  });
});

describe("when it is sent and when the person is told", () => {
  const now = new Date("2027-03-10T12:00:00Z");
  const ago = (hours: number) => new Date(now.getTime() - hours * 60 * 60 * 1000).toISOString();
  const well = { ...NEVER_SENT, lastWell: ago(2), lastTry: ago(2), seen: "a" };

  it("is after each new copy, each day, and each hour after a failure", () => {
    assert.equal(isDue(NEVER_SENT, undefined, now), true);
    assert.equal(isDue(well, "a", now), false);
    assert.equal(isDue(well, "b", now), true);
    assert.equal(isDue({ ...well, lastTry: ago(25) }, "a", now), true);
    assert.equal(isDue({ ...well, problem: "x", lastTry: ago(0.5) }, "a", now), false);
    assert.equal(isDue({ ...well, problem: "x" }, "a", now), true);
    // A clock that was ahead and is corrected.
    assert.equal(isDue({ ...well, lastTry: ago(-48) }, "a", now), true);
  });

  it("tells after 7 days without working, once a day, and at once when it is public", () => {
    const failing = { ...well, problem: "Sin conexión." };
    assert.equal(whyWarn({ ...failing, lastWell: ago(6 * 24) }, ago(900), now), undefined);
    assert.match(whyWarn({ ...failing, lastWell: ago(8 * 24) }, ago(900), now) ?? "", /8 días/);
    assert.match(whyWarn({ ...failing, lastWell: null }, ago(9 * 24), now) ?? "", /9 días/);
    assert.equal(whyWarn({ ...failing, lastWell: ago(8 * 24), warnedAt: ago(3) }, ago(900), now), undefined);
    assert.ok(whyWarn({ ...failing, isPublic: true }, ago(900), now));
    assert.equal(whyWarn(well, ago(900), now), undefined);
  });

  it("writes down that it told the person only if Windows showed it", async (t) => {
    const { home } = await connected(t);
    writeJson(filesOf(home).state, { ...NEVER_SENT, lastWell: ago(8 * 24), lastTry: ago(1), problem: "No hay conexión." });
    await warnIfNeeded(home, now, () => false);
    assert.equal(readSendState(home).warnedAt, null);
    const shown: string[] = [];
    const show = (what: string) => shown.push(what) > 0;
    await warnIfNeeded(home, now, show);
    await warnIfNeeded(home, now, show);
    assert.equal(shown.length, 1);
    assert.match(shown[0] ?? "", /8 días.*No hay conexión/);
  });

  it("is said by estado, with how long it has not worked", async (t) => {
    const { home, study } = await connected(t);
    // It looked and all was well, but there was nothing to send.
    assert.deepEqual(await send(home), { status: "nothing-yet" });
    assert.deepEqual(describeGithub(home, new Date()), ["Copia en GitHub: ana/atril-copias, todavía no se envió nada"]);
    await study.write(0, "Uno", "Dos");
    await send(home);
    assert.match(describeGithub(home, new Date()).join("\n"), /ana\/atril-copias.*2 cambios/s);
    writeJson(filesOf(home).state, { ...readSendState(home), lastWell: ago(10 * 24), problem: "No hay conexión." });
    assert.match(describeGithub(home, now).join("\n"), /ATENCIÓN.*10 días/s);
    assert.match(describeGithub(homeFrom({ ATRIL_HOME: "C:\\nothing" }), now).join("\n"), /no está conectada.*conectar/s);
    writeFileSync(filesOf(home).connection, "{ broken");
    assert.match(describeGithub(home, now).join("\n"), /conectar/);
  });

  it("happens when Atril is stopped too, without waiting for it, because it may be on for only an hour", async (t) => {
    const { home, url, study, start } = await connected(t);
    pretend(home, "one");
    activate(home, "one");
    start();
    await until(async () => await served(url) === "one");
    await until(() => Promise.resolve(readSendState(home).lastTry !== null));
    await study.write(0, "Uno");
    const { status, stdout } = spawnSync(process.execPath, [home.launcher, "parar"], { encoding: "utf8" });
    assert.equal(status, 0);
    assert.match(stdout, /GitHub.*no hace falta esperar/);
    await until(() => Promise.resolve(readSendState(home).sent?.changes === 1));
  });

  it("is not promised when Atril is stopped, if the repository was found to be public", async (t) => {
    const { home, url, start } = await connected(t);
    pretend(home, "one");
    activate(home, "one");
    writeJson(filesOf(home).state, { ...NEVER_SENT, lastTry: new Date().toISOString(), problem: "Es PÚBLICO.", isPublic: true });
    start();
    await until(async () => await served(url) === "one");
    const { status, stdout } = spawnSync(process.execPath, [home.launcher, "parar"], { encoding: "utf8" });
    assert.equal(status, 0);
    assert.match(stdout, /ya está en una copia/);
    assert.doesNotMatch(stdout, /GitHub/);
  });

  it("happens by itself while the service runs, which goes on when it fails", async (t) => {
    const { home, url, study, github } = await connected(t);
    pretend(home, "one");
    activate(home, "one");
    await study.write(0, "Uno");
    const running = supervise(home, { copiesEveryMs: 100 });
    await until(async () => await served(url) === "one");
    await until(() => Promise.resolve(readSendState(home).sent?.changes === 1));
    github.isOnline = false;
    await study.write(1, "Dos");
    await until(() => Promise.resolve(readSendState(home).problem !== null));
    assert.equal(await served(url), "one");
    assert.equal((await ask(home, "status"))?.failures, 0);
    await ask(home, "stop");
    assert.equal(await running, 0);
  });
});

describe("losing the computer", () => {
  it("does not recover from another repository than the one that is said", async (t) => {
    const { home } = await connected(t);
    const recover = (...options: string[]) => spawnSync(process.execPath, [cli, "recuperar", ...options], { encoding: "utf8", env: { ...process.env, ATRIL_HOME: home.folder } });
    const without = recover("--repositorio", "otras");
    assert.deepEqual([without.status, without.stdout], [2, ""]);
    assert.match(without.stderr, /"--repositorio" va junto con --github\./);
    const other = recover("--github", "--repositorio", "otras");
    assert.deepEqual([other.status, other.stdout], [1, ""]);
    assert.match(other.stderr, /ana\/atril-copias.*conectar --repositorio otras/);
    // Nothing was sent yet, so it looked in the one that is connected.
    assert.match(recover("--github", "--repositorio", "atril-copias").stderr, /En ana\/atril-copias no hay ninguna copia/);
  });

  it("does not use a copy that arrives different from what was sent", async (t) => {
    const { home, study, remote, index } = await connected(t);
    await study.write(0, "Uno");
    await send(home);
    const { latest, copies } = index();
    const [copy] = copies;
    assert.ok(copy);
    const connection = readConnection(home);
    assert.ok(connection);
    await replaceThere(home, connection, () => ({ shelf: { latest, copies: [{ ...copy, sha256: "0".repeat(64) }] }, added: undefined }));
    assert.equal(git(remote.folder, "rev-list", "--count", "copias"), "1");
    await assert.rejects(bring(home), /llegó distinta/);
    assert.ok(!existsSync(filesOf(home).brought));
  });

  it("brings back the same study, byte by byte in its export", async (t) => {
    const { root, home, data, study, connectIt } = await connected(t);
    await study.write(0, "Primera duda", "Con acentos: ñandú, é, ∫");
    await send(home);
    await study.write(3, "x".repeat(20_000), "La última");
    await send(home);
    const exported = (from: string, name: string) => {
      const folder = join(root, name);
      const { status, stderr } = spawnSync(process.execPath, [join(repository, "packages/server/src/cli.ts"), "export", folder, "--data", from], { encoding: "utf8" });
      assert.equal(status, 0, stderr);
      return Object.fromEntries(readdirSync(folder).sort().map((file) => [file, readFileSync(join(folder, file)).toString("base64")]));
    };
    const before = exported(data, "antes");
    assert.ok(Object.keys(before).length >= 4);
    // The program and the study are gone.
    renameSync(data, `${data}-lost`);
    renameSync(home.folder, `${home.folder}-lost`);

    const newer = homeFrom({ ATRIL_HOME: join(root, "computadora nueva") });
    const there = join(root, "estudio nuevo");
    writeJson(newer.config, { dataDirectory: there, port: 1, publicAddress: null, second: null, startsWithWindows: true });
    // What the command does first when it is not connected. The rest needs no account.
    await connectIt(newer, true, true);
    const run = (input: string) => spawnSync(process.execPath, [cli, "recuperar", "--github"], { encoding: "utf8", input, env: { ...process.env, ATRIL_HOME: newer.folder } });
    const refused = run("no\n");
    assert.match(refused.stdout, /tiene 4 cambios/, refused.stderr);
    assert.match(refused.stdout, /En esta computadora todavía no hay un estudio/);
    assert.doesNotMatch(refused.stdout, /no se puede leer|se perdería|Lo que hay ahora|[ap]\. m\./);
    assert.ok(!existsSync(join(there, "personal.db")));
    const { status, stdout, stderr } = run("sí\n");
    assert.equal(status, 0, stderr);
    assert.match(stdout, /volvió a tener 4 cambios/);
    assert.ok(!existsSync(filesOf(newer).brought));
    assert.deepEqual(exported(there, "después"), before);
    mkdirSync(home.folder, { recursive: true });
  });
});
