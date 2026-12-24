import assert from "node:assert/strict";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, it } from "node:test";
import { textsAnswer } from "../src/protocol.ts";
import { became, changeId, contentOf, RECEIVED, stamp } from "./fixtures.ts";
import { evolve, files, guess, read, send, text, undo, type Fields } from "./programs.ts";
import { failure, served, type Served } from "./served.ts";

const MINUTE = 60_000;
const at = (change: Fields, minute: number): Fields => ({ ...change, occurredAt: RECEIVED + minute * MINUTE });
const doubt = (reference: string, id: number, words: string, resolved = false) => text(reference, id, { kind: "doubt", text: words, resolved });
const note = (reference: string, id: number, words: string) => text(reference, id, { kind: "note", text: words });

const list = async ({ get }: Served, query: Record<string, string> = {}) => {
  const answer = await get(`/api/1/texts?${new URLSearchParams(query)}`);
  assert.equal(answer.status, 200);
  return textsAnswer.parse(await answer.json());
};
const said = async (service: Served, query: Record<string, string> = {}) => (await list(service, query)).texts.map(({ value }) => value.text);

describe("the list of texts", () => {
  it("has every one, the last changed first by the clock of the learner, with where it was written", async (t) => {
    const service = await served(t, files);
    const place = { where: "part:book/first/ch1", page: "39" };
    await send(service, 1,
      at(text(guess, 1, { kind: "prediction", text: "Gana el uniforme." }), 5),
      at(text("question:exam/why", 2, { kind: "answer", text: "Porque sí." }), 3),
      // It arrives later, but it was written before.
      at(text(read, 3, { kind: "doubt", text: "¿Y si no?", resolved: false, place }), 1),
      at({ ...note("program:physics", 4, "Volver."), utcOffset: -180 }, 4));
    const { texts, next, contentFingerprint } = await list(service);
    assert.equal(next, null);
    assert.equal(contentFingerprint, service.service.study.content.fingerprint());
    const common = { field: "writing", apartFrom: null, utcOffset: null, placeTitle: null, asked: null, programs: ["physics"] };
    const id = (number: number) => `00000000-0000-4000-9000-${String(number).padStart(12, "0")}`;
    assert.deepEqual(texts, [
      { ...common, reference: guess, writing: id(1), value: { kind: "prediction", text: "Gana el uniforme." }, occurredAt: RECEIVED + 5 * MINUTE, changeId: changeId(1),
        shownAt: [guess], owners: [read], title: "physics.read", asked: "¿Qué camino gana?" },
      { ...common, reference: "program:physics", writing: id(4), value: { kind: "note", text: "Volver." }, occurredAt: RECEIVED + 4 * MINUTE, utcOffset: -180, changeId: changeId(4),
        shownAt: ["program:physics"], owners: ["program:physics"], title: "physics" },
      { ...common, reference: "question:exam/why", writing: id(2), value: { kind: "answer", text: "Porque sí." }, occurredAt: RECEIVED + 3 * MINUTE, changeId: changeId(2),
        shownAt: ["question:exam/why"], owners: ["evaluation:exam"], title: "Oral", asked: "¿Por qué?" },
      { ...common, reference: read, writing: id(3), value: { kind: "doubt", text: "¿Y si no?", resolved: false, place }, occurredAt: RECEIVED + MINUTE, changeId: changeId(3),
        shownAt: [read], owners: [read], title: "physics.read", placeTitle: "Book (first): One" },
    ]);
  });

  it("can be of one kind, and of the doubts that are open: one is solved and opened again as any edit", async (t) => {
    const service = await served(t, files);
    await send(service, 1, note(read, 1, "nota"), doubt(read, 2, "abierta"), doubt(read, 3, "otra"));
    assert.deepEqual([await said(service, { kind: "note" }), await said(service, { kind: "doubt" }), await said(service, { kind: "answer" })], [["nota"], ["otra", "abierta"], []]);
    await send(service, 4, doubt(read, 2, "abierta", true));
    assert.deepEqual([await said(service, { open: "true" }), await said(service, { kind: "doubt" })], [["otra"], ["abierta", "otra"]]);
    await undo(service, 5, 4);
    assert.deepEqual(await said(service, { open: "true" }), ["otra", "abierta"]);
    await send(service, 6, doubt(read, 2, "abierta", true), doubt(read, 2, "abierta"));
    assert.deepEqual(await said(service, { open: "true" }), ["abierta", "otra"]);
  });

  it("finds words whatever their accents and capitals, in any order and also inside others and in formulas", async (t) => {
    const service = await served(t, files);
    await send(service, 1, note(read, 1, "La ENERGÍA cinética es $\\frac{1}{2}mv^2$."), doubt(read, 2, "¿Se conserva la energía?"), note(read, 3, "Un año después"));
    const cases: [string, string[]][] = [
      ["energia", ["¿Se conserva la energía?", "La ENERGÍA cinética es $\\frac{1}{2}mv^2$."]], ["CINÉTICA energía", ["La ENERGÍA cinética es $\\frac{1}{2}mv^2$."]],
      ["energía inercia", []], ["\\frac{1}", ["La ENERGÍA cinética es $\\frac{1}{2}mv^2$."]], ["ano", ["Un año después"]], ["  ", ["Un año después", "¿Se conserva la energía?", "La ENERGÍA cinética es $\\frac{1}{2}mv^2$."]],
      ["100%", []], ["_", []],
    ];
    for (const [words, found] of cases) assert.deepEqual(await said(service, { words }), found, words);
    assert.deepEqual(await said(service, { words: "energia", kind: "note" }), ["La ENERGÍA cinética es $\\frac{1}{2}mv^2$."]);
  });

  it("can be of one program, and one that two programs share is of both", async (t) => {
    const shared = { ...files, "programs/software/program.yaml": contentOf.program("software", ["software.build", "physics.read"]) };
    const service = await served(t, shared);
    await send(service, 1, note("activity:software.build", 1, "software"), note(guess.replace(/^prompt:(.*)\/guess$/, "activity:$1"), 2, "de los dos"), note("program:physics", 3, "física"));
    assert.deepEqual((await list(service)).texts.map(({ value, programs }) => [value.text, programs]), [["física", ["physics"]], ["de los dos", ["physics", "software"]], ["software", ["software"]]]);
    assert.deepEqual([await said(service, { program: "physics" }), await said(service, { program: "software" })], [["física", "de los dos"], ["de los dos", "software"]]);
    await failure(await service.get("/api/1/texts?program=other"), 404, "unknown-program");
  });

  it("does not have what was deleted, and has what was about something that is gone, where it waits or nowhere", async (t) => {
    const service = await served(t, files);
    await send(service, 1, note(read, 1, "sigue"), text(guess, 2, { kind: "answer", text: "espera" }), note(read, 3, "borrada"), { ...note(read, 3, ""), value: null });
    await evolve(service, ["physics.new"], became("physics.read", ["physics.new", "partial"]));
    const waiting = await list(service, { program: "physics" });
    assert.deepEqual(waiting.texts.map(({ value, shownAt, owners, title, asked, programs }) => [value.text, shownAt, owners, title, asked, programs]), [
      ["espera", [], ["activity:physics.new"], "physics.new", "¿Qué camino gana?", ["physics"]], ["sigue", [], ["activity:physics.new"], "physics.new", null, ["physics"]],
    ]);
    const decide = (decision: string) => ({ field: "succession", reference: read, successor: "activity:physics.new", value: { decision } });
    await send(service, 5, decide("accepted"));
    assert.deepEqual((await list(service, { words: "sigue" })).texts[0]?.shownAt, ["activity:physics.new"]);
    await send(service, 6, decide("declined"));
    const [alone] = (await list(service, { words: "sigue" })).texts;
    assert.deepEqual([alone?.shownAt, alone?.owners, alone?.title, alone?.programs], [[], [], "physics.read", []]);
    assert.ok(!(await said(service, { program: "physics" })).includes("sigue"));
  });

  it("comes by pages, which do not repeat a text nor lose another one that did not change meanwhile", async (t) => {
    const service = await served(t, files);
    // Several at the same time, as when a device sends what it kept.
    await send(service, 1, ...Array.from({ length: 7 }, (_, index) => at(note(read, index + 1, `n${index + 1}`), index < 3 ? 0 : index)));
    const all = await said(service);
    assert.deepEqual(all, ["n7", "n6", "n5", "n4", "n3", "n2", "n1"]);
    const first = await list(service, { limit: "3" });
    assert.deepEqual(first.texts.map(({ value }) => value.text), all.slice(0, 3));
    await send(service, 8, at(note(read, 5, "n5, otra vez"), 60), at(note(read, 2, "n2, otra vez"), 61));
    const second = await list(service, { limit: "3", before: first.next ?? "" });
    assert.deepEqual(second.texts.map(({ value }) => value.text), ["n4", "n3", "n1"]);
    assert.equal(second.next, null);
  });

  it("refuses what it does not understand", async (t) => {
    const { get } = await served(t, files);
    for (const query of ["limit=0", "limit=201", "limit=x", "kind=mood", "open=false", "before=x", "before=", "other=1", `words=${"x".repeat(201)}`]) {
      await failure(await get(`/api/1/texts?${query}`), 400, "invalid-request");
    }
  });

  it("is read and searched at once although there are 5,000 texts", async (t) => {
    const service = await served(t, files);
    await send(service, 1, note(read, 1, `Una explicación larga de la inercia. ${"La energía se conserva. ".repeat(60)}`));
    const database = new DatabaseSync(join(service.dataDirectory, "personal.db"));
    // Written directly, because one by one would take long. Each text has its own first change.
    database.exec(`
      PRAGMA foreign_keys = OFF;
      WITH RECURSIVE n(i) AS (SELECT 2 UNION ALL SELECT i + 1 FROM n WHERE i < 5000)
      INSERT INTO change SELECT i, printf('00000000-0000-4000-8000-%012d', i), device_id, occurred_at, utc_offset, received_at, content_fingerprint, NULL, field, reference,
        printf('00000000-0000-4000-9000-%012d', i), NULL, NULL, NULL, new_value, NULL, i, settles, titles, knows_titles, digest FROM n JOIN change ON seq = 1;
      INSERT INTO current_state SELECT field, reference, item, new_value, seq FROM change WHERE seq > 1;
    `);
    database.close();
    const start = performance.now();
    const page = await list(service, { words: "INERCIA energia" });
    assert.equal(page.texts.length, 50);
    assert.notEqual(page.next, null);
    assert.deepEqual(await said(service, { words: "nada de esto" }), []);
    // Each one takes tenths of a second. This only notices a cost that grows with the square of the texts.
    assert.ok(performance.now() - start < 10_000);
    assert.equal((await service.post("/api/1/changes", { ...stamp(5001), basedOn: null, ...note(read, 5001, "La última: ñandú") })).status, 201);
    assert.deepEqual(await said(service, { words: "nandu" }), ["La última: ñandú"]);
  });
});
