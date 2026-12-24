import assert from "node:assert/strict";
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { exportStudy } from "../src/index.ts";
import { suggestionsAnswer } from "../src/protocol.ts";
import { became, changeId, contentOf, RECEIVED, stamp, task } from "./fixtures.ts";
import { evolve, files, guess, opening, read, send, text, undo, type Fields } from "./programs.ts";
import { failure, served, type Served } from "./served.ts";

const why = "question:exam/why";
const MINUTE = 60_000;
/** Minutes after the first one, as a device says it, whenever it arrives. */
const at = (minute: number) => ({ occurredAt: RECEIVED + minute * MINUTE });
const opened = (reference: string, minute: number, value: Fields | null = { seen: true }): Fields =>
  ({ field: "session", reference, detail: "answer", value, ...at(minute) });
const writes = (words: string, minute: number, id = 1): Fields => ({ ...text(guess, id, { kind: "prediction", text: words }), ...at(minute) });
const again = (minute: number): Fields => ({ ...task("physics.read", "pending"), ...at(minute) });

/** What the application gets: about what, since which minute, and from which identifier. */
const seen = async (service: Served) => (await opening(service)).sessions.filter(({ detail }) => detail === "answer")
  .map(({ reference, value, occurredAt, carriedFrom }) => [reference, value, (occurredAt - RECEIVED) / MINUTE, ...carriedFrom]);

describe("when an answer was first opened", () => {
  it("is kept for a prompt and for a question, and opening it again does not move it, whatever arrives first", async (t) => {
    for (const minutes of [[3, 5, 9], [9, 3, 5], [5, 9, 3]]) {
      const service = await served(t, files);
      await send(service, 1, ...minutes.map((minute) => opened(guess, minute)), opened(why, 7));
      assert.deepEqual(await seen(service), [[guess, { seen: true }, 3], [why, { seen: true }, 7]]);
      const { activities, writings } = await opening(service);
      assert.deepEqual([activities[0]?.value, writings], [null, []]);
    }
  });

  it("begins again with the activity, whatever arrives first", async (t) => {
    const changes = [opened(guess, 1), opened(why, 2), again(4), opened(guess, 6), opened(guess, 8)];
    for (const order of [[0, 1, 2, 3, 4], [4, 0, 3, 1, 2], [2, 4, 3, 1, 0]]) {
      const service = await served(t, files);
      await send(service, 1, ...order.map((index) => changes[index] ?? {}));
      // The one of the question is from before `restartedAt`: it belongs to the other time.
      assert.deepEqual(await seen(service), [[guess, { seen: true }, 6], [why, { seen: true }, 2]]);
      assert.equal((await opening(service)).activities[0]?.restartedAt, at(4).occurredAt);
    }
  });

  it("begins again for the questions of its evaluations too", async (t) => {
    const service = await served(t, files);
    await send(service, 1, opened(why, 2), again(4), opened(why, 7), opened(why, 9));
    assert.deepEqual(await seen(service), [[why, { seen: true }, 7]]);
  });

  it("can be undone and taken away", async (t) => {
    const service = await served(t, files);
    await send(service, 1, opened(guess, 5), opened(guess, 3));
    await undo(service, 3, 2);
    assert.deepEqual(await seen(service), [[guess, { seen: true }, 5]]);
    await send(service, 4, opened(guess, 6, null));
    assert.deepEqual(await seen(service), []);
    await send(service, 5, opened(guess, 8));
    assert.deepEqual(await seen(service), [[guess, { seen: true }, 8]]);
  });

  it("goes to a whole and equivalent successor, and never asks the learner anything", async (t) => {
    for (const [equivalence, expected] of [["full", [["prompt:new/guess", { seen: true }, 3, guess]]], ["partial", []]] as const) {
      const service = await served(t, files);
      await send(service, 1, opened(guess, 3));
      await evolve(service, ["new"], became("physics.read", ["new", equivalence]));
      assert.deepEqual(await seen(service), expected);
      assert.deepEqual(suggestionsAnswer.parse(await (await service.get("/api/1/suggestions")).json()).suggestions, []);
      await send(service, 2, opened("prompt:new/guess", 9));
      assert.deepEqual((await seen(service)).map(([, , minute]) => minute), [equivalence === "full" ? 3 : 9]);
      await send(service, 3, opened("prompt:new/guess", 10, null));
      assert.deepEqual(await seen(service), []);
      await send(service, 4, opened("prompt:new/guess", 12));
      assert.deepEqual(await seen(service), [["prompt:new/guess", { seen: true }, 12]]);
    }
  });

  it("does not come back when it was taken away under an identifier that was replaced later", async (t) => {
    const service = await served(t, files);
    await send(service, 1, opened(guess, 3));
    await evolve(service, ["mid"], became("physics.read", ["mid", "full"]));
    await send(service, 2, opened("prompt:mid/guess", 5, null));
    assert.deepEqual(await seen(service), []);
    await evolve(service, ["new"], became("physics.read", ["mid", "full"]), became("mid", ["new", "full"]));
    assert.deepEqual(await seen(service), []);
  });

  it("is refused about something else or with another value, and nothing is stored", async (t) => {
    const service = await served(t, files);
    for (const change of [opened(read, 1), opened(guess, 1, { seen: false }), opened(guess, 1, {}), opened(guess, 1, { seen: true, times: 2 })]) {
      await failure(await service.post("/api/1/changes", { ...stamp(1), ...change }), 400, "invalid-request");
    }
    await failure(await service.post("/api/1/changes", { ...stamp(1), ...opened("prompt:physics.read/other", 1) }), 404, "unknown-reference");
    assert.equal((await opening(service)).seq, 0);
  });
});

function exported({ dataDirectory }: Served, name = "export"): (file: string) => string {
  const folder = join(dataDirectory, "..", name);
  exportStudy({ dataDirectory, folder });
  return (file) => readFileSync(join(folder, file), "utf8");
}
/** What it says of each text, by its words. */
const said = (writings: string) => Object.fromEntries(writings.split("\n### ").slice(1).map((one) =>
  [/^> (.*)$/m.exec(one)?.[1], /^.*la respuesta.*$/m.exec(one)?.[0]]));

describe("the export of what was written and the answer", () => {
  const SAW = "La vi por primera vez el 2027-01-15 08:06 UTC.";

  it("says which was first, only for what is known", async (t) => {
    const service = await served(t, files);
    await send(service, 1, opened(guess, 5), opened(guess, 9),
      writes("a ciegas", 2, 1), writes("empezado", 2, 2), writes("empezado y cambiado", 7, 2), writes("después", 6, 3), writes("igual", 2, 4), writes("igual", 8, 4),
      { ...text("prompt:physics.read/tell", 5, { kind: "explanation", text: "sin nada anotado" }), ...at(1) },
      { ...text(guess, 6, { kind: "prediction", text: "sigue" }), ...at(7), basedOn: changeId(99) });
    assert.deepEqual(said(exported(service)("escritos.md")), {
      "a ciegas": `Lo escribí antes de ver la respuesta. ${SAW}`,
      "empezado y cambiado": `Lo empecé antes de ver la respuesta y lo cambié después. ${SAW}`,
      "después": `Lo escribí después de ver la respuesta. ${SAW}`,
      // Saving the same words again is not changing them.
      "igual": `Lo escribí antes de ver la respuesta. ${SAW}`,
      "sin nada anotado": undefined,
      // What it was before is not in this study.
      "sigue": `Lo cambié después de ver la respuesta. ${SAW}`,
    });
    assert.match(exported(service, "other")("progreso.md"), /- \*\*physics\.read: ¿Qué camino gana\?\*\*: vi la respuesta \(2027-01-15 08:06 UTC\)\. `prompt:physics\.read\/guess`/);
    assert.match(exported(service, "guide")("LEEME.md"), /antes o después de ver la respuesta/);
  });

  it("goes by when each version was written, and not by when it arrived", async (t) => {
    const service = await served(t, files);
    await send(service, 1, opened(guess, 5), { ...writes("cambiado", 7), basedOn: changeId(99) }, { ...writes("empezado", 2), changeId: changeId(99), basedOn: null });
    assert.deepEqual(said(exported(service)("escritos.md")), {
      "cambiado": `Lo empecé antes de ver la respuesta y lo cambié después. ${SAW}`, "empezado": `Lo escribí antes de ver la respuesta. ${SAW}`,
    });
  });

  it("remembers that it was seen before beginning again", async (t) => {
    const service = await served(t, files);
    await send(service, 1, opened(guess, 5), again(10), writes("otra vez", 12), opened(guess, 15));
    assert.deepEqual(said(exported(service)("escritos.md")), { "otra vez": `Lo escribí después de ver la respuesta. ${SAW}` });
  });

  it("does not say that it was before when the answer was seen under an earlier identifier", async (t) => {
    const service = await served(t, files);
    await send(service, 1, opened(guess, 5));
    await evolve(service, ["new"], became("physics.read", ["new", "full"]));
    await send(service, 2, { ...text("prompt:new/guess", 1, { kind: "prediction", text: "con otro nombre" }), ...at(8) }, opened("prompt:new/guess", 9));
    assert.deepEqual(said(exported(service)("escritos.md")), { "con otro nombre": undefined });
    // Without the content, nobody knows whether it had another identifier.
    await service.service.stop();
    rmSync(join(service.dataDirectory, "content.db"));
    assert.deepEqual(said(exported(service, "alone")("escritos.md")), { "con otro nombre": undefined });
    writeFileSync(join(service.dataDirectory, "content.db"), "");
    assert.deepEqual(said(exported(service, "empty")("escritos.md")), { "con otro nombre": undefined });
  });

  it("does not count what was written before deleting the text", async (t) => {
    const service = await served(t, files);
    await send(service, 1, writes("a", 1), { ...writes("", 2), value: null }, opened(guess, 5), writes("de nuevo", 8));
    assert.deepEqual(said(exported(service)("escritos.md")), { "de nuevo": `Lo escribí después de ver la respuesta. ${SAW}` });
  });
});

describe("the order that is said in the export", () => {
  const BEFORE = "Lo escribí antes de ver la respuesta.";
  const AFTER = "Lo escribí después de ver la respuesta.";
  const seenAt = (minute: number) => `La vi por primera vez el 2027-01-15 08:${String(1 + minute).padStart(2, "0")} UTC.`;
  const order = (service: Served, name?: string) => said(exported(service, name)("escritos.md"));
  async function reword({ write, service }: Served, words: string) {
    write({ "programs/physics/read.yaml": contentOf.activity("physics.read", { evaluations: ["exam"], prompts: [{ id: "guess", role: "try", text: words }] }) });
    assert.deepEqual(await service.study.content.refresh(), { status: "rebuilt" });
  }

  it("is only that of the answer of the same question, and not of one with other words (B)", async (t) => {
    const service = await served(t, files);
    await send(service, 1, writes("la vieja", 2, 1), opened(guess, 5));
    await reword(service, "¿Otra?");
    await send(service, 3, writes("la nueva, sin mirar", 7, 2));
    assert.deepEqual(order(service), { "la vieja": `${BEFORE} ${seenAt(5)}`, "la nueva, sin mirar": undefined });
    await send(service, 4, opened(guess, 9), writes("la nueva, después", 11, 3), writes("la vieja, cambiada", 12, 1));
    assert.deepEqual(order(service, "later"), {
      // It was written under both questions.
      "la vieja, cambiada": undefined, "la nueva, sin mirar": `${BEFORE} ${seenAt(9)}`, "la nueva, después": `${AFTER} ${seenAt(9)}`,
    });
  });

  it("is that of the first time when the very same words come back after deleting them (C)", async (t) => {
    const service = await served(t, files);
    const gone = (minute: number, id: number): Fields => ({ ...writes("", minute, id), value: null });
    // As the application does it, which has no version in view any more, and as another client can.
    await send(service, 1, writes("a", 2, 1), writes("b", 2, 2), writes("c entera", 2, 3), writes("d", 2, 4), opened(guess, 5),
      gone(7, 1), { ...writes("a", 8, 1), basedOn: null }, gone(7, 2), writes("b", 8, 2),
      writes("c ent", 6, 3), gone(7, 3), { ...writes("c entera", 8, 3), basedOn: null }, gone(7, 4), { ...writes("d, otra", 8, 4), basedOn: null });
    const first = `${BEFORE} ${seenAt(5)}`;
    assert.deepEqual(order(service), { a: first, b: first, "c entera": first, "d, otra": `${AFTER} ${seenAt(5)}` });
  });

  it("is not said when nobody knows what was in view, in the text or in the answer (E)", async (t) => {
    const service = await served(t, files);
    const unknown = { contentFingerprint: undefined };
    await send(service, 1, opened(guess, 5), { ...writes("traída", 8, 1), ...unknown }, { ...writes("traída y seguida", 8, 2), ...unknown }, writes("traída y seguida, más", 9, 2),
      // The same words again say nothing new.
      writes("sabida", 2, 3), { ...writes("sabida", 8, 3), ...unknown });
    assert.deepEqual(order(service), { "traída": undefined, "traída y seguida, más": undefined, "sabida": `${BEFORE} ${seenAt(5)}` });
    await send(service, 7, { ...opened(guess, 1), ...unknown });
    assert.deepEqual(order(service, "later"), { "traída": undefined, "traída y seguida, más": undefined, "sabida": undefined });
  });

  it("goes with progress that says where one is only since the activity was begun again", async (t) => {
    const service = await served(t, files);
    const detail = (reference: string, name: string, value: Fields, minute: number): Fields => ({ field: "session", reference, detail: name, value, ...at(minute) });
    await send(service, 1, detail(read, "act", { act: "finish" }, 1), detail(guess, "recall", { remembered: true }, 1), opened(guess, 2), again(4), detail(read, "outcome", { outcome: "understood" }, 6));
    const sessions = /## Sesiones\n\n([^]*?)\n\n## /.exec(exported(service)("progreso.md"))?.[1]?.split("\n").map((line) => /: ([^:(]*) \(/.exec(line)?.[1]);
    assert.deepEqual(sessions, ["lo entendí", "vi la respuesta"]);
  });
});

describe("an answer whose question changed its words", () => {
  it("is still the one that was seen", async (t) => {
    const service = await served(t, files);
    await send(service, 1, opened(guess, 5));
    service.write({ "programs/physics/read.yaml": contentOf.activity("physics.read", { evaluations: ["exam"], prompts: [{ id: "guess", role: "try", text: "¿Otra?" }] }) });
    assert.deepEqual(await service.service.study.content.refresh(), { status: "rebuilt" });
    assert.deepEqual(await seen(service), [[guess, { seen: true }, 5]]);
  });
});
