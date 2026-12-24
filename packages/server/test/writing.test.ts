import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { join } from "node:path";
import { describe, it } from "node:test";
import type { Study } from "../src/index.ts";
import {
  accepted, base, became, changeId, changes, contentOf, decide, ready, RECEIVED, record, refused, shown, stamp, start, task,
} from "./fixtures.ts";

const textId = (number: number) => `00000000-0000-4000-9000-${String(number).padStart(12, "0")}`;
const place = (page: string) => ({ place: { where: "part:book/first/ch1", page } });

const write = (reference: string, id: number, value: object | null) => ({ field: "writing", reference, writing: textId(id), value });
const here = (id: number, value: object | null) => write("activity:physics.read", id, value);
const doubt = (text: string, rest: object = {}) => ({ kind: "doubt", text, resolved: false, ...rest });

/** An activity that asks two things. */
const asks = (id: string) => contentOf.activity(id, {
  prompts: [{ id: "guess", role: "try", text: "¿Qué camino gana?" }, { id: "tell", role: "close", text: "Contalo sin el libro." }],
});
const exam = {
  format: 1, kind: "evaluation", id: "exam", title: "Oral", questions: [{ id: "why", type: "conceptual", prompt: "¿Por qué?" }],
};
const asking = { ...base, "programs/physics/read.yaml": asks("physics.read"), "exam.yaml": exam };

const texts = (study: Study, activity: string) =>
  study.writings(`activity:${activity}`).map(({ reference, writing, value }) => ({ reference, id: Number(writing.slice(-3)), text: value.text }));

/** The book without the chapter of `place`, and nothing that says what became of it. */
const withoutFirstChapter = {
  "catalogue/book.yaml": { format: 1, kind: "work", id: "book", type: "book", title: "Book", editions: [{ id: "first", contents: [{ id: "ch2", type: "chapter" }] }] },
  "programs/physics/read.yaml": contentOf.activity("physics.read", { resources: [{ edition: "book/first" }] }),
};

describe("what the learner writes", () => {
  it("is kept for its activity with what it answers and its place, in the order in which it was first written", async (t) => {
    const { study, open } = await ready(t, asking);
    const activity = "activity:physics.read";
    const written = [
      write("prompt:physics.read/guess", 1, { kind: "prediction", text: "Gana el uniforme." }),
      here(2, doubt("¿Por qué se anulan?", place("39"))), here(3, doubt("¿Y si no?", place("39"))),
      write("prompt:physics.read/tell", 4, { kind: "explanation", text: "Es *estacionaria*.\n\n$S$" }),
      here(5, { kind: "explanation", text: "Sin consigna." }),
    ];
    const edited = here(2, doubt("Editada", place("39")));
    record(study, 1, ...written, edited, write("question:exam/why", 6, { kind: "answer", text: "Porque sí." }));
    study.close();
    const reopened = open();
    assert.deepEqual(reopened.writings(activity), written.with(1, edited).map((text, index) => ({
      ...text, shownAt: text.reference, occurredAt: stamp(index === 1 ? 6 : index + 1).occurredAt, changeId: changeId(index === 1 ? 6 : index + 1), apartFrom: null,
      utcOffset: null, askedAs: [],
    })));
    assert.deepEqual(reopened.writings("evaluation:exam").map(({ value }) => value.text), ["Porque sí."]);
    assert.deepEqual(reopened.writings("activity:other"), []);
  });

  it("can be resolved, deleted and brought back, and the history keeps every version", async (t) => {
    const { study } = await ready(t);
    const first = doubt("Una duda");
    const steps = [first, { ...first, resolved: true }, null];
    record(study, 1, ...steps.map((value) => here(1, value)));
    assert.deepEqual(study.writings("activity:physics.read"), []);
    assert.deepEqual(study.history().map((entry) => [entry.oldValue, entry.newValue]), [[steps[1], null], [first, steps[1]], [null, first]]);
    assert.deepEqual(accepted(study.undo({ ...stamp(4), undoes: changeId(3) })), {
      ...stamp(4), seq: 4, receivedAt: RECEIVED, contentFingerprint: null, utcOffset: null, title: "physics.read", isTitleSure: true, undoes: changeId(3),
      field: "writing", reference: "activity:physics.read", writing: textId(1), basedOn: null, apartFrom: null, oldValue: null, newValue: steps[1],
    });
    assert.deepEqual(study.writings("activity:physics.read").map(({ value }) => value), [steps[1]]);
    accepted(study.undo({ ...stamp(5), undoes: changeId(2) }));
    accepted(study.undo({ ...stamp(6), undoes: changeId(1) }));
    assert.deepEqual(study.writings("activity:physics.read"), []);
  });

  it("does not bring back an old text over one that was written and deleted later", async (t) => {
    const { study } = await ready(t);
    record(study, 1, ...[doubt("uno"), null, doubt("dos"), null].map((value) => here(1, value)));
    refused(study.undo({ ...stamp(5), undoes: changeId(2) }), "changed-later", /later/);
    accepted(study.undo({ ...stamp(5), undoes: changeId(4) }));
    assert.deepEqual(texts(study, "physics.read").map(({ text }) => text), ["dos"]);
  });

  it("does not change the state of the activity, nor the other texts", async (t) => {
    const { study } = await ready(t);
    record(study, 1, here(1, doubt("a")), here(2, doubt("b")), task("physics.read", "completed"));
    record(study, 4, here(1, null));
    assert.deepEqual(texts(study, "physics.read"), [{ reference: "activity:physics.read", id: 2, text: "b" }]);
    assert.deepEqual(shown(study, "physics", "activity:physics.read").value, { status: "completed" });
  });

  it("can be edited when its place is no longer in the content, but not moved to another that is not", async (t) => {
    const { study, write: files } = await ready(t);
    const { place: gone } = place("39");
    record(study, 1, here(1, doubt("a", { place: gone })));
    files(withoutFirstChapter);
    assert.deepEqual(await study.content.refresh(), { status: "rebuilt" });
    record(study, 2, here(1, doubt("a", { resolved: true, place: gone })));
    assert.deepEqual(study.writings("activity:physics.read").map(({ value }) => value), [doubt("a", { resolved: true, place: gone })]);
    const elsewhere = here(1, doubt("a", { place: { where: "part:book/first/ch9" } }));
    refused(study.record({ ...stamp(3), basedOn: null, ...elsewhere }), "unknown-reference", /ch9/);
    assert.equal(study.history().length, 2);
  });

  const elsewhere = [
    { name: "it was deleted elsewhere", second: null, kept: ["c"] },
    { name: "another version no longer has that place", second: doubt("b"), kept: ["b", "c"] },
  ];
  for (const { name, second, kept } of elsewhere) {
    it(`can be edited with the place that was in view, which is no longer in the content, when ${name}`, async (t) => {
      const { study, write: files } = await ready(t);
      record(study, 1, here(1, doubt("a", place("39"))), here(1, second));
      files(withoutFirstChapter);
      assert.deepEqual(await study.content.refresh(), { status: "rebuilt" });
      record(study, 3, { ...here(1, doubt("c", place("39"))), basedOn: changeId(1) });
      assert.deepEqual(texts(study, "physics.read").map(({ text }) => text), kept);
      // The device did not read where that was kept, and goes on.
      record(study, 4, { ...here(1, doubt("c, sigue", place("39"))), basedOn: changeId(3) });
      assert.deepEqual(texts(study, "physics.read").map(({ text }) => text), kept.with(-1, "c, sigue"));
      const other = here(1, doubt("d", { place: { where: "part:book/first/ch9" } }));
      refused(study.record({ ...stamp(5), ...other, basedOn: changeId(4) }), "unknown-reference", /ch9/);
      assert.equal(study.history().length, 4);
    });
  }

  it("cannot be written again about something else, even after deleting it", async (t) => {
    const { study } = await ready(t, asking);
    const explanation = { kind: "explanation", text: "a" };
    const elsewhere = write("prompt:physics.read/tell", 1, explanation);
    record(study, 1, here(1, explanation));
    refused(study.record({ ...stamp(2), basedOn: null, ...elsewhere }), "writing-id-reused", /activity "physics\.read"/);
    refused(study.record({ ...stamp(2), basedOn: null, ...elsewhere, value: null }), "writing-id-reused", /activity "physics\.read"/);
    assert.deepEqual(texts(study, "physics.read"), [{ reference: "activity:physics.read", id: 1, text: "a" }]);
    record(study, 2, here(1, null));
    refused(study.record({ ...stamp(3), basedOn: null, ...elsewhere }), "writing-id-reused", /activity "physics\.read"/);
    assert.equal(study.history().length, 2);
    record(study, 3, here(1, explanation));
  });

  it("cannot be written about something else after undoing it, because it can come back", async (t) => {
    const { study } = await ready(t, asking);
    const explanation = { kind: "explanation", text: "a" };
    record(study, 1, here(1, explanation));
    accepted(study.undo({ ...stamp(2), undoes: changeId(1) }));
    refused(study.record({ ...stamp(3), basedOn: null, ...write("prompt:physics.read/tell", 1, explanation) }), "writing-id-reused", /activity "physics\.read"/);
    accepted(study.undo({ ...stamp(3), undoes: changeId(2) }));
    assert.deepEqual(texts(study, "physics.read"), [{ reference: "activity:physics.read", id: 1, text: "a" }]);
  });

  it("is read and written at once although there are many texts about the same thing", async (t) => {
    const { study, dataDirectory } = await ready(t);
    record(study, 1, here(1, doubt("Una explicación larga. ".repeat(80))));
    const database = new DatabaseSync(join(dataDirectory, "personal.db"));
    // Written directly, because one by one would take long. Each text has its own first change.
    database.exec(`
      PRAGMA foreign_keys = OFF;
      WITH RECURSIVE n(i) AS (SELECT 2 UNION ALL SELECT i + 1 FROM n WHERE i < 4000)
      INSERT INTO change SELECT i, printf('00000000-0000-4000-8000-%012d', i), device_id, occurred_at, utc_offset, received_at, content_fingerprint, NULL, field, reference,
        printf('00000000-0000-4000-9000-%012d', i), NULL, NULL, NULL, new_value, NULL, i, settles, titles, knows_titles, digest FROM n JOIN change ON seq = 1;
      INSERT INTO current_state SELECT field, reference, item, new_value, seq FROM change WHERE seq > 1;
    `);
    database.close();
    const start = performance.now();
    assert.equal(study.writings("activity:physics.read").length, 4000);
    record(study, 4001, here(4000, doubt("b")));
    // It takes less than a second. When the cost grew with the square of the texts, it took a minute.
    assert.ok(performance.now() - start < 10_000);
  });

  it("is stored once when the same change is sent twice", async (t) => {
    const { study } = await ready(t);
    const change = { ...stamp(1), basedOn: null, ...here(1, doubt("a")) };
    const original = study.record(change);
    assert.deepEqual(study.record(change), { ...original, applied: false });
    refused(study.record({ ...change, writing: textId(2) }), "change-id-reused", /000000000001/);
  });

  const good = doubt("a");
  const invalid: { name: string; request: object; code?: string; says: RegExp }[] = [
    { name: "a blank text", request: here(1, doubt(" \n")), says: /text/ },
    { name: "a text that is too long", request: here(1, doubt("x".repeat(20_001))), says: /20.?000/ },
    { name: "an unknown kind", request: here(1, { ...good, kind: "note" }), says: /kind/ },
    { name: "something else that is resolved", request: here(1, { ...good, kind: "prediction" }), says: /resolved/ },
    { name: "a page of nowhere", request: here(1, { ...good, place: { page: "39" } }), says: /where/ },
    { name: "a text that is not of an activity", request: write("concept:force", 1, good), says: /activity:/ },
    { name: "a text without identifier", request: { ...here(1, good), writing: "1" }, says: /writing/ },
    { name: "an activity that does not exist", request: write("activity:other", 1, good), code: "unknown-reference", says: /other/ },
    { name: "a prediction that answers nothing", request: here(1, { kind: "prediction", text: "a" }), says: /prompt:/ },
    { name: "a doubt about what is asked, and not about the activity", request: write("prompt:physics.read/guess", 1, good), says: /activity:/ },
    { name: "an explanation of a question", request: write("question:exam/why", 1, { kind: "explanation", text: "a" }), says: /prompt:/ },
    { name: "a prompt that does not exist", request: write("prompt:physics.read/other", 1, { kind: "answer", text: "a" }), code: "unknown-reference", says: /physics.read\/other/ },
    { name: "a place that does not exist", request: here(1, doubt("a", { place: { where: "edition:book/tenth" } })), code: "unknown-reference", says: /book\/tenth/ },
    { name: "deleting what does not exist", request: here(1, null), code: "nothing-recorded", says: /delete/ },
  ];
  for (const { name, request, code = "invalid-request", says } of invalid) {
    it(`is refused with ${name}, and nothing is stored`, async (t) => {
      const { study } = await ready(t, asking);
      refused(study.record({ ...stamp(1), basedOn: null, ...request }), code, says);
      assert.deepEqual(study.history(), []);
    });
  }
});

describe("texts of an activity whose identifier changed", () => {
  const suggested = (study: Study) => study.suggestions().flatMap((suggestion) =>
    suggestion.field === "writing" ? [{ text: suggestion.value.text, reason: suggestion.reason, to: suggestion.successors.map(({ reference }) => reference) }] : []);

  it("go along with it to a whole and equivalent successor, next to those already there, whatever was decided about its state", async (t) => {
    const { study, evolve } = await start(t, "a", "b", "m");
    record(study, 1, write("activity:a", 1, doubt("de a")), write("activity:b", 2, doubt("de b")), write("activity:m", 3, doubt("de m")), task("a", "completed"));
    await evolve(["m"], became("a", ["x", "full"]), became("x", ["m", "full"]), became("b", ["m", "full"]));
    record(study, 5, decide("a", "m", "declined"));
    assert.deepEqual(texts(study, "m"), [
      { reference: "activity:a", id: 1, text: "de a" }, { reference: "activity:b", id: 2, text: "de b" }, { reference: "activity:m", id: 3, text: "de m" },
    ]);
    assert.deepEqual(suggested(study), []);
    record(study, 6, write("activity:a", 1, doubt("editado")));
    assert.equal(texts(study, "m")[0]?.text, "editado");
  });

  it("are a suggestion where the state would be one, and one decision settles both", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, write("activity:a", 1, doubt("texto")), task("a", "completed"));
    await evolve(["b", "c"], became("a", ["b", "full"], ["c", "partial"]));
    assert.deepEqual(texts(study, "b"), []);
    assert.deepEqual(suggested(study), [{ text: "texto", reason: "split", to: ["activity:b", "activity:c"] }]);
    record(study, 3, decide("a", "b", "accepted"), decide("a", "c", "declined"));
    assert.deepEqual(texts(study, "b"), [{ reference: "activity:a", id: 1, text: "texto" }]);
    assert.deepEqual(texts(study, "c"), []);
    assert.deepEqual(study.suggestions(), []);

    record(study, 5, write("activity:a", 2, doubt("otro, después de decidir")));
    assert.deepEqual(suggested(study), [{ text: "otro, después de decidir", reason: "split", to: ["activity:b", "activity:c"] }]);
    accepted(study.undo({ ...stamp(6), undoes: changeId(3) }));
    assert.deepEqual(texts(study, "b"), []);
  });

  it("stay where they were decided to be when they are edited", async (t) => {
    const { study, evolve } = await start(t, "a", "x");
    record(study, 1, write("activity:a", 1, doubt("texto")), write("activity:x", 2, doubt("retirado")));
    await evolve(["b", "c"], became("a", ["b", "full"], ["c", "partial"]), became("x"));
    record(study, 3, decide("a", "b", "accepted"), decide("a", "c", "declined"), decide("x", null, "declined"));
    record(study, 6, write("activity:a", 1, doubt("texto", { resolved: true })), write("activity:x", 2, doubt("corregido")));
    assert.deepEqual(study.writings("activity:b").map(({ value }) => value), [doubt("texto", { resolved: true })]);
    assert.deepEqual(texts(study, "c"), []);
    assert.deepEqual(study.suggestions(), []);
  });

  it("stay where they were decided to be also in another version, from a device that did not know", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, write("activity:a", 1, doubt("texto")));
    await evolve(["b"], became("a", ["b", "partial"]));
    record(study, 2, decide("a", "b", "accepted"), write("activity:a", 1, doubt("editado")));
    record(study, 4, { ...write("activity:a", 1, doubt("de otro aparato")), basedOn: changeId(1) });
    assert.deepEqual(texts(study, "b").map(({ text }) => text), ["editado", "de otro aparato"]);
    assert.deepEqual(study.suggestions(), []);
  });

  it("can be decided when the activity has no state, or its successor has its own", async (t) => {
    const { study, evolve } = await start(t, "a", "b");
    record(study, 1, write("activity:a", 1, doubt("texto")), task("b", "in-progress"));
    await evolve(["b"], became("a", ["b", "partial"]));
    record(study, 3, decide("a", "b", "accepted"));
    assert.deepEqual(texts(study, "b"), [{ reference: "activity:a", id: 1, text: "texto" }]);
    assert.deepEqual(shown(study, "physics", "activity:b").value, { status: "in-progress" });
    record(study, 4, write("activity:a", 1, null));
    refused(study.record({ ...stamp(5), ...decide("a", "b", "accepted") }), "nothing-recorded", /"a"/);
  });

  it("keep a decision through later changes, and are asked about again where there is a new doubt", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, write("activity:a", 1, doubt("texto")));
    const first = became("a", ["b", "partial"], ["c", "partial"]);
    await evolve(["b", "c"], first);
    record(study, 2, decide("a", "b", "accepted"), decide("a", "c", "declined"));
    await evolve(["d", "e"], first, became("b", ["d", "full"]), became("c", ["e", "full"]));
    assert.equal(texts(study, "d").length, 1);
    assert.deepEqual([texts(study, "e"), suggested(study)], [[], []]);
    await evolve(["f", "e"], first, became("b", ["d", "full"]), became("c", ["e", "full"]), became("d", ["f", "partial"]));
    assert.deepEqual(suggested(study), [{ text: "texto", reason: "not-equivalent", to: ["activity:f"] }]);
  });

  it("are still a suggestion after a whole step, while nobody decided the doubt before it", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, write("activity:a", 1, doubt("texto")));
    await evolve(["c"], became("a", ["b", "partial"]), became("b", ["c", "full"]));
    assert.deepEqual(texts(study, "c"), []);
    assert.deepEqual(suggested(study), [{ text: "texto", reason: "not-equivalent", to: ["activity:c"] }]);
  });

  it("follow what is asked too, as anything inside something that was replaced", async (t) => {
    const { study, write: files } = await ready(t, asking);
    record(study, 1, ...["guess", "tell"].map((id, index) => write(`prompt:physics.read/${id}`, index + 1, { kind: "answer", text: id })));
    const ledger = changes({ from: "activity:physics.read", to: [["activity:physics.new", "full"]] },
      { from: "prompt:physics.read/tell", to: [["prompt:physics.new/guess", "partial"]] });
    files({ "programs/physics/program.yaml": contentOf.program("physics", ["physics.new"]), "programs/physics/read.yaml": asks("physics.new"), "changes.yaml": ledger });
    await study.content.refresh();
    const now = () => study.writings("activity:physics.new").map(({ reference, shownAt }) => ({ reference, shownAt }));
    const guess = { reference: "prompt:physics.read/guess", shownAt: "prompt:physics.new/guess" };
    assert.deepEqual(now(), [guess]);
    assert.deepEqual(suggested(study), [{ text: "tell", reason: "not-equivalent", to: ["prompt:physics.new/guess"] }]);
    const about = { field: "succession", reference: "prompt:physics.read/tell", successor: "prompt:physics.new/guess", value: { decision: "accepted" } };
    record(study, 3, about);
    assert.deepEqual(now(), [guess, { ...guess, reference: "prompt:physics.read/tell" }]);
  });

  it("are a suggestion when it was retired or is unknown, until the learner dismisses the first", async (t) => {
    const { study, evolve } = await start(t, "a", "b", "x");
    record(study, 1, write("activity:a", 1, doubt("retirado")), write("activity:b", 2, doubt("perdido")));
    await evolve(["x"], became("a"));
    assert.deepEqual(suggested(study), [{ text: "retirado", reason: "retired", to: [] }, { text: "perdido", reason: "unknown", to: [] }]);
    record(study, 3, decide("a", null, "declined"));
    assert.deepEqual(suggested(study), [{ text: "perdido", reason: "unknown", to: [] }]);
    assert.equal(study.history({ reference: "activity:a" }).at(-1)?.field, "writing");
    record(study, 4, write("activity:b", 2, null));
    assert.deepEqual(suggested(study), []);
  });
});

describe("titles", () => {
  it("are kept next to what is recorded, so that it can be read without the content", async (t) => {
    const { study, write: files, dataDirectory } = await ready(t);
    record(study, 1, task("physics.read", "completed"), { field: "reading", reference: "part:book/first/ch1", value: { status: "read" } });
    files({ "programs/physics/read.yaml": contentOf.activity("physics.read", { title: "Nuevo" }), "gone.yaml": changes({ from: "concept:old", to: [] }) });
    await study.content.refresh();
    record(study, 3, here(1, doubt("a", place("3"))), { field: "understanding", reference: "concept:old", value: { status: "pending" } });
    const database = new DatabaseSync(join(dataDirectory, "personal.db"), { readOnly: true });
    const titles = database.prepare("SELECT reference, title FROM title ORDER BY reference, title").all().map((row) => ({ ...row }));
    database.close();
    assert.deepEqual(titles, [
      { reference: "activity:physics.read", title: "Nuevo" },
      { reference: "activity:physics.read", title: "physics.read" },
      { reference: "part:book/first/ch1", title: "Book (first): One" },
    ]);
  });
});
