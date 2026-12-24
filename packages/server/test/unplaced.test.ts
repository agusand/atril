import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { became, changeId, changes, contentOf, decide, stamp, type Outcome } from "./fixtures.ts";
import { evolve, files, guess, opening, read, send, text, undo, type Fields } from "./programs.ts";
import { served, type Served } from "./served.ts";

const prediction = text(guess, 1, { kind: "prediction", text: "El uniforme." });
const about = "physics.read: ¿Qué camino gana?";

/** Puts other prompts in the activity, with what became of the old ones. */
async function askInstead({ write, service }: Served, prompts: readonly string[], ...ledger: readonly Outcome[]) {
  write({
    "programs/physics/read.yaml": contentOf.activity("physics.read", { evaluations: ["exam"], prompts: prompts.map((id) => ({ id, role: "try", text: `Nuevo: ${id}` })) }),
    ...(ledger.length === 0 ? {} : { "changes.yaml": changes(...ledger) }),
  });
  assert.deepEqual(await service.study.content.refresh(), { status: "rebuilt" });
}

const unplaced = async (service: Served, program?: string) => (await opening(service, program)).unplaced;
/** Which ones there are, where and why. */
const summary = async (service: Served) => (await unplaced(service)).map(({ value, owners, reason, title }) => [value.text, owners, reason, title]);

describe("a text about something that its activity no longer has", () => {
  it("is given with the activity, what it was about and why, when what replaced it is not the same", async (t) => {
    const service = await served(t, files);
    await send(service, 1, prediction);
    assert.deepEqual(await unplaced(service), []);
    await askInstead(service, ["other"], { from: guess, to: [["prompt:physics.read/other", "partial"]] });
    const { writings } = await opening(service);
    assert.deepEqual(writings, []);
    assert.deepEqual(await unplaced(service), [{
      ...prediction, occurredAt: stamp(1).occurredAt, changeId: changeId(1), apartFrom: null, utcOffset: null, askedAs: [], owners: [read], title: about,
      reason: "not-equivalent", successors: [{ reference: "prompt:physics.read/other", equivalence: "partial" }],
    }]);
    assert.deepEqual(await unplaced(service, "software"), []);
  });

  it("is given too when it was retired, or is gone and nothing says why", async (t) => {
    const service = await served(t, files);
    await send(service, 1, prediction, text("prompt:physics.read/tell", 2, { kind: "explanation", text: "Contado." }));
    await askInstead(service, ["other"], { from: guess, to: [] });
    assert.deepEqual(await summary(service), [["El uniforme.", [read], "retired", about], ["Contado.", [read], "unknown", "physics.read: Contalo."]]);
  });

  it("of an evaluation is given with it", async (t) => {
    const service = await served(t, files);
    await send(service, 1, text("question:exam/why", 1, { kind: "answer", text: "Porque sí." }));
    service.write({ "exam.yaml": { format: 1, kind: "evaluation", id: "exam", title: "Oral", questions: [{ id: "how", type: "conceptual", prompt: "¿Cómo?" }] } });
    assert.deepEqual(await service.service.study.content.refresh(), { status: "rebuilt" });
    assert.deepEqual(await summary(service), [["Porque sí.", ["evaluation:exam"], "unknown", "Oral: ¿Por qué?"]]);
  });

  it("is in its place once the learner accepts it, and nowhere once it is put aside, until that is undone", async (t) => {
    const service = await served(t, files);
    await send(service, 1, prediction);
    const other = "prompt:physics.read/other";
    await askInstead(service, ["other"], { from: guess, to: [[other, "partial"]] });
    const decision = (value: string): Fields => ({ field: "succession", reference: guess, successor: other, value: { decision: value } });
    await send(service, 2, decision("accepted"));
    const { writings, unplaced: left } = await opening(service);
    assert.deepEqual([writings.map(({ shownAt }) => shownAt), left], [[other], []]);
    await send(service, 3, decision("declined"));
    assert.deepEqual(await summary(service), []);
    await undo(service, 4, 3);
    await undo(service, 5, 2);
    assert.equal((await unplaced(service)).length, 1);
  });

  it("can be edited and deleted from there", async (t) => {
    const service = await served(t, files);
    await send(service, 1, prediction);
    await askInstead(service, ["other"]);
    await send(service, 2, { ...prediction, value: { kind: "prediction", text: "Editado." } });
    assert.deepEqual((await unplaced(service)).map(({ value, changeId: version }) => [value.text, version]), [["Editado.", changeId(2)]]);
    await send(service, 3, { ...prediction, value: null });
    assert.deepEqual(await unplaced(service), []);
  });
});

describe("a text of an activity that became another", () => {
  it("is given with each one where it waits for a decision", async (t) => {
    const service = await served(t, files);
    await send(service, 1, text(read, 1, { kind: "explanation", text: "Contado." }));
    await evolve(service, ["a", "b"], became("physics.read", ["a", "full"], ["b", "full"]));
    assert.deepEqual(await summary(service), [["Contado.", ["activity:a", "activity:b"], "split", "physics.read"]]);
    await send(service, 2, decide("physics.read", "a", "accepted"));
    assert.equal((await opening(service)).writings.length, 1);
    assert.deepEqual(await summary(service), [["Contado.", ["activity:b"], "split", "physics.read"]]);
  });

  it("goes with it when what it was about did not, whether that is decided or not", async (t) => {
    for (const equivalence of ["full", "partial"]) {
      const service = await served(t, files);
      await send(service, 1, text("prompt:physics.read/tell", 1, { kind: "explanation", text: "Contado." }));
      service.write({
        "programs/physics/program.yaml": contentOf.program("physics", ["new"]), "programs/physics/read.yaml": undefined, "new.yaml": contentOf.activity("new"),
        "changes.yaml": changes(became("physics.read", ["new", equivalence])),
      });
      assert.deepEqual(await service.service.study.content.refresh(), { status: "rebuilt" });
      assert.deepEqual(await summary(service), [["Contado.", ["activity:new"], "unknown", "physics.read: Contalo."]]);
    }
  });

  it("is only a suggestion when the activity was retired, because it has no step", async (t) => {
    const service = await served(t, files);
    await send(service, 1, prediction);
    await evolve(service, ["other"], became("physics.read"));
    assert.deepEqual([await summary(service), service.service.study.suggestions().length], [[], 1]);
  });
});
