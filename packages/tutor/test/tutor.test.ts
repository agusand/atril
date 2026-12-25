import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { setImmediate as nextTurn } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { ADDED_BY_CLAUDE } from "../src/engine-message.ts";
import { findEngine } from "../src/engine/launch.ts";
import { conversationsInMemory, problems, Tutor, TutorProblem, type AnswerEvent } from "../src/index.ts";
import { context, desk, isAlive, LAUNCHER, look, until } from "./fixtures.ts";

describe("a question", { timeout: 60_000 }, () => {
  it("is answered live, and says what was sent and what it is doing", async (t) => {
    const { ask, conversations } = desk(t);
    const events: AnswerEvent[] = [];
    const answer = await ask("hola", { onEvent: (event) => events.push(event) });
    assert.deepEqual(events.map(({ kind }) => kind), ["sent", "starting", "thinking", "text"]);
    assert.deepEqual(events[0], {
      kind: "sent", parts: [{ name: "Dónde está", text: "Programa: Física y Matemática\nLibro y capítulo: Feynman I, capítulo 12", isPrivate: false, isCut: false }],
      addedByClaude: ADDED_BY_CLAUDE,
    });
    assert.equal(answer.text, events.flatMap((event) => (event.kind === "text" ? [event.text] : [])).join(""));

    const [question, kept] = conversations.read("c");
    assert.deepEqual([question?.by, question?.text, question?.about], ["person", "hola", "activity:physics.newtons-laws"]);
    assert.deepEqual(kept, answer);
    assert.deepEqual([answer.answers, answer.ending, answer.model], [question?.id, "complete", "claude-bridge/claude-opus-5-6"]);

    const later: AnswerEvent[] = [];
    await ask("otra", { onEvent: (event) => later.push(event) });
    assert.deepEqual(later.map(({ kind }) => kind), ["sent", "thinking", "text"], "the engine was already there");
  });

  it("is refused, and not kept, when it is empty or too long, or while there is another", async (t) => {
    const { ask, conversations } = desk(t);
    await assert.rejects(ask(" \n"), { code: "empty-question", message: problems["empty-question"] });
    await assert.rejects(ask("a".repeat(12_001)), { code: "long-question" });
    const first = ask("a".repeat(12_000));
    await assert.rejects(ask("otra"), { code: "busy" });
    await first;
    assert.deepEqual(conversations.read("c").map(({ by }) => by), ["person", "tutor"]);
  });

  it("is not asked when it could not be kept", async (t) => {
    const full = new Error("the disk is full");
    const { ask } = desk(t, { conversations: { add: () => { throw full; }, read: () => [] } });
    const events: AnswerEvent[] = [];
    await assert.rejects(ask("hola", { onEvent: (event) => events.push(event) }), full);
    assert.deepEqual(events, []);
  });

  it("goes on when whoever listened is gone", async (t) => {
    const answer = await desk(t).ask("hola", { onEvent: () => { throw new Error("the page was closed"); } });
    assert.equal(answer.ending, "complete");
  });
});

describe("cancelling", { timeout: 60_000 }, () => {
  it("stops the engine, keeps what had arrived, and the same engine answers the next", async (t) => {
    const place = desk(t);
    const { pid } = await look(place);
    const cancel = new AbortController();
    const answer = await place.ask("seguí para siempre", { signal: cancel.signal, onEvent: ({ kind }) => { if (kind === "text") cancel.abort(); } });
    assert.deepEqual([answer.ending, answer.text], ["cancelled", "uno "]);
    assert.deepEqual(place.conversations.read("c").at(-1), answer);
    const next = await look(place);
    assert.deepEqual([next.pid, next.question], [pid, 3]);
  });

  it("does not send a question that was cancelled before the model was asked", async (t) => {
    const place = desk(t);
    await look(place);
    const cancel = new AbortController();
    const answer = await place.ask("seguí para siempre", { signal: cancel.signal, onEvent: ({ kind }) => { if (kind === "thinking") cancel.abort(); } });
    assert.deepEqual([answer.ending, answer.text], ["cancelled", ""]);
    assert.equal((await look(place)).question, 2);
  });

  it("closes an engine that does not stop, before another one starts", async (t) => {
    const place = desk(t, { limits: { cancelMs: 300, closeMs: 300 }, fault: { stubborn: true } });
    const { pid } = await look(place);
    const cancel = new AbortController();
    const answer = await place.ask("no pares", { signal: cancel.signal, onEvent: ({ kind }) => { if (kind === "text") cancel.abort(); } });
    assert.deepEqual([answer.ending, answer.text], ["cancelled", "uno "]);
    const next = await look(place);
    assert.notEqual(next.pid, pid);
    assert.ok(!isAlive(pid), "two engines at once");
  });

  it("does not wait for an engine that never takes the question", async (t) => {
    const answerMs = 10_000;
    const { ask, folder } = desk(t, { limits: { cancelMs: 300, closeMs: 300, answerMs }, fault: { hangsOnQuestion: true } });
    const cancel = new AbortController();
    const asked = ask("hola", { signal: cancel.signal });
    await until(() => existsSync(join(folder, "installed", "asked")));
    const cancelledAt = performance.now();
    cancel.abort();
    assert.equal((await asked).ending, "cancelled");
    assert.ok(performance.now() - cancelledAt < answerMs / 2);
  });

  it("does not wait for an engine that is starting", async (t) => {
    const { ask } = desk(t, { fault: { silentStart: true } });
    const cancel = new AbortController();
    const answer = await ask("hola", { signal: cancel.signal, onEvent: ({ kind }) => { if (kind === "starting") cancel.abort(); } });
    assert.deepEqual([answer.ending, answer.text], ["cancelled", ""]);
  });
});

describe("when the engine fails", { timeout: 60_000 }, () => {
  const cases = [
    ["caete", "engine-failed", "Empiezo"], ["basura", "engine-failed", ""], ["callate", "too-slow", ""], ["vacía", "engine-failed", ""],
    ["falla", "no-quota", "A medias"], ["sin sesión", "signed-out", ""],
  ] as const;
  for (const [text, code, said] of cases) {
    it(`says "${code}" after "${text}", keeps what arrived, and the next question is answered`, async (t) => {
      const { ask, conversations } = desk(t, { limits: { answerMs: 2_500 } });
      await assert.rejects(ask(text), (error) => {
        assert.ok(error instanceof TutorProblem);
        assert.deepEqual([error.code, error.message], [code, problems[code]]);
        return true;
      });
      const kept = conversations.read("c").at(-1);
      assert.ok(kept?.by === "tutor");
      assert.deepEqual([kept.ending, kept.text], [code, said]);
      assert.equal((await ask("hola")).ending, "complete");
    });
  }

  it("cuts an answer without end", async (t) => {
    const { ask, conversations } = desk(t);
    await assert.rejects(ask("hablá de más"), { code: "long-answer" });
    assert.equal(conversations.read("c").at(-1)?.text.length, 30_000);
  });

  it("says that it is not installed, or that it could not start", async (t) => {
    assert.throws(() => findEngine("C:\\nada", "C:\\nada"), { code: "not-installed", message: problems["not-installed"] });
    const { tutor, ask } = desk(t, { fault: { silentStart: true }, limits: { startMs: 1_500, closeMs: 2_000 } });
    await assert.rejects(tutor.prepare(), { code: "could-not-start" });
    await assert.rejects(ask("hola"), { code: "could-not-start" });
  });
});

describe("when the folder of the engine cannot be made", () => {
  it("says that it could not start, both to prepare and to ask", async (t) => {
    const place = desk(t);
    const file = join(place.folder, "a-file");
    writeFileSync(file, "");
    const tutor = new Tutor({
      folder: join(file, "engine"), conversations: place.conversations, engine: { launcher: LAUNCHER, provider: join(place.folder, "provider") },
    });
    t.after(() => tutor.close());
    const couldNot = { name: "TutorProblem", code: "could-not-start", message: problems["could-not-start"] };
    await assert.rejects(tutor.prepare(), couldNot);
    await assert.rejects(tutor.ask({ conversation: "c", about: "program:p", text: "hola", context }), couldNot);
  });

  it("says so to everyone who waits for the same start", async (t) => {
    const { tutor, ask, folder } = desk(t, { limits: { cancelMs: 100, closeMs: 500 }, fault: { stubborn: true } });
    const cancel = new AbortController();
    await ask("no pares", { signal: cancel.signal, onEvent: ({ kind }) => { if (kind === "text") cancel.abort(); } });
    // That engine is still closing, and the next one will not be able to write its settings.
    const settings = join(folder, "engine", "home", "settings.json");
    rmSync(settings);
    mkdirSync(settings);
    const first = tutor.prepare();
    first.catch(() => undefined); // It is awaited below.
    await nextTurn(); // The others find that start already under way.
    const waiting = await Promise.allSettled([first, tutor.prepare(), ask("hola")]);
    assert.deepEqual(waiting.map((one) => (one.status === "rejected" && one.reason instanceof TutorProblem ? one.reason.code : one)), Array(3).fill("could-not-start"));
  });
});

describe("the engine runs only while it is in use", { timeout: 60_000 }, () => {
  it("starts before the first question when it is prepared", async (t) => {
    const { tutor, ask } = desk(t);
    await tutor.prepare();
    const events: AnswerEvent[] = [];
    await ask("hola", { onEvent: (event) => events.push(event) });
    assert.ok(!events.some(({ kind }) => kind === "starting"));
  });

  it("is closed after a time without questions, and starts again with the next", async (t) => {
    const place = desk(t, { limits: { idleMs: 100 } });
    const { pid } = await look(place);
    await until(() => !isAlive(pid));
    assert.notEqual((await look(place)).pid, pid);
  });

  it("leaves no process when Atril closes, not even one that does not want to leave", async (t) => {
    for (const fault of [{}, { stubborn: true }]) {
      const place = desk(t, { fault, limits: { closeMs: 1_000 } });
      const { pid } = await look(place);
      await place.tutor.close();
      assert.ok(!isAlive(pid));
      await assert.rejects(place.ask("hola"), { code: "closed" });
      await assert.rejects(place.tutor.prepare(), { code: "closed" });
    }
  });

  it("leaves no process when Atril is killed", async (t) => {
    const { folder } = desk(t, { fault: { stubborn: true } });
    const atril = spawn(process.execPath, [fileURLToPath(new URL("atril-to-kill.ts", import.meta.url)), folder], { stdio: ["ignore", "pipe", "inherit"] });
    const [said] = await once(atril.stdout, "data");
    const pid = Number(said);
    assert.ok(isAlive(pid));
    atril.kill("SIGKILL");
    await until(() => !isAlive(pid));
  });

  it("closes while it answers or starts, and keeps the question", async (t) => {
    const answering = desk(t);
    const { pid } = await look(answering);
    const { promise: speaking, resolve: speaks } = Promise.withResolvers<void>();
    const answer = answering.ask("seguí para siempre", { onEvent: ({ kind }) => { if (kind === "text") speaks(); } });
    await speaking;
    await answering.tutor.close();
    assert.equal((await answer).ending, "cancelled");
    assert.ok(!isAlive(pid));

    const starting = desk(t, { fault: { silentStart: true } });
    const never = starting.ask("hola");
    await starting.tutor.close();
    assert.equal((await never).ending, "cancelled");
    assert.equal(starting.conversations.read("c")[0]?.text, "hola");
  });
});

describe("a conversation", { timeout: 60_000 }, () => {
  it("belongs to the study: another engine goes on with it, and one does not see another's", async (t) => {
    const conversations = conversationsInMemory();
    const before = desk(t, { conversations });
    await before.ask("avisá");
    await before.tutor.close();
    const { ask } = desk(t, { conversations });
    const answer = await ask("¿y entonces?");
    assert.ok(answer.text.includes('<dato nombre="Conversación hasta ahora">\nPersona: avisá\n\nTutor: Miro. \n\nNo lo hice.\n</dato>'), answer.text);
    assert.ok(!(await ask("hola", { conversation: "otra" })).text.includes("avisá"));
    assert.equal(conversations.read("c").length, 4);
  });
});
