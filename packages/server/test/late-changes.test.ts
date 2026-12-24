import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Study } from "../src/index.ts";
import { accepted, became, changeId, decide, record, refused, shown, stamp, start, task, workspace } from "./fixtures.ts";

const nothing = { value: null, carriedFrom: [] };
const partial = became("a", ["b", "partial"]);
const asked = (study: Study) => study.suggestions().map(({ reference, value, reason }) => ({ reference, value, reason }));

describe("a value recorded after a decision about the previous one", () => {
  const again = [{ reference: "activity:a", value: { status: "completed" }, reason: "not-equivalent" }];

  for (const decision of ["declined", "accepted"]) {
    it(`is asked about when the previous one was ${decision}, and not once it is undone`, async (t) => {
      const { study, evolve } = await start(t, "a");
      record(study, 1, task("a", "in-progress"));
      await evolve(["b"], partial);
      record(study, 2, decide("a", "b", decision));
      const before = shown(study, "physics", "activity:b");
      record(study, 3, task("a", "completed"));
      assert.deepEqual(shown(study, "physics", "activity:b"), nothing);
      assert.deepEqual(asked(study), again);

      accepted(study.undo({ ...stamp(4), undoes: changeId(3) }));
      assert.deepEqual(shown(study, "physics", "activity:b"), before);
      assert.deepEqual(asked(study), []);
      accepted(study.undo({ ...stamp(5), undoes: changeId(4) }));
      record(study, 6, decide("a", "b", decision));
      assert.deepEqual(asked(study), []);
    });
  }

  it("is suggested when the previous one was dismissed as retired", async (t) => {
    const { study, evolve } = await start(t, "a", "x");
    record(study, 1, task("a", "in-progress"));
    await evolve(["x"], became("a"));
    record(study, 2, decide("a", null, "declined"));
    assert.deepEqual(asked(study), []);
    record(study, 3, task("a", "completed"));
    assert.deepEqual(asked(study), [{ ...again[0], reason: "retired" }]);
  });

  it("is shown without asking when its successor is equivalent, as if nothing had been decided", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, task("a", "in-progress"));
    await evolve(["b"], became("a", ["b", "full"]));
    record(study, 2, decide("a", "b", "declined"));
    record(study, 3, task("a", "completed"));
    assert.deepEqual(shown(study, "physics", "activity:b"), { value: { status: "completed" }, carriedFrom: ["activity:a"] });
  });
});

describe("a change made with other content in view", () => {
  const full = became("a", ["b", "full"]);
  const kept = [{ reference: "activity:a", value: { status: "completed" }, reason: "already-recorded" }];
  const own = { value: { status: "in-progress" }, carriedFrom: [] };

  for (const [name, isKnown] of [["older content", true], ["content that it does not name", false]] as const) {
    it(`does not settle what led to the same identifier (${name})`, async (t) => {
      const { study, evolve } = await start(t, "a", "b");
      record(study, 1, task("a", "completed"));
      const old = study.content.fingerprint();
      await evolve(["b"], full);
      assert.notEqual(study.content.fingerprint(), old);
      const change = { ...stamp(2), ...(isKnown ? { contentFingerprint: old } : {}), ...task("b", "in-progress") };
      assert.equal(accepted(study.record(change)).contentFingerprint, isKnown ? old : null);
      assert.deepEqual(shown(study, "physics", "activity:b"), own);
      assert.deepEqual(asked(study), kept);

      record(study, 3, task("b", "in-progress"));
      assert.deepEqual(asked(study), []);
    });
  }

  it("does not settle the other values either when it is an acceptance", async (t) => {
    const { study, evolve } = await start(t, "a", "b");
    record(study, 1, task("a", "completed"), task("b", "in-progress"));
    await evolve(["m"], became("a", ["m", "full"]), became("b", ["m", "full"]));
    accepted(study.record({ ...stamp(3), ...decide("b", "m", "accepted") }));
    assert.deepEqual(shown(study, "physics", "activity:m"), { value: { status: "in-progress" }, carriedFrom: ["activity:b"] });
    assert.deepEqual(asked(study), kept);
  });

  it("is the same change only with the same content in view", async (t) => {
    const { study } = await start(t, "a");
    const contentFingerprint = study.content.fingerprint();
    const change = { ...stamp(1), contentFingerprint, ...task("a", "completed") };
    const original = study.record(change);
    assert.deepEqual(study.record(change), { ...original, applied: false });
    const reused = /000000000001/;
    refused(study.record({ ...change, contentFingerprint: "0".repeat(64) }), "change-id-reused", reused);
    refused(study.record({ ...stamp(1), ...task("a", "completed") }), "change-id-reused", reused);

    const undo = { ...stamp(2), contentFingerprint, undoes: changeId(1) };
    const undone = study.undo(undo);
    assert.equal(accepted(undone).contentFingerprint, contentFingerprint);
    assert.deepEqual(study.undo(undo), { ...undone, applied: false });
    refused(study.undo({ ...stamp(2), undoes: changeId(1) }), "change-id-reused", /000000000002/);
    assert.equal(study.history().length, 2);
  });

  for (const contentFingerprint of ["", "x".repeat(64), "0".repeat(63), null, 1]) {
    it(`is refused when the fingerprint cannot be one (${JSON.stringify(contentFingerprint)})`, async (t) => {
      const { study } = await start(t, "a");
      refused(study.record({ ...stamp(1), contentFingerprint, ...task("a", "completed") }), "invalid-request", /contentFingerprint/);
      assert.deepEqual(study.history(), []);
    });
  }

  it("can be recognised because the content says its fingerprint, which lasts while the content does", async (t) => {
    const { study, open, evolve } = await start(t, "a");
    const first = study.content.fingerprint();
    assert.match(first ?? "", /^[0-9a-f]{64}$/);
    assert.equal(open().content.fingerprint(), first);
    await evolve(["a", "b"]);
    assert.notEqual(study.content.fingerprint(), first);
    assert.equal(workspace(t).create().content.fingerprint(), undefined);
  });
});

describe("accepting a value that no longer arrives", () => {
  it("is refused when something recorded later took its place on the way", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, task("a", "completed"));
    await evolve(["b"], became("a", ["b", "full"]));
    record(study, 2, task("b", "pending"));
    await evolve(["c"], became("a", ["b", "full"]), became("b", ["c", "full"]));
    refused(study.record({ ...stamp(3), ...decide("a", "c", "accepted") }), "superseded", /activity "a".*activity "c"/);
    assert.equal(study.history().length, 2);
    assert.deepEqual(shown(study, "physics", "activity:c").value, { status: "pending" });
  });

  it("is refused when it was declined on the way", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, task("a", "completed"));
    await evolve(["b"], partial);
    record(study, 2, decide("a", "b", "declined"));
    await evolve(["c"], partial, became("b", ["c", "full"]));
    refused(study.record({ ...stamp(3), ...decide("a", "c", "accepted") }), "superseded", /activity "a"/);
    assert.equal(study.history().length, 2);
  });

  it("does not stop the learner from accepting what was declined for that same identifier, or another of the values", async (t) => {
    const { study, evolve } = await start(t, "a", "b");
    record(study, 1, task("a", "completed"), task("b", "in-progress"));
    await evolve(["m"], became("a", ["m", "full"]), became("b", ["m", "full"]));
    record(study, 3, decide("a", "m", "declined"), decide("b", "m", "accepted"), decide("a", "m", "accepted"));
    assert.deepEqual(shown(study, "physics", "activity:m"), { value: { status: "completed" }, carriedFrom: ["activity:a"] });
  });
});

describe("a value that arrives by two ways, both in doubt", () => {
  for (const [first, reason] of [["b", "not-equivalent"], ["c", "split"]] as const) {
    it(`is suggested with the reason of the way whose entry comes first in the ledger (${reason})`, async (t) => {
      const { study, evolve } = await start(t, "a");
      record(study, 1, task("a", "completed"));
      // By x it was accepted, and then it is not equivalent. By y it is still in doubt because of the split.
      const ways = { b: became("b", ["d", "full"]), c: became("c", ["d", "full"]) };
      const second = first === "b" ? "c" : "b";
      await evolve(["x", "y"], became("a", ["x", "full"], ["y", "full"]));
      record(study, 2, decide("a", "x", "accepted"));
      await evolve(["d"], became("a", ["x", "full"], ["y", "full"]), became("x", ["b", "partial"]), became("y", ["c", "full"]), ways[first], ways[second]);
      assert.deepEqual(asked(study), [{ reference: "activity:a", value: { status: "completed" }, reason }]);
    });
  }
});
