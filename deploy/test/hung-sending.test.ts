import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { TestContext } from "node:test";
import { pathToFileURL } from "node:url";
import { ask } from "../src/control.ts";
import { connect } from "../src/github/connect.ts";
import { readSendState } from "../src/github/connection.ts";
import { describeGithub } from "../src/github/describe.ts";
import { isDue, newestName } from "../src/github/due.ts";
import { send } from "../src/github/send.ts";
import { sendApart } from "../src/github/send-apart.ts";
import { supervise } from "../src/supervisor.ts";
import { activate, isAlive, place, pretend, served, until } from "./fixtures.ts";
import { pretendGithub } from "./github-fixture.ts";
import { it } from "./it.ts";
import { studyIn } from "./study-fixture.ts";

const HOUR_MS = 60 * 60 * 1000;

/** A connection that worked once, and something new to send. From then on each sending waits for a promise that is lost, and has a child. */
async function hung(t: TestContext) {
  const at = await place(t);
  const root = dirname(at.home.folder);
  const { gh } = await pretendGithub(t, root);
  const study = studyIn(at.data);
  await study.create();
  await connect(at.home, { gh, confirm: () => Promise.resolve(true), say: () => undefined });
  await study.write(0, "Uno");
  await send(at.home);
  await study.write(1, "Dos");
  const file = join(root, "pids.txt");
  const patch = join(root, "patch.mjs");
  writeFileSync(patch, `import { spawn } from "node:child_process"; import { writeFileSync } from "node:fs";
    globalThis.fetch = () => {
      const child = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], { stdio: "ignore", env: { ...process.env, NODE_OPTIONS: "" } });
      writeFileSync(${JSON.stringify(file)}, process.pid + " " + child.pid + ".", { flush: true });
      return new Promise(() => {});
    };`);
  const heal = () => { delete process.env["NODE_OPTIONS"]; };
  process.env["NODE_OPTIONS"] = `--import=${pathToFileURL(patch).href}`;
  t.after(heal);
  const pids = () => existsSync(file) ? /^(\d+) (\d+)\.$/.exec(readFileSync(file, "utf8"))?.slice(1).map(Number) ?? [] : [];
  t.after(() => { for (const pid of pids().filter(isAlive)) process.kill(pid); });
  return { ...at, heal, pids, hasBegun: () => until(() => Promise.resolve(pids().length === 2)) };
}

it("ends a sending that never ends, writes it down, warns after days without copies, and the next one works", async (t) => {
  const { home, data, heal, pids, hasBegun } = await hung(t);
  const before = readSendState(home);
  assert.ok(before.lastWell);
  const now = new Date(Date.parse(before.lastWell) + 8 * 24 * HOUR_MS);
  const cutting = new AbortController();
  const shown: string[] = [];
  const sending = sendApart(home, { signal: cutting.signal, now: () => now, notify: (text) => shown.push(text) > 0 });
  await hasBegun();
  cutting.abort(new DOMException("", "TimeoutError"));
  assert.equal(await sending, false);

  const problem = "El envío a GitHub tardó más de 2 horas, así que lo corté. Se prueba de nuevo más tarde.";
  const state = readSendState(home);
  assert.deepEqual(state, { ...before, lastTry: now.toISOString(), seen: newestName(data), problem, warnedAt: now.toISOString() });
  assert.deepEqual(shown, [`Hace 8 días que tus copias no llegan a GitHub. ${problem}`]);
  assert.ok(describeGithub(home, now).join("\n").includes(problem));
  // At the time of any other failure.
  assert.equal(isDue(state, newestName(data), new Date(now.getTime() + HOUR_MS / 2)), false);
  assert.equal(isDue(state, newestName(data), new Date(now.getTime() + HOUR_MS)), true);
  await until(() => Promise.resolve(!pids().some(isAlive)));

  heal();
  assert.equal(await sendApart(home, { now: () => new Date(now.getTime() + HOUR_MS), notify: () => false }), true);
  assert.deepEqual([readSendState(home).problem, readSendState(home).sent?.changes], [null, 2]);
});

it("stops Atril while a sending hangs, and leaves nothing of it", async (t) => {
  const { home, url, pids, hasBegun } = await hung(t);
  pretend(home, "one");
  activate(home, "one");
  const running = supervise(home, { copiesEveryMs: 100 });
  await until(async () => await served(url) === "one");
  await hasBegun();
  await ask(home, "stop");
  assert.equal(await running, 0);
  await until(() => Promise.resolve(!pids().some(isAlive)));
});
