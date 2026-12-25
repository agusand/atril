import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe } from "node:test";
import { setTimeout } from "node:timers/promises";
import { readConfig } from "../src/config.ts";
import { ask } from "../src/control.ts";
import { readErrors } from "../src/errors.ts";
import { freePort } from "../src/free-port.ts";
import { writeJson } from "../src/home.ts";
import { supervise } from "../src/supervisor.ts";
import { activate, place, pretend, served, until } from "./fixtures.ts";
import { it } from "./it.ts";

const startsIn = (folder: string) => readFileSync(join(folder, "calls.txt"), "utf8").split("\n").filter((line) => line.includes(" start ")).length;

describe("the process that keeps the service running", () => {
  it("starts it again when it falls, and stops it when asked", async (t) => {
    const { home, url } = await place(t);
    pretend(home, "one");
    activate(home, "one");
    const ended = supervise(home, { retryMs: 10 });
    await until(async () => await served(url) === "one");
    await fetch(`${url}fall`).catch(() => undefined);
    await until(async () => (await ask(home, "status"))?.failures === 1 && await served(url) === "one");
    assert.equal(startsIn(home.folder), 2);
    await ask(home, "stop");
    assert.equal(await served(url), undefined);
    assert.equal(await ended, 0);
    assert.equal(await ask(home, "status"), undefined);
  });

  it("gives up after some falls in a row, and keeps what the service said", async (t) => {
    const { home } = await place(t);
    pretend(home, "one", { falls: { code: 1, says: "Port 1 is in use by another program." } });
    activate(home, "one");
    assert.equal(await supervise(home, { retryMs: 1, limit: 3 }), 1);
    assert.equal(startsIn(home.folder), 3);
    assert.match(readErrors(home).map(({ said }) => said).join("\n"), /(Port 1 is in use[^]*){3}/);
  });

  it("goes on when the list of errors is damaged or cannot be written", async (t) => {
    for (const spoil of [(file: string) => writeFileSync(file, "{ broken"), (file: string) => mkdirSync(join(file, "x"), { recursive: true })]) {
      const { home } = await place(t);
      pretend(home, "one", { falls: { code: 1, says: "Port 1 is in use by another program." } });
      activate(home, "one");
      spoil(home.errors);
      assert.equal(await supervise(home, { retryMs: 1, limit: 2 }), 1);
      assert.equal(startsIn(home.folder), 2);
      assert.ok(Array.isArray(readErrors(home)));
    }
  });

  it("starts again a service that is running and does not answer", async (t) => {
    const { home, url } = await place(t);
    pretend(home, "one");
    activate(home, "one");
    const ended = supervise(home, { retryMs: 10, watchMs: 100 });
    await until(async () => await served(url) === "one");
    // Until the supervisor has seen an answer, it takes the silence for a slow start.
    await setTimeout(1000);
    void fetch(`${url}hang`).catch(() => undefined);
    await until(async () => startsIn(home.folder) === 2 && await served(url) === "one");
    assert.match((await ask(home, "status"))?.problem ?? "", /stopped answering/);
    await ask(home, "stop");
    assert.equal(await ended, 0);
  });

  it("uses the configuration of now each time that it starts the service", async (t) => {
    const { home, url } = await place(t);
    pretend(home, "one", { falls: { code: 1, says: "x" } });
    activate(home, "one");
    const good = readConfig(home);
    assert.ok(good);
    const port = await freePort();
    const ended = supervise(home, { retryMs: 300 });
    await until(async () => (await ask(home, "status"))?.failures === 1);
    pretend(home, "one");
    writeJson(home.config, { ...good, port });
    await until(async () => await served(`http://127.0.0.1:${port}/`) === "one");
    assert.equal(await served(url), undefined);
    await ask(home, "stop");
    await ended;
  });

  it("does not try again when what it was asked is wrong", async (t) => {
    const { home } = await place(t);
    pretend(home, "one", { falls: { code: 2, says: "Unknown option." } });
    activate(home, "one");
    assert.equal(await supervise(home, { retryMs: 1 }), 1);
    assert.equal(startsIn(home.folder), 1);
  });

  it("loads no library, because it takes memory all the time that Atril runs", () => {
    const { stdout, stderr } = spawnSync(process.execPath, ["--input-type=module", "-e", `import { registerHooks } from "node:module";
      registerHooks({ load: (url, context, next) => { if (/node_modules|packages.server.src.(?:copies|protocol|storage)/.test(url)) console.log(url); return next(url, context); } });
      await import(${JSON.stringify(new URL("../src/supervisor.ts", import.meta.url).href)}); console.log("loaded");`], { encoding: "utf8" });
    assert.equal(stdout, "loaded\n", stderr);
  });

  it("is only one: another one ends and leaves the first", async (t) => {
    const { home, url } = await place(t);
    pretend(home, "one");
    activate(home, "one");
    const first = supervise(home);
    await until(async () => await served(url) === "one");
    assert.equal(await supervise(home), 0);
    assert.equal(await served(url), "one");
    assert.equal(startsIn(home.folder), 1);
    await ask(home, "stop");
    await first;
  });

  it("takes the service with it when it is killed, so nothing is left with the port and the study", async (t) => {
    const { home, url } = await place(t);
    pretend(home, "one");
    activate(home, "one");
    const child = spawn(process.execPath, [home.launcher, "supervise"], { stdio: "ignore", windowsHide: true });
    await until(async () => await served(url) === "one");
    child.kill("SIGKILL");
    await once(child, "exit");
    await until(async () => await served(url) === undefined);
  });
});
