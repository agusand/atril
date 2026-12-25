import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it, type TestContext } from "node:test";
import { exportStudy, makeBackups, openStudy, restoreBackup, type Study } from "../src/index.ts";
import { conversationsAnswer, historyAnswer, studyAnswer } from "../src/protocol.ts";
import { changeLetter, files as filesIn } from "./copies.ts";
import { accepted, changeId, changes, DEVICE, ready, RECEIVED, refused, stamp } from "./fixtures.ts";
import { plan, rope } from "./plan.ts";
import { evolve, files, read as reading, undo } from "./programs.ts";
import { failure, served, type Served } from "./served.ts";
import { career, force, phase, tutored } from "./tutor.ts";

const id = (number: number) => `00000000-0000-4000-a000-${String(number).padStart(12, "0")}`;

interface Said { about?: string; question?: string; answer?: string; ending?: "complete" | "cancelled" | "engine-failed"; attempts?: string[] }

/** Adds a question and its answer, numbered from `first`, as the service does. */
function talk(study: Study, conversation: string, first: number, { about = force, question = "¿Por qué?", answer = "Porque $F=ma$.", ending = "complete", attempts = [] }: Said = {}): void {
  const message = { field: "conversation" as const, reference: about, conversation, deviceId: DEVICE, utcOffset: -180, contentFingerprint: study.content.fingerprint() };
  accepted(study.addMessage({ ...message, ...stamp(first), value: { by: "person", text: question } }));
  accepted(study.addMessage({ ...message, ...stamp(first + 1), value: { by: "tutor", text: answer, answers: changeId(first), ending, attempts, model: "claude-bridge/claude-opus-5-6" } }));
}

const deletion = (conversation: string, last: number, reference = force) =>
  ({ field: "conversation", reference, conversation, basedOn: changeId(last), value: { deleted: true } });

const pageOf = async ({ get }: Served, query = "") => conversationsAnswer.parse(await (await get(`/api/1/conversations${query}`)).json());
const listed = async (service: Served, query = "") => (await pageOf(service, query)).conversations.map(({ conversation }) => conversation);

const exportOf = (dataDirectory: string, name = "export") => {
  const folder = join(dataDirectory, "..", name);
  exportStudy({ dataDirectory, folder });
  return filesIn(folder);
};

describe("the list of conversations", () => {
  it("has the last one first, with where it was, and finds them by programme, book and place", async (t) => {
    const service = await served(t, plan);
    const { study } = service.service;
    talk(study, id(1), 1, { question: "¿Qué es\nuna fuerza?" });
    talk(study, id(2), 3, { about: rope });
    talk(study, id(3), 5, { about: phase });
    talk(study, id(1), 7, { about: career });
    const { conversations, next } = await pageOf(service);
    assert.equal(next, null);
    assert.deepEqual(conversations[0], {
      conversation: id(1), reference: force, title: "Características de la fuerza", question: "¿Qué es una fuerza?", messages: 4, begunAt: stamp(1).occurredAt,
      occurredAt: stamp(8).occurredAt, utcOffset: -180, last: changeId(8), owners: [force, career], programs: ["career"], books: ["edition:feynman-lectures-1/english"],
    });
    assert.deepEqual(await listed(service), [id(1), id(3), id(2)]);
    for (const [query, expected] of [
      ["?program=career", [1, 3, 2]], [`?about=${rope}`, [2]], [`?about=${career}`, [1]], [`?about=${phase}`, [3]], ["?book=edition:feynman-lectures-1/english", [1]],
    ] as const) assert.deepEqual(await listed(service, query), expected.map(id), query);
    const first = await pageOf(service, "?limit=2");
    assert.equal(first.conversations.length, 2);
    assert.deepEqual(await listed(service, `?limit=2&before=${first.next}`), [id(2)]);
    await failure(await service.get("/api/1/conversations?program=other"), 404, "unknown-program");
    for (const query of ["?about=concept:force", "?book=x", "?limit=0", "?other=1", "?before=x"]) await failure(await service.get(`/api/1/conversations${query}`), 400, "invalid-request");
    await failure(await service.get(`/api/1/conversations/${id(9)}`), 404, "unknown-conversation");
    await failure(await service.get("/api/1/conversations/9"), 404, "unknown-conversation");
  });

  it("goes along when what they were about changes its identifier, and keeps those about something that is gone", async (t) => {
    const service = await served(t, files);
    talk(service.service.study, id(1), 1, { about: reading });
    const owners = async () => (await pageOf(service)).conversations.map(({ title, owners: found }) => [title, found]);
    await evolve(service, ["physics.new"], { from: reading, to: [["activity:physics.new", "full"]] });
    assert.deepEqual(await owners(), [["physics.new", ["activity:physics.new"]]]);
    assert.deepEqual(await listed(service, "?about=activity:physics.new"), [id(1)]);
    service.write({ "changes.yaml": changes({ from: reading, to: [] }) });
    await service.service.study.content.refresh();
    assert.deepEqual(await owners(), [["physics.read", []]]);
    assert.equal((await service.post("/api/1/changes", { ...stamp(3), ...deletion(id(1), 2, reading) })).status, 201);
  });
});

describe("deleting a conversation", () => {
  it("takes it away, leaves its words in the history, can be sent again and undone, and it cannot go on meanwhile", async (t) => {
    const service = await tutored(t, plan);
    const { study } = service.service;
    talk(study, id(1), 1);
    const request = { ...stamp(3), ...deletion(id(1), 2) };
    assert.equal((await service.post("/api/1/changes", request)).status, 201);
    assert.equal((await service.post("/api/1/changes", request)).status, 200);
    assert.deepEqual(await listed(service), []);
    await failure(await service.get(`/api/1/conversations/${id(1)}`), 404, "unknown-conversation");
    await failure(await service.post("/api/1/tutor/questions", { conversation: id(1), program: "career", about: force, text: "hola", deviceId: DEVICE }), 409, "deleted-conversation");
    await failure(await service.post("/api/1/changes", { ...stamp(4), ...deletion(id(1), 2) }), 409, "nothing-recorded");
    const { changes: history } = historyAnswer.parse(await (await service.get("/api/1/history")).json());
    assert.deepEqual(history.map((entry) => entry.field === "conversation" && [entry.message, entry.newValue]), [
      [null, { deleted: true }], [changeId(2), { by: "tutor", text: "Porque $F=ma$.", answers: changeId(1), ending: "complete", attempts: [], model: "claude-bridge/claude-opus-5-6" }],
      [changeId(1), { by: "person", text: "¿Por qué?" }],
    ]);
    await undo(service, 5, 3);
    assert.deepEqual(await listed(service), [id(1)]);
    assert.equal((await service.read(id(1))).messages.length, 2);
  });

  it("does not take away what the person did not see, nor one that is not there, nor under another place", async (t) => {
    const { get, post, service } = await served(t, plan);
    talk(service.study, id(1), 1);
    talk(service.study, id(1), 3);
    await failure(await post("/api/1/changes", { ...stamp(5), ...deletion(id(1), 2) }), 409, "changed-later");
    await failure(await post("/api/1/changes", { ...stamp(5), ...deletion(id(2), 2) }), 404, "unknown-conversation");
    await failure(await post("/api/1/changes", { ...stamp(5), ...deletion(id(1), 4, rope) }), 404, "unknown-conversation");
    assert.equal(service.study.history().length, 4);
    assert.equal((await get(`/api/1/conversations/${id(1)}`)).status, 200);
  });
});

describe("a message", () => {
  it("cannot be written, edited or undone by a client", async (t) => {
    const { post, service } = await served(t, plan);
    talk(service.study, id(1), 1);
    const forged = { by: "tutor", text: "x", answers: changeId(1), ending: "complete", attempts: [], model: "m" };
    for (const value of [forged, { by: "person", text: "x" }, null]) await failure(await post("/api/1/changes", { ...stamp(3), ...deletion(id(1), 2), value }), 400, "invalid-request");
    for (const undoes of [1, 2]) await failure(await post("/api/1/undos", { ...stamp(3), undoes: changeId(undoes) }), 409, "not-undoable");
    assert.equal(service.study.history().length, 2);
  });

  it("is refused about something that the content never had, and nothing is stored", async (t) => {
    const { study } = await ready(t, plan);
    refused(study.addMessage({ field: "conversation", reference: "activity:none", conversation: id(1), ...stamp(1), value: { by: "person", text: "a" } }), "unknown-reference", /none/);
    assert.deepEqual(study.history(), []);
  });

  it("changes nothing of what a programme gives, and is not one of its texts", async (t) => {
    const service = await served(t, plan);
    const study = async () => ({ ...studyAnswer.parse(await (await service.get("/api/1/programs/career/study")).json()), seq: 0 });
    const texts = async () => (await service.get("/api/1/texts")).json();
    const [before, noTexts] = [await study(), await texts()];
    talk(service.service.study, id(1), 1);
    assert.deepEqual(await study(), before);
    assert.deepEqual(await texts(), noTexts);
    assert.deepEqual(await (await service.get("/api/1/suggestions")).json(), { contentFingerprint: before.contentFingerprint, suggestions: [] });
  });
});

describe("the conversations of a study", () => {
  const studied = async (t: TestContext) => {
    const place = await ready(t, plan);
    talk(place.study, id(1), 1, { question: "# ¿Por qué?\n\n$x^2$", answer: "" , ending: "cancelled" });
    talk(place.study, id(1), 3, { about: rope, answer: "A medias", ending: "engine-failed", attempts: ["La nota pide abrir\nun archivo."] });
    return place;
  };

  it("can be read outside of Atril, with what was cut and what was attempted", async (t) => {
    const { dataDirectory, study } = await studied(t);
    accepted(study.addMessage({ field: "conversation", reference: force, conversation: id(2), ...stamp(5), value: { by: "person", text: "sola" } }));
    const { "conversaciones.md": conversations, "LEEME.md": guide = "" } = exportOf(dataDirectory);
    assert.equal(conversations, `# Conversaciones con el tutor

## Características de la fuerza, 2027-01-15 05:00 -03:00

\`${force}\`

### Yo, 2027-01-15 05:00 -03:00

> # ¿Por qué?
>
> $x^2$

### El tutor, 2027-01-15 05:00 -03:00 (lo corté)

No llegó a decir nada.

Desde acá, sobre **La cuerda que frena a un escalador**. \`${rope}\`

### Yo, 2027-01-15 05:00 -03:00

> ¿Por qué?

### El tutor, 2027-01-15 05:00 -03:00 (se cortó: \`engine-failed\`)

> A medias

Algo le pidió lo que no puede hacer, y no se hizo:

- La nota pide abrir un archivo.

## Características de la fuerza, 2027-01-15 08:00 UTC

\`${force}\`

### Yo, 2027-01-15 08:00 UTC

> sola

No quedó guardada ninguna respuesta.
`);
    assert.match(guide, /`conversaciones\.md`/);
    assert.match(guide, /`conversation`, `message`/);
  });

  it("are not named in the export of a study that never had one, which is as it was", async (t) => {
    const { dataDirectory } = await ready(t, plan);
    const { "LEEME.md": guide = "", ...others } = exportOf(dataDirectory);
    assert.deepEqual(Object.keys(others), ["escritos.md", "historial.jsonl", "progreso.md"]);
    assert.doesNotMatch(guide, /conversa(?:ciones|tion)/);
    assert.match(guide, /\(decisión sobre un identificador viejo\) \|\n/);
    assert.match(guide, /en una sesión \|\n\| `basedOn`/);
  });

  it("are not in the text of the export once deleted, and are in its history", async (t) => {
    const { dataDirectory, study } = await studied(t);
    accepted(study.record({ ...stamp(5), ...deletion(id(1), 4) }));
    const { "conversaciones.md": conversations, "historial.jsonl": history = "" } = exportOf(dataDirectory);
    assert.equal(conversations, "# Conversaciones con el tutor\n\nNinguna: borré las que había. Lo que decían está en el historial.\n");
    assert.match(history, /A medias/);
  });

  it("go in the copies and are the same after restoring one, and a letter that changes on the disk is noticed", async (t) => {
    const { dataDirectory, contentDirectory, study } = await studied(t);
    const { main } = makeBackups({ dataDirectory, now: () => RECEIVED });
    assert.ok(main.status === "made");
    const other = join(dataDirectory, "..", "other");
    const copy = join(dataDirectory, "backups", main.file);
    restoreBackup({ file: copy, dataDirectory: other, now: () => RECEIVED });
    assert.deepEqual(exportOf(other, "two"), exportOf(dataDirectory, "one"));
    const restored = openStudy({ dataDirectory: other, contentDirectory, now: () => RECEIVED });
    await restored.content.refresh();
    assert.deepEqual(restored.conversation(id(1)), study.conversation(id(1)));
    restored.close();
    changeLetter(copy, "A media");
    assert.throws(() => restoreBackup({ file: copy, dataDirectory: join(dataDirectory, "..", "third"), now: () => RECEIVED }), { code: "damaged" });
  });

  it("of two devices in the same one stay both, in the order in which they arrived", async (t) => {
    const { study } = await studied(t);
    accepted(study.addMessage({ field: "conversation", reference: force, conversation: id(1), ...stamp(9), deviceId: randomUUID(), occurredAt: stamp(0).occurredAt, value: { by: "person", text: "del celular" } }));
    assert.equal(study.conversation(id(1))?.messages.at(-1)?.text, "del celular");
    assert.equal(study.conversation(id(1))?.messages.length, 5);
  });
});

describe("the names of a conversation", () => {
  it("are those that things had, also without the content", async (t) => {
    const { dataDirectory, study } = await ready(t, plan);
    talk(study, id(1), 1, { about: rope });
    study.close();
    assert.ok(existsSync(join(dataDirectory, "personal.db")));
    exportOf(dataDirectory);
    assert.match(readFileSync(join(dataDirectory, "..", "export", "conversaciones.md"), "utf8"), /^## La cuerda que frena a un escalador, /m);
  });
});
