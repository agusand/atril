import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import { exportStudy } from "../src/index.ts";
import { historyAnswer, suggestionsAnswer, writingsAnswer } from "../src/protocol.ts";
import { became, concept, decide, stamp, task } from "./fixtures.ts";
import { evolve, files, guess, opening, read, send, text, undo, type Fields } from "./programs.ts";
import { failure, served, type Served } from "./served.ts";

const tell = "prompt:physics.read/tell";
const session = (reference: string, detail: string, value: Fields | null): Fields => ({ field: "session", reference, detail, value });
const outcome = (id: string, value: string | null) => session(`activity:${id}`, "outcome", value === null ? null : { outcome: value });

/** What the application gets of each session, without the times. */
const sessions = async (service: Served) =>
  (await opening(service)).sessions.map(({ reference, detail, value, carriedFrom }) => [reference.replace(/^.*:/, ""), detail, value, carriedFrom.length]);

const suggested = async ({ get }: Served) => suggestionsAnswer.parse(await (await get("/api/1/suggestions")).json()).suggestions
  .map(({ field, reference, value, reason, successors }) => [field, reference, value, reason, successors.map((successor) => successor.reference)]);

describe("how a session goes", () => {
  const all = [
    session(read, "act", { act: "read" }), session(read, "place", { where: read, passage: "El teorema, con $p\\cdot\\xi$" }),
    session(read, "outcome", { outcome: "needs-review" }), session(guess, "practice", { way: "on-paper" }),
    session(guess, "recall", { remembered: false }), session(tell, "practice", { way: "aloud" }),
  ];

  it("is kept a detail at a time, and survives a new start", async (t) => {
    const service = await served(t, files);
    await send(service, 1, ...all);
    const expected = all.map((state, index) => ({ ...state, occurredAt: stamp(index + 1).occurredAt, utcOffset: null, carriedFrom: [] }));
    const byName = (list: readonly object[]) => list.map((state) => JSON.stringify(state)).sort();
    assert.deepEqual(byName((await opening(service)).sessions), byName(expected));
    assert.deepEqual((await opening(service, "software")).sessions, []);
  });

  it("changes neither the progress nor what is understood, and they do not change it", async (t) => {
    const service = await served(t, files);
    await send(service, 1, task("physics.read", "completed"), outcome("physics.read", "understood"));
    const { activities, concepts } = await opening(service);
    assert.deepEqual([activities[0]?.value, concepts[0]?.value], [{ status: "completed" }, null]);
    await send(service, 3, concept("force", "needs-review"), task("physics.read", "partially-completed"));
    assert.deepEqual(await sessions(service), [["physics.read", "outcome", { outcome: "understood" }, 0]]);
  });

  it("can be changed, taken away and undone, and the history says each step", async (t) => {
    const service = await served(t, files);
    await send(service, 1, outcome("physics.read", "understood"), session(read, "act", { act: "finish" }), outcome("physics.read", "needs-review"), outcome("physics.read", null));
    assert.deepEqual(await sessions(service), [["physics.read", "act", { act: "finish" }, 0]]);
    await undo(service, 5, 4);
    assert.deepEqual((await sessions(service)).at(-1), ["physics.read", "outcome", { outcome: "needs-review" }, 0]);
    await undo(service, 6, 3);
    await undo(service, 7, 1);
    assert.deepEqual(await sessions(service), [["physics.read", "act", { act: "finish" }, 0]]);
    const { changes } = historyAnswer.parse(await (await service.get(`/api/1/history?reference=${read}&limit=4`)).json());
    assert.deepEqual(changes.map((change) => [change.field === "session" && change.detail, change.oldValue, change.newValue]), [
      ["outcome", { outcome: "understood" }, null], ["outcome", { outcome: "needs-review" }, { outcome: "understood" }],
      ["outcome", null, { outcome: "needs-review" }], ["outcome", { outcome: "needs-review" }, null],
    ]);
  });

  const invalid: { name: string; change: Fields; status?: number; code?: string }[] = [
    { name: "a detail that does not exist", change: session(read, "mood", { mood: "good" }) },
    { name: "a value of another detail", change: session(read, "act", { outcome: "understood" }) },
    { name: "something more in a value", change: session(read, "act", { act: "read", note: "x" }) },
    { name: "a moment that does not exist", change: session(read, "act", { act: "sleep" }) },
    { name: "how it went about a prompt", change: session(guess, "outcome", { outcome: "understood" }) },
    { name: "what was remembered about an activity", change: session(read, "recall", { remembered: true }) },
    { name: "a prompt that does not exist", change: session("prompt:physics.read/other", "recall", { remembered: true }), status: 404, code: "unknown-reference" },
    { name: "a place that does not exist", change: session(read, "place", { where: "part:book/first/ch9" }), status: 404, code: "unknown-reference" },
    { name: "a page of a text of ours", change: session(read, "place", { where: read, page: "3" }) },
    { name: "a passage of a book", change: session(read, "place", { where: "part:book/first/ch1", passage: "El teorema" }) },
    { name: "a passage in several lines", change: session(read, "place", { where: read, passage: "El\nteorema" }) },
  ];
  it("is refused when it is not valid, and nothing is stored", async (t) => {
    const service = await served(t, files);
    for (const { name, change, status = 400, code = "invalid-request" } of invalid) {
      await t.test(name, async () => { await failure(await service.post("/api/1/changes", { ...stamp(1), ...change }), status, code); });
    }
    assert.equal((await opening(service)).seq, 0);
  });
});

describe("a doubt about a text of ours", () => {
  it("has its place: a passage, the beginning of the text, or what is asked", async (t) => {
    const service = await served(t, files);
    const doubts = [{ where: read, passage: "El teorema" }, { where: read }, { where: guess }, { where: "part:book/first/ch1", page: "39" }]
      .map((place, index) => text(read, index + 1, { kind: "doubt", text: "¿Por qué?", resolved: false, place }));
    await send(service, 1, ...doubts);
    const { writings } = writingsAnswer.parse(await (await service.get(`/api/1/writings?about=${read}`)).json());
    assert.deepEqual(writings.map(({ value }) => value), doubts.map(({ value }) => value));
    const elsewhere = { where: "prompt:physics.read/other" };
    await failure(await service.post("/api/1/changes", { ...stamp(9), basedOn: null, ...text(read, 9, { kind: "doubt", text: "a", resolved: false, place: elsewhere }) }), 404, "unknown-reference");
  });
});

describe("how a session went when identifiers change", () => {
  it("goes to a whole and equivalent successor, with its prompts, until something is said there", async (t) => {
    const service = await served(t, files);
    await send(service, 1, outcome("physics.read", "understood"), session(guess, "recall", { remembered: true }), session(tell, "practice", { way: "aloud" }));
    await evolve(service, ["new"], became("physics.read", ["new", "full"]));
    assert.deepEqual(await sessions(service), [
      ["new", "outcome", { outcome: "understood" }, 1], ["new/guess", "recall", { remembered: true }, 1], ["new/tell", "practice", { way: "aloud" }, 1],
    ]);
    // Taking it away is also something that is said: the old value does not come back.
    await send(service, 4, outcome("new", null), session("prompt:new/guess", "recall", { remembered: false }));
    assert.deepEqual(await sessions(service), [["new/guess", "recall", { remembered: false }, 0], ["new/tell", "practice", { way: "aloud" }, 1]]);
    assert.deepEqual(await suggested(service), []);
    await undo(service, 6, 4);
    assert.deepEqual((await sessions(service))[0], ["new", "outcome", { outcome: "understood" }, 1]);
  });

  it("waits where the progress waits, and one decision settles both", async (t) => {
    const service = await served(t, files);
    await send(service, 1, task("physics.read", "completed"), outcome("physics.read", "understood"), session(read, "act", null));
    await evolve(service, ["new"], became("physics.read", ["new", "partial"]));
    assert.deepEqual(await sessions(service), []);
    assert.deepEqual(await suggested(service), [
      ["activity", read, { status: "completed" }, "not-equivalent", ["activity:new"]],
      ["session", read, { outcome: "understood" }, "not-equivalent", ["activity:new"]],
    ]);
    await send(service, 4, decide("physics.read", "new", "accepted"));
    assert.deepEqual(await sessions(service), [["new", "outcome", { outcome: "understood" }, 1]]);
    assert.deepEqual(await suggested(service), []);
  });

  it("can be decided alone, and is refused when it would have no effect", async (t) => {
    const service = await served(t, files);
    await send(service, 1, outcome("physics.read", "understood"));
    await evolve(service, ["new"], became("physics.read", ["new", "partial"]));
    await send(service, 2, task("new", "in-progress"), decide("physics.read", "new", "accepted"));
    assert.deepEqual(await sessions(service), [["new", "outcome", { outcome: "understood" }, 1]]);
    await undo(service, 4, 3);
    await send(service, 5, outcome("new", "needs-review"));
    await failure(await service.post("/api/1/changes", { ...stamp(6), ...decide("physics.read", "new", "accepted") }), 409, "already-recorded");
  });

  it("asks when several that became one say different things, each detail apart", async (t) => {
    const service = await served(t, files);
    const retired = became("physics.read");
    await evolve(service, ["a", "b"], retired);
    await send(service, 1, outcome("a", "understood"), outcome("b", "needs-review"), session("activity:a", "act", { act: "read" }), session("activity:b", "act", { act: "read" }));
    await evolve(service, ["c"], retired, became("a", ["c", "full"]), became("b", ["c", "full"]));
    assert.deepEqual(await sessions(service), [["c", "act", { act: "read" }, 2]]);
    assert.deepEqual(await suggested(service), [
      ["session", "activity:a", { outcome: "understood" }, "merged-values-differ", ["activity:c"]],
      ["session", "activity:b", { outcome: "needs-review" }, "merged-values-differ", ["activity:c"]],
    ]);
    // Saying it for the new one settles both, because the learner could see that they led there.
    await send(service, 5, outcome("c", "understood"));
    assert.deepEqual(await suggested(service), []);
  });
});

describe("the export of a session", () => {
  it("can be read, with titles, apart from the progress", async (t) => {
    const service = await served(t, files);
    await send(service, 1, outcome("physics.read", "needs-review"), session(read, "act", { act: "read" }), session(read, "place", { where: read, passage: "El teorema" }),
      session(guess, "recall", { remembered: false }), session(tell, "practice", { way: "aloud" }), session(guess, "practice", null),
      text(read, 1, { kind: "doubt", text: "¿Por qué?", resolved: false, place: { where: read, passage: "El teorema" } }));
    const folder = join(service.dataDirectory, "..", "export");
    exportStudy({ dataDirectory: service.dataDirectory, folder });
    const exported = (name: string) => readFileSync(join(folder, name), "utf8");
    const section = /## Sesiones\n\n([^]*?)\n\n## /.exec(exported("progreso.md"))?.[1]?.split("\n");
    assert.deepEqual(section, [
      "- **physics.read**: en el momento de leer (2027-01-15 08:00 UTC). `activity:physics.read`",
      "- **physics.read**: voy por physics.read, «El teorema» (2027-01-15 08:00 UTC). `activity:physics.read`",
      "- **physics.read**: quiero repasarlo (2027-01-15 08:00 UTC). `activity:physics.read`",
      "- **physics.read: ¿Qué camino gana?**: no lo recordé (2027-01-15 08:00 UTC). `prompt:physics.read/guess`",
      "- **physics.read: Contalo.**: lo dije en voz alta (2027-01-15 08:00 UTC). `prompt:physics.read/tell`",
    ]);
    assert.match(exported("escritos.md"), /### Duda, 2027-01-15 08:00 UTC\n\nphysics\.read, «El teorema»\.\n\n> ¿Por qué\?/);
    assert.match(exported("LEEME.md"), /`session`/);
    assert.equal(exported("historial.jsonl").trimEnd().split("\n").length, 7);
  });
});
