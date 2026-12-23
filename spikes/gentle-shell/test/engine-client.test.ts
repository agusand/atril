import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { test, type TestContext } from "node:test";
import { EngineClient, EngineError, type EngineErrorKind } from "../src/engine-client.ts";
import type { EngineEvent } from "../src/engine-records.ts";

const FAKE_ENGINE = fileURLToPath(new URL("fake-engine.ts", import.meta.url));
const WATCHDOG_MS = 10_000;

function startFake(t: TestContext, ...extraArgs: string[]): EngineClient {
  const client = EngineClient.start({
    command: process.execPath,
    args: [FAKE_ENGINE, ...extraArgs],
    cwd: tmpdir(),
    env: process.env,
  });
  t.after(() => client.close(WATCHDOG_MS));
  return client;
}

function failsWith(kind: EngineErrorKind, message: RegExp): (error: unknown) => boolean {
  return (error) => {
    assert.ok(error instanceof EngineError);
    assert.equal(error.kind, kind);
    assert.match(error.message, message);
    return true;
  };
}

function text(events: readonly EngineEvent[]): string {
  return events.map((event) => (event.kind === "text-delta" ? event.delta : "")).join("");
}

test("records split only on LF: a cut UTF-8 character, U+2028 and CRLF survive", async (t) => {
  const events = await startFake(t).run({ message: "stream" }, WATCHDOG_MS);
  assert.equal(text(events), "∮ E·dl\u2028next end");
  assert.deepEqual(events.at(-1), { kind: "settled", aborted: false });
});

test("replies are matched by id when they arrive out of order", async (t) => {
  const client = startFake(t);
  const replies = await Promise.all([
    client.request({ type: "get_state" }, WATCHDOG_MS),
    client.request({ type: "get_commands" }, WATCHDOG_MS),
  ]);
  assert.deepEqual(replies, ["state", "commands"]);
});

test("a prompt handled by an extension command ends without waiting for a run", async (t) => {
  const events = await startFake(t).run({ message: "/handled" }, WATCHDOG_MS);
  assert.deepEqual(events, [{ kind: "notification", message: "from a command" }]);
});

test("a rejected prompt reports the engine's reason and leaves the client usable", async (t) => {
  const client = startFake(t);
  await assert.rejects(client.run({ message: "reject" }, WATCHDOG_MS), failsWith("rejected", /already streaming/));
  assert.equal(text(await client.run({ message: "stream" }, WATCHDOG_MS)), "∮ E·dl\u2028next end");
});

test("abort settles the active run and the same process answers again", async (t) => {
  const client = startFake(t);
  const events = await client.run({ message: "hold" }, WATCHDOG_MS, (event) => {
    if (event.kind === "text-delta") void client.request({ type: "abort" }, WATCHDOG_MS);
  });
  assert.deepEqual(events.at(-1), { kind: "settled", aborted: true });
  assert.equal(text(await client.run({ message: "stream" }, WATCHDOG_MS)), "∮ E·dl\u2028next end");
});

test("a run that never settles fails at its deadline", async (t) => {
  const client = startFake(t);
  await assert.rejects(client.run({ message: "hold" }, 300), failsWith("deadline", /prompt.*300 ms/));
  assert.equal(await client.close(WATCHDOG_MS), "closed");
});

test("a command that is never answered fails at its deadline", async (t) => {
  await assert.rejects(startFake(t).request({ type: "get_state" }, 300), failsWith("deadline", /get_state.*300 ms/));
});

test("an engine that dies mid-run fails the run at once, with its exit code and stderr", async (t) => {
  const client = startFake(t);
  await assert.rejects(client.run({ message: "die" }, WATCHDOG_MS), failsWith("exited", /code 3.*engine crashed/s));
  await assert.rejects(client.request({ type: "get_state" }, WATCHDOG_MS), failsWith("exited", /code 3/));
});

test("a line that is not a record fails the run instead of being skipped", async (t) => {
  await assert.rejects(startFake(t).run({ message: "garbage" }, WATCHDOG_MS), (error) => {
    assert.ok(error instanceof EngineError);
    assert.equal(error.kind, "protocol");
    assert.doesNotMatch(error.message, /not json/, "the line can hold study content, so it must not reach a log");
    return true;
  });
});

test("a missing executable is reported as unavailable", async () => {
  const client = EngineClient.start({ command: "no-such-engine", args: [], cwd: tmpdir(), env: process.env });
  await assert.rejects(client.request({ type: "get_state" }, WATCHDOG_MS), failsWith("unavailable", /no-such-engine/));
  assert.equal(await client.close(WATCHDOG_MS), "closed");
});

test("close ends the engine through stdin, and kills it only when it does not leave in time", async (t) => {
  assert.equal(await startFake(t).close(WATCHDOG_MS), "closed");
  assert.equal(await startFake(t, "--ignore-eof").close(500), "killed");
});
