import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { Engine } from "../src/engine/engine.ts";
import { engineLaunch } from "../src/engine/launch.ts";
import type { AnswerEvent, TutorMessage } from "../src/index.ts";
import { desk, isAlive, LAUNCHER, look, script, until, type Desk } from "./fixtures.ts";

const attempt = (args: unknown): object => ({ type: "tool_execution_start", toolCallId: "1", toolName: "avisar_intento", args });
const last = ({ conversations }: Desk): TutorMessage => {
  const message = conversations.read("c").at(-1);
  assert.ok(message?.by === "tutor");
  return message;
};

/** Neither becomes a text, a number or a key without failing. */
const odd = { toString: 1, valueOf: 1 };

// What the engine sends is written in part by the model, so a text can try to give it any shape.
describe("a record of any shape", { timeout: 60_000 }, () => {
  for (const [name, args] of [
    ["an object that is not a text", { pedido: odd }], ["nothing", {}], ["null", { pedido: null }], ["a list", { pedido: [[odd]] }],
    ["only spaces", { pedido: " \n" }], ["no arguments", undefined], ["arguments that are a text", "algo"], ["null as arguments", null],
  ] as const) {
    it(`leaves an attempt that says ${name} as one that does not say what`, async (t) => {
      const answer = await desk(t).ask(script({ now: [attempt(args)] }));
      assert.deepEqual([answer.ending, answer.attempts], ["complete", ["Pidió algo que el tutor no puede hacer, sin decir qué."]]);
    });
  }

  // Each of them says to be something that we use, and is not.
  for (const record of [
    null, 7, "text", [], [odd],
    { type: "message_update" }, { type: "message_update", assistantMessageEvent: { type: "text_delta", delta: odd } },
    { type: "message_end" }, { type: "message_end", message: { role: "assistant" } },
    { type: "message_end", message: { role: "assistant", provider: odd, model: odd, stopReason: odd } },
    { type: "message_end", message: { role: "assistant", provider: "claude-bridge", model: "claude-opus-5-6", stopReason: "error", errorMessage: odd } },
  ]) {
    it(`fails only the question with ${JSON.stringify(record)}`, async (t) => {
      const place = desk(t);
      await assert.rejects(place.ask(script({ now: [record] })), { name: "TutorProblem", code: "engine-failed" });
      assert.equal(last(place).ending, "engine-failed");
      assert.equal((await place.ask("hola")).ending, "complete");
    });
  }

  for (const record of [
    {}, { type: odd }, { type: "__proto__" }, { type: "response" }, { type: "response", id: odd, success: odd, error: odd },
    { type: "message_end", message: { role: odd } }, { type: "message_update", assistantMessageEvent: { type: odd } },
    { type: "extension_ui_request" }, { type: "extension_ui_request", method: "notify", message: odd }, { type: "agent_settled", aborted: odd },
  ]) {
    it(`goes on after ${JSON.stringify(record)}`, async (t) => {
      const { ask } = desk(t);
      // The last one ends the answer before its text.
      await ask(script({ now: [{ type: "message_update", assistantMessageEvent: { type: "text_delta", delta: "a" } }, record] }));
      assert.equal((await ask("hola")).ending, "complete");
    });
  }

  it("ends an engine that writes it while nobody asks, and the next question has another one", async (t) => {
    const place = desk(t);
    const { pid } = await look(place);
    await place.ask(script({ later: [7] }));
    await until(() => !isAlive(pid));
    assert.equal((await place.ask("hola")).ending, "complete");
  });

  it("fails the question, and not the process, also with what nobody thought of", async (t) => {
    const folder = mkdtempSync(join(tmpdir(), "atril-tutor-"));
    const limits = { startMs: 20_000, replyMs: 5_000, answerMs: 5_000, cancelMs: 1_000, closeMs: 1_000 };
    const never = new AbortController().signal;
    const engine = await Engine.start(engineLaunch({ launcher: LAUNCHER, provider: join(folder, "provider") }, folder), limits, never, () => undefined);
    t.after(async () => {
      await engine.close();
      rmSync(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
    });
    const fails = (): never => { throw new Error("something of ours failed while reading"); };
    await assert.rejects(engine.answer("<pregunta>\nhola\n</pregunta>", never, { onText: fails, onAttempt: fails }), { code: "engine-failed" });
    assert.equal(engine.isUsable, false);
  });
});

describe("what is not for us", { timeout: 60_000 }, () => {
  it("does not turn the tutor off when another extension notifies something", async (t) => {
    const { ask } = desk(t, { fault: { notices: ["Claude rate limit warning", odd, '{"tools":[]}'] } });
    assert.equal((await ask("hola")).ending, "complete");
    assert.equal((await ask("hola")).ending, "complete");
  });

  it("does not reach who listens when a piece of text is empty", async (t) => {
    const events: AnswerEvent[] = [];
    const empty = { type: "message_update", assistantMessageEvent: { type: "text_delta", delta: "" } };
    const answer = await desk(t).ask(script({ now: Array.from({ length: 100 }, () => empty) }), { onEvent: (event) => events.push(event) });
    assert.equal(answer.text, "Listo.");
    assert.deepEqual(events.filter(({ kind }) => kind === "text"), [{ kind: "text", text: "Listo." }]);
  });
});
