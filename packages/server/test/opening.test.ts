import assert from "node:assert/strict";
import { describe, it, type TestContext } from "node:test";
import { became, changeId, decide, part, stamp, task } from "./fixtures.ts";
import { evolve, files, guess, opening, read, send, text, undo } from "./programs.ts";
import { failure, served, type Served } from "./served.ts";

const restartOf = async (service: Served, reference = read) =>
  (await opening(service)).activities.find((activity) => activity.reference === reference)?.restartedAt;

async function begun(t: TestContext): Promise<Served> {
  const service = await served(t, files);
  await send(service, 1, task("physics.read", "in-progress"));
  return service;
}

describe("everything of a program in one request", () => {
  it("has the progress, the texts of its activities and evaluations, and up to which change it goes", async (t) => {
    const service = await served(t, files);
    const contentFingerprint = service.service.study.content.fingerprint();
    const empty = await opening(service);
    assert.deepEqual(empty, {
      contentFingerprint, seq: 0,
      activities: [{ reference: read, value: null, carriedFrom: [], restartedAt: null }],
      parts: ["part:book/first/ch1", "part:book/first/ch1-s1"].map((reference) => ({ reference, value: null, carriedFrom: [] })),
      concepts: [{ reference: "concept:force", value: null, carriedFrom: [] }], problems: [], sessions: [], writings: [], unplaced: [],
    });
    const [prediction, answer, elsewhere] = [
      text(guess, 1, { kind: "prediction", text: "El uniforme." }), text("question:exam/why", 2, { kind: "answer", text: "Porque sí." }),
      text("activity:software.build", 3, { kind: "doubt", text: "De otro programa", resolved: false }),
    ];
    await send(service, 1, answer, elsewhere, prediction, task("physics.read", "completed"), part("book/first/ch1", { status: "read" }));
    const { seq, activities, parts, writings } = await opening(service);
    assert.equal(seq, 5);
    assert.deepEqual(activities, [{ reference: read, value: { status: "completed" }, carriedFrom: [], restartedAt: null }]);
    assert.deepEqual(parts[0]?.value, { status: "read" });
    assert.deepEqual(writings, [
      { ...answer, shownAt: "question:exam/why", occurredAt: stamp(1).occurredAt, changeId: changeId(1), apartFrom: null, utcOffset: null, askedAs: [] },
      { ...prediction, shownAt: guess, occurredAt: stamp(3).occurredAt, changeId: changeId(3), apartFrom: null, utcOffset: null, askedAs: [] },
    ]);
    assert.deepEqual((await opening(service, "software")).writings.map(({ reference }) => reference), ["activity:software.build"]);
    await failure(await service.get("/api/1/programs/other/study"), 404, "unknown-program");
  });

  it("has the texts of an activity without any progress, as after putting back an older copy", async (t) => {
    const service = await served(t, files);
    await send(service, 1, text(guess, 1, { kind: "prediction", text: "El uniforme." }));
    const { activities, writings } = await opening(service);
    assert.deepEqual([activities[0]?.value, writings.map(({ value }) => value.text)], [null, ["El uniforme."]]);
  });

  it("does not change what the outline and the progress give", async (t) => {
    const { get } = await served(t, files);
    for (const path of ["", "/progress"]) assert.doesNotMatch(await (await get(`/api/1/programs/physics${path}`)).text(), /evaluation:/);
  });

  it("has the texts of old identifiers where they are today", async (t) => {
    const service = await begun(t);
    await send(service, 2, text(guess, 1, { kind: "prediction", text: "a" }), text(read, 2, { kind: "explanation", text: "b" }));
    await evolve(service, ["new"], became("physics.read", ["new", "full"]));
    assert.deepEqual((await opening(service)).writings.map(({ reference, shownAt }) => [reference, shownAt]), [[guess, "prompt:new/guess"], [read, "activity:new"]]);
  });
});

describe("when an activity was begun again", () => {
  it("is the last time, whatever was recorded later", async (t) => {
    const service = await begun(t);
    assert.equal(await restartOf(service), null);
    await send(service, 2, task("physics.read", "pending"), task("physics.read", "in-progress"), task("physics.read", "pending"), task("physics.read", "completed"));
    assert.equal(await restartOf(service), stamp(4).occurredAt);
  });

  it("goes back when it is undone, and comes again when that is undone", async (t) => {
    const service = await begun(t);
    await send(service, 2, task("physics.read", "pending"), task("physics.read", "in-progress"), task("physics.read", "pending"));
    await undo(service, 5, 4);
    assert.equal(await restartOf(service), stamp(2).occurredAt);
    await undo(service, 6, 5);
    assert.equal(await restartOf(service), stamp(4).occurredAt);
    await undo(service, 7, 6);
    await undo(service, 8, 3);
    await undo(service, 9, 2);
    assert.equal(await restartOf(service), null);
  });

  it("goes with the texts to a new identifier, also when that has its own progress", async (t) => {
    const service = await begun(t);
    await send(service, 2, text(read, 1, { kind: "explanation", text: "de antes" }), task("physics.read", "pending"));
    await evolve(service, ["new"], became("physics.read", ["new", "full"]));
    assert.equal(await restartOf(service, "activity:new"), stamp(3).occurredAt);
    await send(service, 4, task("new", "in-progress"));
    assert.equal(await restartOf(service, "activity:new"), stamp(3).occurredAt);
    await send(service, 5, task("new", "pending"), task("new", "completed"));
    assert.equal(await restartOf(service, "activity:new"), stamp(5).occurredAt);
  });

  it("waits for the same decision as the texts", async (t) => {
    const service = await begun(t);
    await send(service, 2, text(read, 1, { kind: "explanation", text: "de antes" }), task("physics.read", "pending"));
    await evolve(service, ["new"], became("physics.read", ["new", "partial"]));
    assert.deepEqual([await restartOf(service, "activity:new"), (await opening(service)).writings], [null, []]);
    await send(service, 4, decide("physics.read", "new", "accepted"));
    assert.equal(await restartOf(service, "activity:new"), stamp(3).occurredAt);
    assert.equal((await opening(service)).writings.length, 1);
  });
});
