import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { TestContext } from "node:test";
import type { Study } from "../src/index.ts";
import {
  accepted, base, changeId, changes, contentOf, decide, part, ready, RECEIVED, record, refused, shown, stamp, task, type Files, type Outcome,
} from "./fixtures.ts";

const LEDGER = "programs/physics/changes.yaml";

/** Physics with these activities, after the ledger says these things. */
function physics(activities: readonly string[], ...entries: readonly Outcome[]): Files {
  return {
    "programs/physics/program.yaml": contentOf.program("physics", activities),
    ...Object.fromEntries(activities.map((id) => [`programs/physics/${id}.yaml`, contentOf.activity(id)])),
    ...(entries.length === 0 ? {} : { [LEDGER]: changes(...entries) }),
  };
}

const gone = (...ids: readonly string[]): Files => Object.fromEntries(ids.map((id) => [`programs/physics/${id}.yaml`, undefined]));

async function start(t: TestContext, ...old: readonly string[]) {
  const place = await ready(t, { ...base, "programs/physics/read.yaml": contentOf.activity("physics.read"), ...physics(old) });
  const evolve = async (files: Files) => {
    place.write(files);
    assert.deepEqual(await place.study.content.refresh(), { status: "rebuilt" });
  };
  return { ...place, evolve };
}

const suggestions = (study: Study) =>
  study.suggestions().map(({ reference, value, reason, successors }) => ({ reference, value, reason, successors }));

const done = { status: "completed" };
const nothing = { value: null, carriedFrom: [] };

describe("an identifier replaced by one with full equivalence", () => {
  it("shows its state in the new one, and the stored reference does not change", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, task("a", "completed"));
    await evolve({ ...gone("a"), ...physics(["b"], { from: "activity:a", to: [["activity:b", "full"]] }) });
    assert.deepEqual(shown(study, "physics", "activity:b"), { value: done, carriedFrom: ["activity:a"] });
    assert.deepEqual(study.suggestions(), []);
    assert.deepEqual(study.history().map(({ reference }) => reference), ["activity:a"]);
  });

  it("follows a chain, and chapters of a replaced edition", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, task("a", "completed"), part("book/first/ch1", { status: "read" }));
    const book = { format: 1, kind: "work", id: "book", type: "book", title: "Book", editions: [{ id: "second", contents: [{ id: "ch1", type: "chapter" }] }] };
    const resources = [{ edition: "book/second", parts: ["ch1"] }];
    await evolve({
      ...gone("a"), "programs/physics/read.yaml": undefined, "catalogue/book.yaml": book,
      ...physics(["c"], { from: "activity:a", to: [["activity:b", "full"]] }, { from: "activity:b", to: [["activity:c", "full"]] },
        { from: "edition:book/first", to: [["edition:book/second", "full"]] }),
      "programs/physics/c.yaml": contentOf.activity("c", { resources }),
    });
    assert.deepEqual(shown(study, "physics", "activity:c"), { value: done, carriedFrom: ["activity:a"] });
    assert.deepEqual(shown(study, "physics", "part:book/second/ch1"), { value: { status: "read" }, carriedFrom: ["part:book/first/ch1"] });
  });

  it("gives way to what is recorded for the new one, and comes back if that is undone", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, task("a", "completed"));
    await evolve({ ...gone("a"), ...physics(["b"], { from: "activity:a", to: [["activity:b", "full"]] }) });
    record(study, 2, task("b", "pending"));
    assert.deepEqual(shown(study, "physics", "activity:b"), { value: { status: "pending" }, carriedFrom: [] });
    accepted(study.undo({ ...stamp(3), undoes: changeId(2) }));
    assert.deepEqual(shown(study, "physics", "activity:b"), { value: done, carriedFrom: ["activity:a"] });
  });

  it("can be declined", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, task("a", "completed"));
    await evolve({ ...gone("a"), ...physics(["b"], { from: "activity:a", to: [["activity:b", "full"]] }) });
    record(study, 2, decide("a", "b", "declined"));
    assert.deepEqual(shown(study, "physics", "activity:b"), nothing);
    assert.deepEqual(study.suggestions(), []);
  });

  it("still takes a change made with the old identifier, such as one that arrives late", async (t) => {
    const { study, evolve } = await start(t, "a");
    await evolve({ ...gone("a"), ...physics(["b"], { from: "activity:a", to: [["activity:b", "full"]] }) });
    record(study, 1, task("a", "in-progress"));
    assert.deepEqual(shown(study, "physics", "activity:b"), { value: { status: "in-progress" }, carriedFrom: ["activity:a"] });
  });
});

describe("a change that the learner has to judge", () => {
  const cases: { name: string; now: string[]; entries: Outcome[]; reason: string; successors: [string, string][] }[] = [
    { name: "partial equivalence", now: ["b"], entries: [{ from: "activity:a", to: [["activity:b", "partial"]] }], reason: "not-equivalent", successors: [["b", "partial"]] },
    { name: "no equivalence", now: ["b"], entries: [{ from: "activity:a", to: [["activity:b", "none"]] }], reason: "not-equivalent", successors: [["b", "none"]] },
    { name: "a split", now: ["b", "c"], entries: [{ from: "activity:a", to: [["activity:b", "full"], ["activity:c", "partial"]] }], reason: "split", successors: [["b", "full"], ["c", "partial"]] },
    { name: "a retired identifier", now: ["b"], entries: [{ from: "activity:a", to: [] }], reason: "retired", successors: [] },
    {
      name: "a split of which only one part remains", now: ["b"], reason: "split", successors: [["b", "full"]],
      entries: [{ from: "activity:a", to: [["activity:b", "full"], ["activity:c", "full"]] }, { from: "activity:c", to: [] }],
    },
  ];
  for (const { name, now, entries, reason, successors } of cases) {
    it(`${name} is a suggestion, and nothing is carried over by itself`, async (t) => {
      const { study, evolve } = await start(t, "a");
      record(study, 1, task("a", "completed"));
      await evolve({ ...gone("a"), ...physics(now, ...entries) });
      for (const id of now) assert.deepEqual(shown(study, "physics", `activity:${id}`), nothing);
      assert.deepEqual(suggestions(study), [{
        reference: "activity:a", value: done, reason,
        successors: successors.map(([id, equivalence]) => ({ reference: `activity:${id}`, equivalence })),
      }]);
    });
  }

  it("is settled for each successor of a split, and each decision can be undone", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, task("a", "completed"));
    await evolve({ ...gone("a"), ...physics(["b", "c"], { from: "activity:a", to: [["activity:b", "full"], ["activity:c", "partial"]] }) });
    record(study, 2, decide("a", "b", "accepted"));
    assert.deepEqual(shown(study, "physics", "activity:b"), { value: done, carriedFrom: ["activity:a"] });
    assert.deepEqual(study.suggestions()[0]?.successors.map(({ reference }) => reference), ["activity:c"]);
    record(study, 3, decide("a", "c", "declined"));
    assert.deepEqual(shown(study, "physics", "activity:c"), nothing);
    assert.deepEqual(study.suggestions(), []);

    accepted(study.undo({ ...stamp(4), undoes: changeId(2) }));
    assert.deepEqual(shown(study, "physics", "activity:b"), nothing);
    assert.deepEqual(study.suggestions()[0]?.successors.map(({ reference }) => reference), ["activity:b"]);
    assert.deepEqual(study.history({ limit: 1 }), [{
      ...stamp(4), seq: 4, undoes: changeId(2), receivedAt: RECEIVED, contentFingerprint: null, utcOffset: null, title: "a", isTitleSure: true, field: "succession", reference: "activity:a", successor: "activity:b",
      oldValue: { decision: "accepted" }, newValue: null,
    }]);
  });

  it("is settled too by recording a state for the new identifier", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, task("a", "completed"));
    await evolve({ ...gone("a"), ...physics(["b"], { from: "activity:a", to: [["activity:b", "partial"]] }) });
    record(study, 2, task("b", "in-progress"));
    assert.deepEqual(study.suggestions(), []);
  });

  it("keeps a decision when the chosen successor is replaced later by an equivalent", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, task("a", "completed"));
    const first: Outcome = { from: "activity:a", to: [["activity:b", "partial"]] };
    await evolve({ ...gone("a"), ...physics(["b"], first) });
    record(study, 2, decide("a", "b", "accepted"));
    await evolve({ ...gone("b"), ...physics(["c"], first, { from: "activity:b", to: [["activity:c", "full"]] }) });
    assert.deepEqual(shown(study, "physics", "activity:c"), { value: done, carriedFrom: ["activity:a"] });
    assert.deepEqual(study.suggestions(), []);
  });

  it("lets the learner acknowledge that something was retired, and its state stays in the history", async (t) => {
    const { study, evolve } = await start(t, "a", "b");
    record(study, 1, task("a", "completed"));
    await evolve({ ...gone("a"), ...physics(["b"], { from: "activity:a", to: [] }) });
    record(study, 2, decide("a", null, "declined"));
    assert.deepEqual(study.suggestions(), []);
    assert.deepEqual(study.history({ reference: "activity:a" }).at(-1)?.newValue, done);
  });

  it("refuses decisions that do not match the ledger", async (t) => {
    const { study, evolve } = await start(t, "a", "b");
    record(study, 1, task("a", "completed"));
    await evolve({ ...gone("a"), ...physics(["b", "c"], { from: "activity:a", to: [["activity:b", "partial"]] }, { from: "activity:old", to: [] }) });
    refused(study.record({ ...stamp(2), ...decide("a", "c", "accepted") }), "unknown-successor", /activity "c"/);
    refused(study.record({ ...stamp(2), ...decide("a", null, "declined") }), "unknown-successor", /successor/);
    refused(study.record({ ...stamp(2), ...decide("old", null, "accepted") }), "unknown-successor", /retired/);
    refused(study.record({ ...stamp(2), ...decide("b", "c", "accepted") }), "unknown-reference", /still in use/);
    refused(study.record({ ...stamp(2), ...decide("never", "b", "accepted") }), "unknown-reference", /never/);
    assert.equal(study.history().length, 1);
  });
});

describe("several old identifiers that lead to one", () => {
  const merged = physics(["m"], { from: "activity:a", to: [["activity:m", "full"]] }, { from: "activity:b", to: [["activity:m", "full"]] });

  it("carry over when the recorded values agree", async (t) => {
    const { study, evolve } = await start(t, "a", "b");
    record(study, 1, task("a", "completed"), task("b", "completed"));
    await evolve({ ...gone("a", "b"), ...merged });
    assert.deepEqual(shown(study, "physics", "activity:m"), { value: done, carriedFrom: ["activity:a", "activity:b"] });
  });

  it("are a suggestion when only some have something recorded, because the rest may not be done", async (t) => {
    const { study, evolve } = await start(t, "a", "b");
    record(study, 1, task("b", "completed"));
    await evolve({ ...gone("a", "b"), ...merged });
    assert.deepEqual(shown(study, "physics", "activity:m"), nothing);
    assert.deepEqual(suggestions(study), [{
      reference: "activity:b", value: done, reason: "merged-partly-recorded", successors: [{ reference: "activity:m", equivalence: "full" }],
    }]);
    record(study, 2, decide("b", "m", "accepted"));
    assert.deepEqual(shown(study, "physics", "activity:m"), { value: done, carriedFrom: ["activity:b"] });
    assert.deepEqual(study.suggestions(), []);
  });

  it("are suggestions when the values differ, until one is accepted or the other declined", async (t) => {
    const { study, evolve } = await start(t, "a", "b");
    record(study, 1, task("a", "completed"), task("b", "in-progress"));
    await evolve({ ...gone("a", "b"), ...merged });
    const successors = [{ reference: "activity:m", equivalence: "full" }];
    assert.deepEqual(shown(study, "physics", "activity:m"), nothing);
    assert.deepEqual(suggestions(study), [
      { reference: "activity:a", value: done, reason: "merged-values-differ", successors },
      { reference: "activity:b", value: { status: "in-progress" }, reason: "merged-values-differ", successors },
    ]);
    record(study, 3, decide("b", "m", "accepted"));
    assert.deepEqual(shown(study, "physics", "activity:m"), { value: { status: "in-progress" }, carriedFrom: ["activity:b"] });
    assert.deepEqual(study.suggestions(), []);
    accepted(study.undo({ ...stamp(4), undoes: changeId(3) }));
    record(study, 5, decide("b", "m", "declined"));
    assert.deepEqual(shown(study, "physics", "activity:m"), { value: done, carriedFrom: ["activity:a"] });
  });
});

describe("content that is missing or invalid", () => {
  it("does not lose the state, which comes back with the content", async (t) => {
    const { study, evolve, write } = await start(t, "a");
    record(study, 1, task("a", "completed"));
    write({ "programs/physics/a.yaml": "kind: [" });
    assert.equal((await study.content.refresh()).status, "rejected");
    assert.deepEqual(shown(study, "physics", "activity:a").value, done);

    await evolve({ ...gone("a"), ...physics(["b"]) });
    assert.deepEqual(suggestions(study), [{ reference: "activity:a", value: done, reason: "unknown", successors: [] }]);
    refused(study.record({ ...stamp(2), ...decide("a", null, "declined") }), "unknown-reference", /activity "a"/);
    assert.equal(study.history().length, 1);
    accepted(study.undo({ ...stamp(3), undoes: changeId(1) }));
    accepted(study.undo({ ...stamp(4), undoes: changeId(3) }));

    await evolve({ ...gone("b"), ...physics(["a"]) });
    assert.deepEqual(shown(study, "physics", "activity:a"), { value: done, carriedFrom: [] });
    assert.deepEqual(study.suggestions(), []);
  });
});
