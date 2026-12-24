import assert from "node:assert/strict";
import { readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, it } from "node:test";
import { exportStudy, makeBackups } from "../src/index.ts";
import { historyAnswer, recordAnswer } from "../src/protocol.ts";
import { became, changeId, contentOf, RECEIVED, stamp, task } from "./fixtures.ts";
import { evolve, files, guess, opening, read, send, text, undo, type Fields } from "./programs.ts";
import { failure, served, type Served } from "./served.ts";

const [FIRST, SECOND, THIRD] = ["¿Qué camino gana?", "¿Qué camino hace mínima la acción?", "¿Cuál es estacionaria?"];
const answer = (words: string, id = 1): Fields => text(guess, id, { kind: "prediction", text: words });

/** Puts other words in the question, under the same identifier. */
async function reword({ write, service }: Served, words: string, more: Fields = {}) {
  write({ "programs/physics/read.yaml": contentOf.activity("physics.read", { evaluations: ["exam"], prompts: [{ id: "guess", role: "try", text: words }], ...more }) });
  assert.deepEqual(await service.study.content.refresh(), { status: "rebuilt" });
}

const askedAs = async (service: Served) => (await opening(service)).writings.map((writing) => writing.askedAs.map(({ title, isSure }) => [title, isSure]));
const history = async ({ get }: Served) => historyAnswer.parse(await (await get("/api/1/history")).json()).changes.reverse();

function exported({ dataDirectory }: Served, name = "export"): (file: string) => string {
  const folder = join(dataDirectory, "..", name);
  exportStudy({ dataDirectory, folder });
  return (file) => readFileSync(join(folder, file), "utf8");
}
/** The rows of the titles, without what tells them apart. */
function storedTitles({ dataDirectory }: Served): string[] {
  const database = new DatabaseSync(join(dataDirectory, "personal.db"), { readOnly: true });
  try {
    return database.prepare("SELECT reference || ' ' || title AS title FROM title ORDER BY title").all().map((row) => String(row["title"]));
  } finally {
    database.close();
  }
}

describe("the words of a question that was answered", () => {
  it("are those of when it was written, for each change, and are stored once", async (t) => {
    const service = await served(t, files);
    await send(service, 1, answer("a"), answer("b"));
    await reword(service, SECOND);
    await send(service, 3, answer("c"));
    await undo(service, 4, 3);
    const changes = await history(service);
    assert.deepEqual(changes.map(({ title, isTitleSure }) => [title, isTitleSure]), [
      [`physics.read: ${FIRST}`, true], [`physics.read: ${FIRST}`, true], [`physics.read: ${SECOND}`, true], [`physics.read: ${SECOND}`, true],
    ]);
    assert.deepEqual(storedTitles(service), [`activity:physics.read physics.read`, `${guess} ${SECOND}`, `${guess} ${FIRST}`].sort());
  });

  it("are given with the text when they are not those of now, also after it was edited with the new ones", async (t) => {
    const service = await served(t, files);
    await send(service, 1, answer("a"), answer("a, sigue"));
    assert.deepEqual(await askedAs(service), [[]]);
    await reword(service, SECOND);
    assert.deepEqual(await askedAs(service), [[[FIRST, true]]]);
    await send(service, 3, answer("b"));
    assert.deepEqual(await askedAs(service), [[[FIRST, true]]]);
    await reword(service, THIRD);
    const [writing] = (await opening(service)).writings;
    assert.deepEqual(writing?.askedAs, [
      { title: FIRST, isSure: true, occurredAt: stamp(1).occurredAt, utcOffset: null }, { title: SECOND, isSure: true, occurredAt: stamp(3).occurredAt, utcOffset: null },
    ]);
    await undo(service, 4, 3);
    assert.deepEqual(await askedAs(service), [[[FIRST, true]]]);
    await reword(service, FIRST, { title: "Otro título" });
    assert.deepEqual(await askedAs(service), [[]]);
  });

  it("are still those of a text that goes on from an undo, without those of what was undone", async (t) => {
    const service = await served(t, files);
    await send(service, 1, answer("a"));
    await reword(service, SECOND);
    await send(service, 2, answer("b"));
    await undo(service, 3, 2);
    await send(service, 4, answer("c"));
    assert.deepEqual(await askedAs(service), [[[FIRST, true]]]);
    await reword(service, THIRD);
    await send(service, 5, answer("d"));
    await undo(service, 6, 5);
    await reword(service, FIRST);
    await send(service, 7, answer("e"));
    // Those of "d" are not among them: it was undone.
    assert.deepEqual(await askedAs(service), [[[SECOND, true]]]);
  });

  it("are not those of a text that was deleted before this one was begun", async (t) => {
    const service = await served(t, files);
    await send(service, 1, answer("a"));
    await reword(service, SECOND);
    await send(service, 2, { ...answer("a"), value: null, basedOn: changeId(1) }, { ...answer("b"), basedOn: changeId(2) });
    assert.deepEqual(await askedAs(service), [[]]);
  });

  it("belong to each version of a text", async (t) => {
    const service = await served(t, files);
    await send(service, 1, answer("a"));
    await reword(service, SECOND);
    await send(service, 2, answer("b"), { ...answer("c"), basedOn: changeId(1) }, answer("aparte", 5));
    assert.deepEqual(await askedAs(service), [[[FIRST, true]], [[FIRST, true]], []]);
  });

  it("are those that the client had in view, although the service had others by then", async (t) => {
    const service = await served(t, files);
    const old = { contentFingerprint: service.service.study.content.fingerprint() };
    await reword(service, SECOND);
    await reword(service, THIRD);
    await send(service, 1, { ...answer("sin conexión"), ...old });
    assert.deepEqual(await askedAs(service), [[[FIRST, true]]]);
    assert.deepEqual((await history(service)).map(({ title, isTitleSure }) => [title, isTitleSure]), [[`physics.read: ${FIRST}`, true]]);
  });

  it("are not those of now when the client was showing a content without the question", async (t) => {
    const service = await served(t, files);
    await send(service, 1, answer("a"));
    service.write({ "programs/physics/read.yaml": contentOf.activity("physics.read", { evaluations: ["exam"] }) });
    assert.deepEqual(await service.service.study.content.refresh(), { status: "rebuilt" });
    const without = { contentFingerprint: service.service.study.content.fingerprint() };
    await reword(service, SECOND);
    await send(service, 2, { ...answer("b"), ...without }, answer("c"));
    assert.deepEqual((await history(service)).map(({ title, isTitleSure }) => [title, isTitleSure]), [
      [`physics.read: ${FIRST}`, true], [`physics.read: ${FIRST}`, true], [`physics.read: ${SECOND}`, true],
    ]);
  });

  it("are said not to be sure when the client does not say what it showed, or nobody knows that content any more", async (t) => {
    const service = await served(t, files);
    await send(service, 1, { ...answer("a"), contentFingerprint: undefined }, { ...answer("b", 2), contentFingerprint: "0".repeat(64) });
    await reword(service, SECOND);
    assert.deepEqual(await askedAs(service), [[[FIRST, false]], [[FIRST, false]]]);
    assert.deepEqual((await history(service)).map(({ isTitleSure }) => isTitleSure), [false, false]);
  });

  it("stay not sure when they come from a change where they were not, although the client says what it showed", async (t) => {
    const service = await served(t, files);
    await send(service, 1, { ...answer("a"), contentFingerprint: undefined });
    service.write({ "programs/physics/read.yaml": contentOf.activity("physics.read", { evaluations: ["exam"] }) });
    assert.deepEqual(await service.service.study.content.refresh(), { status: "rebuilt" });
    await send(service, 2, answer("b"));
    assert.deepEqual((await history(service)).map(({ title, isTitleSure }) => [title, isTitleSure]), [
      [`physics.read: ${FIRST}`, false], [`physics.read: ${FIRST}`, false],
    ]);
  });

  it("have the choices, because an answer can be only one of them", async (t) => {
    const choose = (...distractors: string[]) => ({
      "exam.yaml": { format: 1, kind: "evaluation", id: "exam", title: "Oral", questions: [
        { id: "why", type: "multiple-choice", prompt: "¿Cuál?", correctOptions: ["Una"], distractors: distractors.map((option) => ({ text: option })) },
      ] },
    });
    const service = await served(t, { ...files, ...choose("Otra", "Ambas") });
    await send(service, 1, text("question:exam/why", 1, { kind: "answer", text: "La primera" }));
    service.write(choose("Ninguna"));
    assert.deepEqual(await service.service.study.content.refresh(), { status: "rebuilt" });
    // In an order that does not say which one is right.
    assert.deepEqual(await askedAs(service), [[["¿Cuál?\n\n- Ambas\n- Otra\n- Una", true]]]);
  });

  it("go with a text whose question is gone, and an edit there does not lose them", async (t) => {
    const service = await served(t, files);
    await send(service, 1, answer("a"));
    await reword(service, SECOND);
    await send(service, 2, answer("b"));
    service.write({ "programs/physics/read.yaml": contentOf.activity("physics.read", { evaluations: ["exam"] }) });
    assert.deepEqual(await service.service.study.content.refresh(), { status: "rebuilt" });
    const gone = async () => (await opening(service)).unplaced.map(({ title, askedAs: others }) => [title, others.map((other) => other.title)]);
    assert.deepEqual(await gone(), [[`physics.read: ${SECOND}`, [FIRST]]]);
    await send(service, 3, answer("c"));
    assert.deepEqual(await gone(), [[`physics.read: ${SECOND}`, [FIRST]]]);
  });

  it("go with it to another identifier, next to those of now", async (t) => {
    const service = await served(t, files);
    await send(service, 1, answer("a"));
    await reword(service, SECOND);
    service.write({ "programs/physics/read.yaml": undefined });
    await evolveTo(service);
    assert.deepEqual((await opening(service)).writings.map(({ shownAt, askedAs: others }) => [shownAt, others.length]), [["prompt:new/guess", 0]]);
  });

  it("are under the digests: none can change or go away without being noticed", async (t) => {
    const service = await served(t, files);
    await send(service, 1, answer("a"));
    const { dataDirectory } = service;
    const attempt = (sql: string) => {
      const database = new DatabaseSync(join(dataDirectory, "personal.db"));
      const before = database.prepare("SELECT * FROM title").all();
      database.exec(sql);
      try {
        assert.throws(() => makeBackups({ dataDirectory, now: () => RECEIVED }), { code: "damaged", message: /title/ }, sql);
      } finally {
        database.exec("DELETE FROM title");
        for (const row of before) database.prepare("INSERT INTO title (digest, reference, title) VALUES (?, ?, ?)").run(...["digest", "reference", "title"].map((name) => String(row[name])));
        database.close();
      }
    };
    attempt(`UPDATE title SET title = '${SECOND}' WHERE reference LIKE 'prompt:%'`);
    attempt("DELETE FROM title WHERE reference LIKE 'prompt:%'");
    assert.equal(makeBackups({ dataDirectory, now: () => RECEIVED }).main.status, "made");
  });
});

/** The activity becomes another with the first words. */
async function evolveTo(service: Served) {
  service.write({ "programs/physics/read.yaml": contentOf.activity("physics.read") });
  await evolve(service, ["new"], became("physics.read", ["new", "full"]));
}

describe("the local time of a change", () => {
  it("is stored with it and given back, and is part of what makes it the same change", async (t) => {
    const service = await served(t, files);
    const sent = { ...stamp(1), utcOffset: -180, ...task("physics.read", "completed") };
    const first = await service.post("/api/1/changes", sent);
    assert.equal(first.status, 201, await first.clone().text());
    assert.equal(recordAnswer.parse(await first.json()).change.utcOffset, -180);
    assert.equal((await service.post("/api/1/changes", sent)).status, 200);
    await failure(await service.post("/api/1/changes", { ...sent, utcOffset: -120 }), 409, "change-id-reused");
    assert.equal((await service.post("/api/1/undos", { ...stamp(2), utcOffset: 60, undoes: changeId(1) })).status, 201);
    await send(service, 3, { ...answer("a"), utcOffset: 345 }, task("physics.read", "pending"),
      { field: "session", reference: read, detail: "act", value: { act: "read" }, utcOffset: 60 });
    assert.deepEqual((await history(service)).map(({ utcOffset }) => utcOffset), [-180, 60, 345, null, 60]);
    const { writings, sessions } = await opening(service);
    assert.deepEqual([writings[0]?.utcOffset, sessions[0]?.utcOffset], [345, 60]);
  });

  it("is an offset that a place can have", async (t) => {
    const service = await served(t, files);
    let number = 0;
    for (const utcOffset of [-720, -570, -0, 0, 345, 765, 840]) {
      const change = JSON.stringify({ ...stamp(number += 1), ...task("physics.read", "completed"), utcOffset });
      for (const status of [201, 200]) assert.equal((await service.post("/api/1/changes", Object.is(utcOffset, -0) ? change.replace('"utcOffset":0', '"utcOffset":-0') : change)).status, status);
    }
    for (const utcOffset of [-735, 855, 10, 60.5, "-180", null]) {
      const message = await failure(await service.post("/api/1/changes", { ...stamp(50), ...task("physics.read", "completed"), utcOffset }), 400, "invalid-request");
      assert.match(message, /utcOffset/);
    }
    assert.equal((await history(service)).length, number);
  });

  it("is under the digests", async (t) => {
    const service = await served(t, files);
    await send(service, 1, { ...answer("a"), utcOffset: -180 });
    const database = new DatabaseSync(join(service.dataDirectory, "personal.db"));
    database.exec("UPDATE change SET utc_offset = 0");
    database.close();
    assert.throws(() => makeBackups({ dataDirectory: service.dataDirectory, now: () => RECEIVED }), { code: "damaged", message: /change 1/ });
  });
});

describe("the export, for somebody who reads it in twenty years", () => {
  it("has the dates of the person, with the offset, and says when it is not known", async (t) => {
    const service = await served(t, files);
    // 24 December, 22:30 in Buenos Aires.
    const occurredAt = Date.UTC(2026, 11, 25, 1, 30);
    await send(service, 1, { ...task("physics.read", "completed"), occurredAt, utcOffset: -180 }, { ...answer("a"), occurredAt, utcOffset: 345 }, answer("b", 2));
    const file = exported(service);
    assert.match(file("progreso.md"), /physics\.read\*\*: completada \(2026-12-24 22:30 -03:00\)/);
    assert.match(file("escritos.md"), /### Predicción, 2026-12-25 07:15 \+05:45\n[^]*### Predicción, 2027-01-15 08:00 UTC\n/);
    const [first, , third] = file("historial.jsonl").trimEnd().split("\n").map((line): Fields => JSON.parse(line));
    assert.deepEqual([first?.["occurredAt"], first?.["receivedAt"], third?.["occurredAt"]], ["2026-12-24T22:30:00.000-03:00", new Date(RECEIVED).toISOString(), "2027-01-15T08:00:00.003Z"]);
  });

  it("has each text with the question as it was, and as it is now", async (t) => {
    const service = await served(t, files);
    await send(service, 1, answer("a"), answer("otro", 2));
    await reword(service, SECOND);
    await send(service, 3, answer("a, corregida"));
    await reword(service, THIRD);
    const file = exported(service);
    const group = file("escritos.md");
    assert.match(group, new RegExp(`^## physics\\.read: ${escaped(THIRD)}$`, "m"));
    assert.match(group, new RegExp(`Lo que decía la pregunta:\n\n- Cuando lo escribí: «${escaped(FIRST)}»\n- Desde el 2027-01-15 08:00 UTC: «${escaped(SECOND)}»\n\n> a, corregida\n`));
    assert.match(group, new RegExp(`Lo que decía la pregunta:\n\n- Cuando lo escribí: «${escaped(FIRST)}»\n\n> otro\n`));
    const titles = file("historial.jsonl").trimEnd().split("\n").map((line): unknown => JSON.parse(line).title);
    assert.deepEqual(titles, [FIRST, FIRST, SECOND].map((words) => `physics.read: ${words}`));
    // It can be read without the content too, with the last words that something was recorded about.
    await service.service.stop();
    rmSync(join(service.dataDirectory, "content.db"));
    assert.match(exported(service, "alone")("escritos.md"), new RegExp(`^## physics\\.read: ${escaped(SECOND)}$[^]*Cuando lo escribí: «${escaped(FIRST)}»`, "m"));
  });

  it("is written although the content cannot be read, with the last words that something was recorded about", async (t) => {
    const service = await served(t, files);
    await send(service, 1, answer("a"));
    await reword(service, SECOND);
    await service.service.stop();
    const database = new DatabaseSync(join(service.dataDirectory, "content.db"));
    database.exec("DROP TABLE definition");
    database.close();
    assert.match(exported(service)("escritos.md"), new RegExp(`^## physics\\.read: ${escaped(FIRST)}$[^]*^> a$`, "m"));
  });

  it("says nothing of the words when they are the same, and says it when they are not sure", async (t) => {
    const service = await served(t, files);
    await send(service, 1, answer("a"), { ...answer("b", 2), contentFingerprint: undefined });
    const writings = exported(service)("escritos.md");
    assert.equal(writings.split("Lo que decía la pregunta").length, 2);
    assert.match(writings, new RegExp(`- Cuando lo escribí: «${escaped(FIRST)}» \\(no es seguro\\)\n\n> b`));
  });

  it("tells apart two versions of the same text, also when they are of the same minute", async (t) => {
    const service = await served(t, files);
    await send(service, 1, answer("a"), answer("b"), { ...answer("c"), basedOn: changeId(1) }, answer("aparte", 5));
    const headings = exported(service)("escritos.md").split("\n").filter((line) => line.startsWith("### "));
    const date = "2027-01-15 08:00 UTC";
    assert.deepEqual(headings, [`### Predicción, ${date} (versión 1 de 2)`, `### Predicción, ${date} (versión 2 de 2)`, `### Predicción, ${date}`]);
  });
});

const escaped = (words: string) => words.replace(/[?.]/g, "\\$&");
