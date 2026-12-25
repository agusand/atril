import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { changeRelease } from "../src/change.ts";
import { readConfig } from "../src/config.ts";
import { answer, type Status } from "../src/control.ts";
import { folderOf, Problem, readReleases, writeJson, type Home } from "../src/home.ts";
import { rehearse } from "../src/rehearse.ts";
import { copyStudy } from "../src/service.ts";
import { step } from "../src/step.ts";
import { activate, isAlive, place, pretend, until } from "./fixtures.ts";
import { it } from "./it.ts";

// Nothing that a command waits for can keep it waiting for ever.

const never = new Promise<never>(() => undefined);

/** A release whose service does nothing and never ends. Returns the number of its process, once there is one. */
function pretendHung(home: Home, id: string): () => number {
  pretend(home, id);
  const file = join(home.folder, "hung.txt");
  writeFileSync(join(folderOf(home, id), "packages/server/src/cli.ts"), `import { writeFileSync } from "node:fs"; writeFileSync(${JSON.stringify(file)}, String(process.pid), { flush: true }); setInterval(() => {}, 1000);`);
  return () => {
    const pid = Number(readFileSync(file, "utf8"));
    assert.ok(pid > 0);
    return pid;
  };
}

const hasBegun = (home: Home) => until(() => Promise.resolve(existsSync(join(home.folder, "hung.txt"))));

it("a step ends also when what it waits for is lost, and then says its name", async () => {
  await assert.rejects(step("Espero algo", () => never, { limitMs: 20, settleMs: 20 }), ({ message }: Error) => /^"Espero algo" tardó más de 1 segundo, así que lo corté/.test(message));
});

/** Changes to a release that falls, and whose process does not stop when it is asked to. */
async function changeToOneThatStays(home: Home) {
  pretend(home, "new");
  const status: Status = { release: "new", since: "2027-01-15T08:00:00.000Z", failures: 1, problem: "Port 1 is in use by another program." };
  const controls: ReturnType<typeof answer>[] = [];
  try {
    const changed = await changeRelease(home, { to: "new", stopMs: 500, start: () => { controls.push(answer(home, (order) => order === "status" ? Promise.resolve(status) : never)); } });
    assert.equal(controls.length, 1);
    assert.ok("problem" in changed);
    assert.match(changed.problem, /^El puerto 1 lo está usando otro programa\. Atril no terminó de apagarse/);
    return changed.status;
  } finally {
    for (const control of controls) (await control)?.close();
  }
}

for (const startsWithWindows of [true, false]) {
  it(`leaves the former release as the one to start when the new one does not work and cannot be stopped, if it starts ${startsWithWindows ? "with Windows" : "by hand"}`, async (t) => {
    const { home } = await place(t);
    writeJson(home.config, { ...readConfig(home), startsWithWindows });
    pretend(home, "old");
    const before = activate(home, "old", "older");
    assert.equal(await changeToOneThatStays(home), "not-stopped");
    assert.deepEqual(readReleases(home), before);
  });
}

it("says that the first release could not be stopped, and not only that it is not installed", async (t) => {
  const { home } = await place(t);
  assert.equal(await changeToOneThatStays(home), "nothing-before");
  assert.ok(!existsSync(home.state));
});

it("ends a copy of the study that hangs, and says it", async (t) => {
  const { home } = await place(t);
  const config = readConfig(home);
  assert.ok(config);
  const pid = pretendHung(home, "one");
  const cutting = new AbortController();
  const copying = copyStudy(home, "one", config, cutting.signal);
  void hasBegun(home).then(() => { cutting.abort(new DOMException("", "TimeoutError")); });
  await assert.rejects(copying, /tardó demasiado, así que lo corté\. No se borró nada\./);
  await until(() => Promise.resolve(!isAlive(pid())));
});

it("ends the rehearsal of a release that hangs, and leaves neither its service nor its copy", async (t) => {
  const { home } = await place(t);
  const config = readConfig(home);
  assert.ok(config);
  const pid = pretendHung(home, "one");
  const reason = new Problem("Tardó.");
  const cutting = new AbortController();
  const rehearsing = rehearse(home, config, "one", null, cutting.signal);
  void hasBegun(home).then(() => { cutting.abort(reason); });
  await assert.rejects(rehearsing, reason);
  assert.equal(isAlive(pid()), false);
  assert.ok(!existsSync(home.rehearsal));
});
