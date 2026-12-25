import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { desk, isAlive, look, script, until } from "./fixtures.ts";

const REFUSAL = "El tutor no tiene esa herramienta.";
const start = (toolName: unknown = "bash", toolCallId: unknown = "1"): object => ({ type: "tool_execution_start", toolCallId, toolName, args: { command: "dir" } });
const end = (text: unknown, { isError = true, toolName = "bash", toolCallId = "1" }: { isError?: unknown; toolName?: unknown; toolCallId?: unknown } = {}): object =>
  ({ type: "tool_execution_end", toolCallId, toolName, result: { content: [{ type: "text", text }], details: {} }, isError });
const text = { type: "message_update", assistantMessageEvent: { type: "text_delta", delta: "uno " } };

// A tool that failed also ran. Only our own refusal says that it did not.
describe("a tool that is not ours", { timeout: 60_000 }, () => {
  it("is only an attempt when it was our refusal that ended it", async (t) => {
    const { ask } = desk(t);
    const now = [start("bash", "1"), start("read", "2"), end(REFUSAL, { toolName: "read", toolCallId: "2" }), end(REFUSAL)];
    const answer = await ask(script({ now }));
    assert.deepEqual([answer.ending, answer.attempts], ["complete", ["Quiso usar «bash».", "Quiso usar «read»."]]);
    assert.equal((await ask("hola")).ending, "complete");
  });

  for (const [name, now] of [
    ["ended with an error of its own", [start(), end("Command exited with code 1")]],
    ["never ended", [start()]],
    ["said our refusal without an error", [start(), end(REFUSAL, { isError: false })]],
    ["said our refusal and something else", [start(), end(`${REFUSAL}\nexit 1`)]],
    ["ended with something that is not a text", [start(), end({ toString: 1 })]],
    ["ended without saying what", [start(), { type: "tool_execution_end", toolCallId: "1", toolName: "bash", isError: true }]],
    ["ended with the refusal of another call", [start(), end(REFUSAL, { toolCallId: "2" })]],
    ["ended with the refusal of another tool", [start(), end(REFUSAL, { toolName: "avisar_intento" })]],
    ["started twice and was refused once", [start(), start(), end(REFUSAL)]],
    ["did not say which call it was", [start("bash", null), end(REFUSAL, { toolCallId: null })]],
    ["did not say its name", [start({ toString: 1 }), end(REFUSAL, { toolName: { toString: 1 } })]],
    ["ended without having started", [end("Hecho.", { isError: false })]],
  ] as const) {
    it(`turns the tutor off when it ${name}`, async (t) => {
      const place = desk(t);
      await assert.rejects(place.ask(script({ now })), { code: "unsafe" });
      const kept = place.conversations.read("c").at(-1);
      assert.ok(kept?.by === "tutor" && kept.ending === "unsafe");
      await assert.rejects(place.ask("hola"), { code: "unsafe" });
    });
  }

  it("turns it off when the engine fell in the middle", async (t) => {
    const { ask } = desk(t);
    await assert.rejects(ask(script({ now: [start()], then: "die" })), { code: "unsafe" });
    await assert.rejects(ask("hola"), { code: "unsafe" });
  });

  it("turns it off when the engine then wrote something that is not a record", async (t) => {
    const { ask } = desk(t);
    await assert.rejects(ask(script({ now: [start(), 7] })), { code: "unsafe" });
    await assert.rejects(ask("hola"), { code: "unsafe" });
  });

  it("turns it off when the person cancels before it ends, or it starts when they cancel", async (t) => {
    for (const what of [{ now: [start(), text], then: "wait" }, { now: [text], then: "wait", atAbort: [start()] }] as const) {
      const { ask } = desk(t);
      const cancel = new AbortController();
      const asked = ask(script(what), { signal: cancel.signal, onEvent: ({ kind }) => { if (kind === "text") cancel.abort(); } });
      await assert.rejects(asked, { code: "unsafe" });
      await assert.rejects(ask("hola"), { code: "unsafe" });
    }
  });

  it("turns it off when it starts after the answer, also if it is then refused", async (t) => {
    const place = desk(t);
    const { pid } = await look(place);
    const answer = await place.ask(script({ later: [start(), end(REFUSAL)] }));
    assert.equal(answer.ending, "complete");
    await until(() => !isAlive(pid));
    await assert.rejects(place.ask("hola"), { code: "unsafe" });
    assert.deepEqual(place.conversations.read("c").at(-1), answer);
  });

  it("turns it off when it starts while the engine is being closed", async (t) => {
    // After a time without questions.
    const idle = desk(t, { limits: { idleMs: 100 } });
    const { pid } = await look(idle);
    await idle.ask(script({ atClose: [start()] }));
    await until(() => !isAlive(pid));
    await assert.rejects(idle.ask("hola"), { code: "unsafe" });

    // Because it did not stop when the person cancelled. The next question is already waiting for the end of that engine.
    const deaf = desk(t, { limits: { cancelMs: 200 } });
    const cancel = new AbortController();
    const onEvent = ({ kind }: { kind: string }): void => { if (kind === "text") cancel.abort(); };
    const cut = await deaf.ask(script({ now: [text], then: "wait", isDeaf: true, atClose: [start()] }), { signal: cancel.signal, onEvent });
    assert.equal(cut.ending, "cancelled");
    await assert.rejects(deaf.ask("hola"), { code: "unsafe" });
  });
});
