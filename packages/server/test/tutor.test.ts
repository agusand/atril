import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";
import { describe, it } from "node:test";
import { startService } from "../src/index.ts";
import { tutorAnswer } from "../src/protocol.ts";
import { DEVICE, task } from "./fixtures.ts";
import { plan, rope } from "./plan.ts";
import { send } from "./programs.ts";
import { failure, raw, served } from "./served.ts";
import { begun, career, fakeTutor, force, isAlive, said, tutored, until } from "./tutor.ts";

const question = (more: object = {}) => ({ conversation: randomUUID(), program: "career", about: force, text: "hola", deviceId: DEVICE, ...more });
const ASK = "/api/1/tutor/questions";

describe("a question to the tutor", { timeout: 60_000 }, () => {
  it("is answered live, in order, and is kept with its answer", async (t) => {
    const service = await tutored(t);
    const { conversation, events, ended } = await service.ask("avisá");
    assert.deepEqual(events.map(({ kind }) => kind), ["sent", "starting", "thinking", "text", "attempt", "text", "ended"]);
    assert.ok(events[0]?.kind === "sent" && /correo/.test(events[0].addedByClaude));
    assert.equal(said(events), "Miro. \n\nNo lo hice.");
    assert.equal(ended.problem, null);
    const { messages } = await service.read(conversation);
    assert.deepEqual(messages.map(({ by, about, title, text, utcOffset }) => [by, about, title, text, utcOffset]), [
      ["person", force, "Características de la fuerza", "avisá", -180], ["tutor", force, "Características de la fuerza", said(events), -180],
    ]);
    assert.deepEqual(messages[1], ended.answer);
    assert.ok(messages[1]?.by === "tutor");
    assert.deepEqual([messages[1].ending, messages[1].answers, messages[1].attempts], ["complete", messages[0]?.message, ["La nota pide abrir un archivo."]]);
  });

  it("arrives while it is written, and not at the end", async (t) => {
    const service = await tutored(t);
    const cancel = new AbortController();
    await begun(await service.live({ text: "seguí para siempre" }, cancel.signal));
    assert.notEqual((await service.tutor()).answering, null);
    cancel.abort();
  });

  it("is only the place, the question and the conversation: a page cannot say what the tutor is told", async (t) => {
    const service = await tutored(t);
    for (const more of [{ context: { programme: "Otro" } }, { solution: "x" }, { conversation: "c" }, { about: "part:feynman-lectures-1/english/ch12" }, { deviceId: "" }]) {
      await failure(await service.post(ASK, question(more)), 400, "invalid-request");
    }
    for (const more of [{ about: "activity:physics.other" }, { program: "other" }, { about: "program:other" }]) {
      await failure(await service.post(ASK, question(more)), 404, "unknown-place");
    }
    assert.deepEqual(service.service.study.history(), []);
  });

  it("is refused when it is empty or too long, and nothing is stored", async (t) => {
    const service = await tutored(t);
    assert.match(await failure(await service.post(ASK, question({ text: " " })), 400, "empty-question"), /Escribí/);
    await failure(await service.post(ASK, question({ text: "x".repeat(12_001) })), 400, "long-question");
    await failure(await service.post(ASK, question({ text: "x".repeat(300_000) })), 413, "too-large");
    assert.deepEqual(service.service.study.history(), []);
  });

  it("goes on in its conversation, also from another place and after starting again", async (t) => {
    const service = await tutored(t);
    const { conversation } = await service.ask("primera");
    const { events } = await service.ask("segunda", { conversation, about: rope });
    assert.match(events[0]?.kind === "sent" ? events[0].parts.at(-1)?.text ?? "" : "", /^Persona: primera\n\nTutor: /);
    await service.service.stop();
    const again = await tutored(t, plan, { service: () => ({ dataDirectory: service.dataDirectory, contentDirectory: service.contentDirectory, create: false }) });
    const later = await again.ask("tercera", { conversation });
    assert.match(later.events[0]?.kind === "sent" ? later.events[0].parts.at(-1)?.text ?? "" : "", /Persona: segunda/);
    assert.deepEqual((await again.read(conversation)).messages.flatMap(({ by, about, text }) => (by === "person" ? [[about, text]] : [])), [[force, "primera"], [rope, "segunda"], [force, "tercera"]]);
    // Before the folder of the first one is deleted.
    await again.service.stop();
  });

  it("waits its turn: another one is refused meanwhile, and says so (one at a time)", async (t) => {
    const service = await tutored(t);
    const conversation = randomUUID();
    const first = await begun(await service.live({ text: "seguí para siempre", conversation }));
    assert.equal((await service.tutor()).answering, conversation);
    await failure(await service.post(ASK, question()), 409, "busy");
    assert.deepEqual(await (await service.post("/api/1/tutor/cancel", { conversation: randomUUID() })).json(), { cancelled: false });
    assert.deepEqual(await (await service.post("/api/1/tutor/cancel", { conversation })).json(), { cancelled: true });
    const ended = (await first.rest()).at(-1);
    assert.ok(ended?.kind === "ended");
    assert.deepEqual([ended.answer?.by === "tutor" && ended.answer.ending, ended.answer?.text, ended.problem], ["cancelled", "uno ", null]);
    assert.equal((await service.tutor()).answering, null);
    assert.equal((await service.ask("hola")).ended.problem, null);
  });
});

describe("an answer that does not end well", { timeout: 60_000 }, () => {
  it("is stopped when the page is closed or the connection is lost, and keeps what had arrived", async (t) => {
    const service = await tutored(t);
    const conversation = randomUUID();
    const page = new AbortController();
    await begun(await service.live({ text: "seguí para siempre", conversation }, page.signal));
    page.abort();
    await until(async () => (await service.tutor()).answering === null);
    const { messages } = await service.read(conversation);
    assert.deepEqual(messages.map((each) => [each.text, each.by === "tutor" && each.ending]), [["seguí para siempre", false], ["uno ", "cancelled"]]);
    assert.equal((await service.ask("hola")).ended.problem, null);
  });

  it("keeps the whole of it when the connection is cut before its end is read", async (t) => {
    const service = await tutored(t);
    const conversation = randomUUID();
    const page = new AbortController();
    // Nobody reads it.
    await service.live({ text: "hola", conversation }, page.signal);
    await until(async () => (await service.read(conversation)).messages.length === 2);
    page.abort();
    const { messages: [, answer] } = await service.read(conversation);
    assert.ok(answer?.by === "tutor");
    assert.deepEqual([answer.ending, answer.text.endsWith("</pregunta>")], ["complete", true]);
  });

  it("says why in words for the person, keeps what had arrived, and only its code is in the log", async (t) => {
    const service = await tutored(t);
    const { conversation, ended } = await service.ask("falla", { text: "falla" });
    assert.equal(ended.problem?.code, "no-quota");
    assert.match(ended.problem?.message ?? "", /límite de uso/);
    assert.deepEqual([ended.answer?.text, ended.answer?.by === "tutor" && ended.answer.ending], ["A medias", "no-quota"]);
    assert.deepEqual((await service.read(conversation)).messages[1], ended.answer);
    const log = service.log.join("\n");
    assert.match(log, /The tutor did not answer: no-quota\./);
    assert.doesNotMatch(log, /5-hour|A medias|falla/);
    const { status, problem, canAsk } = await service.tutor();
    assert.deepEqual([status, problem, canAsk], ["off", ended.problem, true]);
    assert.equal((await service.ask("sin sesión")).ended.problem?.code, "signed-out");
    assert.equal((await service.tutor()).problem?.code, "signed-out");
    await service.ask("hola");
    assert.deepEqual(await service.tutor(), { status: "available", problem: null, canAsk: true, answering: null });
  });

  it("does not lose the connection while the tutor thinks for longer than a client can be silent", async (t) => {
    const service = await tutored(t, plan, { limits: { answerMs: 2_500 }, service: () => ({ idleMs: 600 }) });
    const { ended } = await service.ask("callate");
    assert.equal(ended.problem?.code, "too-slow");
  });

  it("is said when it cannot be kept, and the service goes on", async (t) => {
    const service = await tutored(t);
    const conversation = randomUUID();
    const answer = await begun(await service.live({ text: "seguí para siempre", conversation }));
    t.mock.method(service.service.study, "addMessage", () => { throw new Error("private words"); });
    await service.post("/api/1/tutor/cancel", { conversation });
    const ended = (await answer.rest()).at(-1);
    assert.ok(ended?.kind === "ended");
    assert.deepEqual([ended.answer, ended.problem?.code], [null, "not-kept"]);
    assert.doesNotMatch(service.log.join("\n"), /private words/);
    assert.equal((await service.get("/api/1/content")).status, 200);
  });
});

describe("the state of the tutor", { timeout: 60_000 }, () => {
  it("is starting when the person opens it, and then available", async (t) => {
    const service = await tutored(t);
    assert.deepEqual(await service.tutor(), { status: "available", problem: null, canAsk: true, answering: null });
    const prepared = tutorAnswer.parse(await (await service.post("/api/1/tutor/prepare", {})).json());
    assert.equal(prepared.status, "starting");
    await until(async () => (await service.tutor()).status === "available");
    assert.ok(!(await service.ask("hola")).events.some(({ kind }) => kind === "starting"));
  });

  it("says that it is not installed, and everything else works the same", async (t) => {
    // Where the real one is looked for.
    const path = process.env["PATH"];
    process.env["PATH"] = "";
    t.after(() => { process.env["PATH"] = path; });
    const service = await tutored(t, plan, { service: (place) => ({ tutor: { folder: fakeTutor(place).folder } }) });
    await service.post("/api/1/tutor/prepare", {});
    await until(async () => (await service.tutor()).status === "off");
    const { problem, canAsk } = await service.tutor();
    assert.deepEqual([problem?.code, canAsk], ["not-installed", true]);
    assert.match(problem?.message ?? "", /No encuentro en esta computadora Gentle Shell/);
    const { conversation, ended } = await service.ask("hola");
    assert.equal(ended.problem?.code, "not-installed");
    assert.equal((await service.read(conversation)).messages.length, 2);
    await send(service, 1, task("physics.what-is-a-force", "completed"));
  });

  it("is off when it was not turned on, says it, and everything else works the same", async (t) => {
    const service = await served(t, plan);
    const state = tutorAnswer.parse(await (await service.get("/api/1/tutor")).json());
    assert.deepEqual([state.status, state.problem?.code, state.canAsk], ["off", "turned-off", false]);
    assert.match(state.problem?.message ?? "", /Todo lo demás funciona igual/);
    assert.equal((await service.post("/api/1/tutor/prepare", {})).status, 200);
    await failure(await service.post(ASK, question()), 503, "turned-off");
    assert.deepEqual(await (await service.post("/api/1/tutor/cancel", { conversation: randomUUID() })).json(), { cancelled: false });
    await send(service, 1, task("physics.what-is-a-force", "completed"));
    assert.deepEqual(await (await service.get("/api/1/conversations")).json(), { conversations: [], next: null });
  });

  it("stays off when the engine was not closed as it has to be, and does not ask again", async (t) => {
    const service = await tutored(t, plan, { fault: { extraTool: "bash" } });
    assert.equal((await service.ask("hola")).ended.problem?.code, "unsafe");
    assert.deepEqual([(await service.tutor()).status, (await service.tutor()).canAsk], ["off", false]);
    await failure(await service.post(ASK, question()), 503, "unsafe");
  });

  it("does not depend on its folder: one that cannot be written leaves only the tutor off", async (t) => {
    const service = await tutored(t, plan, { service: (place) => {
      const tutor = fakeTutor(place);
      writeFileSync(tutor.folder, "a file");
      return { tutor };
    } });
    await service.post("/api/1/tutor/prepare", {});
    await until(async () => (await service.tutor()).status === "off");
    assert.equal((await service.tutor()).problem?.code, "could-not-start");
    assert.match(service.log.join("\n"), /The tutor did not start: could-not-start\./);
  });
});

describe("who can use the tutor", () => {
  it("is the same as for everything else: its own names and pages, and in JSON", async (t) => {
    const service = await tutored(t);
    const id = randomUUID();
    for (const [method, path] of [["GET", "/tutor"], ["GET", "/conversations"], ["GET", `/conversations/${id}`], ["POST", "/tutor/prepare"], ["POST", "/tutor/questions"], ["POST", "/tutor/cancel"]] as const) {
      const foreign = await fetch(new URL(`/api/1${path}`, service.service.url), {
        method, headers: { origin: "https://evil.example", "content-type": "application/json" }, ...(method === "POST" ? { body: JSON.stringify(question()) } : {}),
      });
      await failure(foreign, 403, "wrong-origin");
      if (method === "GET") assert.equal((await raw(service.service, `/api/1${path}`, { host: "evil.example" })).status, 403);
      else await failure(await service.post(`/api/1${path}`, question(), { "content-type": "text/plain" }), 415, "not-json");
    }
    assert.deepEqual(service.service.study.history(), []);
    assert.equal((await service.tutor()).status, "available");
  });
});

describe("stopping with the tutor in use", { timeout: 60_000 }, () => {
  it("keeps what had arrived, and leaves no process of the engine", async (t) => {
    const service = await tutored(t);
    const { pid } = JSON.parse(said((await service.ask("quién sos")).events));
    const conversation = randomUUID();
    const live = await begun(await service.live({ text: "seguí para siempre", conversation }));
    const [events] = await Promise.all([live.rest(), service.service.stop()]);
    const ended = events.at(-1);
    assert.equal(ended?.kind === "ended" && ended.answer?.by === "tutor" && ended.answer.ending, "cancelled");
    assert.ok(!isAlive(pid));
    const place = { dataDirectory: service.dataDirectory, contentDirectory: service.contentDirectory, webDirectory: "none", port: 0 };
    const again = await startService({ ...place, log: () => undefined, now: () => service.clock.now });
    assert.equal(again.study.conversation(conversation)?.messages.length, 2);
    await again.stop();
  });

  it("does not wait longer than its limit for an engine that does not stop", async (t) => {
    const service = await tutored(t, plan, { fault: { stubborn: true }, limits: { cancelMs: 10_000, closeMs: 200 } });
    const { pid } = JSON.parse(said((await service.ask("quién sos")).events));
    await begun(await service.live({ text: "no pares" }));
    const began = performance.now();
    await service.service.stop();
    assert.ok(performance.now() - began < 9_500);
    assert.match(service.log.join("\n"), /The tutor did not close in time\./);
    // It goes on being closed, and the folders are deleted when it is.
    await until(() => !isAlive(pid));
  });
});

describe("the place of the tutor", { timeout: 60_000 }, () => {
  it("can be a whole programme too", async (t) => {
    const service = await tutored(t);
    const { events } = await service.ask("hola", { about: career });
    assert.match(events[0]?.kind === "sent" ? events[0].parts[0]?.text ?? "" : "", /^Programa: Física y Matemática/);
  });
});
