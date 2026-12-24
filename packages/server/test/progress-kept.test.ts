import assert from "node:assert/strict";
import { rmSync, truncateSync } from "node:fs";
import { join } from "node:path";
import { describe, it } from "node:test";
import {
  accepted, became, changeId, changes, contentOf, decide, part, ready, record, refused, shown, stamp, start, task,
} from "./fixtures.ts";

describe("progress through later changes of the content", () => {
  for (const [first, later] of [["in-progress", "completed"], ["completed", "pending"]] as const) {
    it(`keeps what was recorded last in a chain (${first}, then ${later})`, async (t) => {
      const { study, evolve } = await start(t, "a");
      record(study, 1, task("a", first));
      await evolve(["b"], became("a", ["b", "full"]));
      record(study, 2, task("b", later));
      await evolve(["c"], became("a", ["b", "full"]), became("b", ["c", "full"]));
      assert.deepEqual(shown(study, "physics", "activity:c"), { value: { status: later }, carriedFrom: ["activity:b"] });
      assert.deepEqual(study.suggestions(), []);
    });
  }

  it("does not finish a merged activity when only one of its halves was done", async (t) => {
    const { study, evolve } = await start(t, "a", "b");
    record(study, 1, task("a", "completed"));
    await evolve(["m"], became("a", ["m", "full"]), became("b", ["m", "full"]));
    assert.equal(shown(study, "physics", "activity:m").value, null);
    assert.deepEqual(study.suggestions().map(({ reference }) => reference), ["activity:a"]);
  });

  for (const [yes, no] of [["b", "c"], ["c", "b"]] as const) {
    it(`never drops an accepted value in silence when both parts of a split meet again (accepted ${yes})`, async (t) => {
      const { study, evolve } = await start(t, "a");
      record(study, 1, task("a", "completed"));
      const split = became("a", ["b", "full"], ["c", "full"]);
      await evolve(["b", "c"], split);
      record(study, 2, decide("a", yes, "accepted"), decide("a", no, "declined"));
      await evolve(["d"], split, became("b", ["d", "full"]), became("c", ["d", "full"]));
      const isShown = shown(study, "physics", "activity:d").value !== null;
      assert.ok(isShown || study.suggestions().some(({ reference }) => reference === "activity:a"));
    });
  }
});

describe("an old identifier merged into one that has its own record", () => {
  const merged = became("a", ["b", "full"]);
  const suggested = [{
    field: "activity", reference: "activity:a", value: { status: "completed" }, reason: "already-recorded",
    successors: [{ reference: "activity:b", equivalence: "full" }],
  }];
  const own = { value: { status: "in-progress" }, carriedFrom: [] };

  for (const order of [["a", "b"], ["b", "a"]] as const) {
    it(`shows its own value and suggests the old one, whatever was recorded first (${order.join(", ")})`, async (t) => {
      const { study, evolve } = await start(t, "a", "b");
      record(study, 1, ...order.map((id) => task(id, id === "a" ? "completed" : "in-progress")));
      await evolve(["b"], merged);
      assert.deepEqual(shown(study, "physics", "activity:b"), own);
      assert.deepEqual(study.suggestions(), suggested);
    });
  }

  it("is settled by declining, and stays settled when the content changes again", async (t) => {
    const { study, evolve } = await start(t, "a", "b");
    record(study, 1, task("a", "completed"), task("b", "in-progress"));
    await evolve(["b"], merged);
    record(study, 3, decide("a", "b", "declined"));
    assert.deepEqual(study.suggestions(), []);
    await evolve(["c"], merged, became("b", ["c", "partial"]));
    assert.deepEqual(study.suggestions().map(({ reference }) => reference), ["activity:b"]);
  });

  it("is settled by recording a value again, until that is undone", async (t) => {
    const { study, evolve } = await start(t, "a", "b");
    record(study, 1, task("a", "completed"), task("b", "in-progress"));
    await evolve(["b"], merged);
    record(study, 3, task("b", "completed"));
    assert.deepEqual(study.suggestions(), []);
    accepted(study.undo({ ...stamp(4), undoes: changeId(3) }));
    assert.deepEqual(study.suggestions(), suggested);
  });

  it("is suggested again when a different value for the old one arrives late", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, task("a", "pending"));
    await evolve(["b"], merged);
    record(study, 2, task("b", "in-progress"));
    assert.deepEqual(study.suggestions(), []);
    record(study, 3, task("a", "completed"));
    assert.deepEqual(shown(study, "physics", "activity:b"), own);
    assert.deepEqual(study.suggestions(), suggested);
  });

  it("has nothing to decide when both say the same", async (t) => {
    const { study, evolve } = await start(t, "a", "b");
    record(study, 1, task("a", "completed"), task("b", "completed"));
    await evolve(["b"], merged);
    assert.deepEqual(study.suggestions(), []);
  });

  it("cannot be accepted over the value of the new one, which would have no effect", async (t) => {
    const { study, evolve } = await start(t, "a", "b");
    record(study, 1, task("a", "completed"), task("b", "in-progress"));
    await evolve(["b"], merged);
    refused(study.record({ ...stamp(3), ...decide("a", "b", "accepted") }), "already-recorded", /record/);
    assert.equal(study.history().length, 2);
  });

  it("is still suggested after a later rename, and for a change that arrives late", async (t) => {
    const { study, evolve } = await start(t, "a", "b");
    record(study, 1, task("b", "in-progress"));
    await evolve(["b"], merged);
    record(study, 2, task("b", "partially-completed"), task("a", "completed"));
    assert.deepEqual(study.suggestions(), suggested);
    await evolve(["c"], merged, became("b", ["c", "full"]));
    assert.deepEqual(shown(study, "physics", "activity:c"), { value: { status: "partially-completed" }, carriedFrom: ["activity:b"] });
    assert.deepEqual(study.suggestions(), [{ ...suggested[0], successors: [{ reference: "activity:c", equivalence: "full" }] }]);
  });
});

describe("decisions through later changes of the content", () => {
  it("do not come back when a declined value reaches another successor, whatever its equivalence", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, task("a", "completed"));
    await evolve(["b"], became("a", ["b", "partial"]));
    record(study, 2, decide("a", "b", "declined"));
    await evolve(["c"], became("a", ["b", "partial"]), became("b", ["c", "none"]));
    assert.deepEqual(study.suggestions(), []);
    await evolve([], became("a", ["b", "partial"]), became("b", ["c", "none"]), became("c"));
    assert.deepEqual(study.suggestions(), []);
  });

  it("are asked again when an accepted value reaches something that is not equivalent", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, task("a", "completed"));
    await evolve(["b"], became("a", ["b", "partial"]));
    record(study, 2, decide("a", "b", "accepted"));
    await evolve(["c"], became("a", ["b", "partial"]), became("b", ["c", "partial"]));
    assert.equal(shown(study, "physics", "activity:c").value, null);
    assert.deepEqual(study.suggestions().map(({ reference, reason }) => ({ reference, reason })), [{ reference: "activity:a", reason: "not-equivalent" }]);
  });

  it("ask only about the value that was recorded last when all of them were retired", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, task("a", "in-progress"));
    await evolve(["b"], became("a", ["b", "full"]));
    record(study, 2, task("b", "completed"));
    await evolve([], became("a", ["b", "full"]), became("b"));
    assert.deepEqual(study.suggestions().map(({ reference, reason }) => ({ reference, reason })), [{ reference: "activity:b", reason: "retired" }]);
  });

  it("can settle one of the values that arrive together by a single way", async (t) => {
    const { study, evolve } = await start(t, "a", "b");
    record(study, 1, task("a", "completed"), task("b", "in-progress"));
    await evolve(["c"], became("a", ["b", "full"]), became("b", ["c", "full"]));
    assert.deepEqual(study.suggestions().map(({ reference }) => reference), ["activity:a"]);
    record(study, 3, decide("a", "c", "declined"));
    assert.deepEqual(study.suggestions(), []);
    assert.deepEqual(shown(study, "physics", "activity:c"), { value: { status: "in-progress" }, carriedFrom: ["activity:b"] });
  });

  it("carry a value once when both parts of a split were accepted and meet again", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, task("a", "completed"));
    const split = became("a", ["b", "full"], ["c", "full"]);
    await evolve(["b", "c"], split);
    record(study, 2, decide("a", "b", "accepted"), decide("a", "c", "accepted"));
    await evolve(["d"], split, became("b", ["d", "full"]), became("c", ["d", "full"]));
    assert.deepEqual(shown(study, "physics", "activity:d"), { value: { status: "completed" }, carriedFrom: ["activity:a"] });
    assert.deepEqual(study.suggestions(), []);
  });

  it("do not hide that both parts of a split say different things when they meet again", async (t) => {
    const { study, evolve } = await start(t, "a", "b");
    record(study, 1, task("a", "completed"), task("b", "in-progress"));
    const split = became("a", ["b", "full"], ["c", "full"]);
    await evolve(["b", "c"], split);
    record(study, 3, decide("a", "c", "accepted"));
    await evolve(["d"], split, became("b", ["d", "full"]), became("c", ["d", "full"]));
    assert.equal(shown(study, "physics", "activity:d").value, null);
    assert.deepEqual(study.suggestions().map(({ reference, reason }) => ({ reference, reason })), [
      { reference: "activity:a", reason: "merged-values-differ" }, { reference: "activity:b", reason: "merged-values-differ" },
    ]);
  });

  it("give way to what is recorded afterwards for the new identifier", async (t) => {
    const { study, evolve } = await start(t, "a");
    record(study, 1, task("a", "completed"));
    await evolve(["b"], became("a", ["b", "partial"]));
    record(study, 2, decide("a", "b", "accepted"), task("b", "in-progress"));
    assert.deepEqual(shown(study, "physics", "activity:b"), { value: { status: "in-progress" }, carriedFrom: [] });
    await evolve(["c"], became("a", ["b", "partial"]), became("b", ["c", "full"]));
    assert.deepEqual(shown(study, "physics", "activity:c"), { value: { status: "in-progress" }, carriedFrom: ["activity:b"] });
    assert.deepEqual(study.suggestions(), []);
  });

  it("let the last acceptance count, and suggest what is merged after it", async (t) => {
    const { study, evolve } = await start(t, "a", "b", "x");
    record(study, 1, task("a", "completed"), task("b", "in-progress"), task("x", "pending"));
    const two = [became("a", ["m", "full"]), became("b", ["m", "full"])];
    await evolve(["m", "x"], ...two);
    record(study, 4, decide("a", "m", "accepted"), decide("b", "m", "accepted"));
    assert.deepEqual(shown(study, "physics", "activity:m"), { value: { status: "in-progress" }, carriedFrom: ["activity:b"] });
    assert.deepEqual(study.suggestions(), []);
    await evolve(["m"], ...two, became("x", ["m", "full"]));
    assert.deepEqual(shown(study, "physics", "activity:m").value, { status: "in-progress" });
    assert.deepEqual(study.suggestions().map(({ reference, reason }) => ({ reference, reason })), [{ reference: "activity:x", reason: "already-recorded" }]);
  });

  it("are about what has a record: not about an edition whose chapters have it, nor about a program without notes, nor a stage", async (t) => {
    const { study, write } = await ready(t);
    record(study, 1, part("book/first/ch1", { status: "read" }));
    const resources = [{ edition: "book/second", parts: ["ch1"] }];
    write({
      "catalogue/book.yaml": { format: 1, kind: "work", id: "book", type: "book", title: "Book", editions: [{ id: "second", contents: [{ id: "ch1", type: "chapter" }] }] },
      "programs/physics/read.yaml": contentOf.activity("physics.read", { resources }),
      "changes.yaml": changes({ from: "edition:book/first", to: [["edition:book/second", "full"]] }, { from: "program:old", to: [["program:physics", "full"]] }),
    });
    await study.content.refresh();
    const about = (reference: string, successor: string) => ({ ...stamp(2), field: "succession", reference, successor, value: { decision: "declined" } });
    refused(study.record(about("edition:book/first", "edition:book/second")), "nothing-recorded", /edition "book\/first"/);
    refused(study.record(about("program:old", "program:physics")), "nothing-recorded", /program "old"/);
    refused(study.record(about("stage:old/start", "stage:physics/start")), "invalid-request", /reference/);
    assert.equal(study.history().length, 1);
    record(study, 2, { ...about("part:book/first/ch1", "part:book/second/ch1") });
    assert.equal(shown(study, "physics", "part:book/second/ch1").value, null);
  });
});

describe("chapters of editions that are replaced", () => {
  const edition = (id: string) => ({
    "catalogue/book.yaml": { format: 1, kind: "work", id: "book", type: "book", title: "Book", editions: [{ id, contents: [{ id: "ch1", type: "chapter" }] }] },
    "programs/physics/read.yaml": contentOf.activity("physics.read", { resources: [{ edition: `book/${id}`, parts: ["ch1"] }] }),
  });
  const replaced = (from: string, to: string) => ({ from: `edition:book/${from}`, to: [[`edition:book/${to}`, "full"]] as const });

  it("are carried over through an edition that this service never saw", async (t) => {
    const { study, write } = await ready(t);
    record(study, 1, part("book/first/ch1", { status: "read" }));
    write({ ...edition("third"), "changes.yaml": changes(replaced("first", "second"), replaced("second", "third")) });
    await study.content.refresh();
    assert.deepEqual(shown(study, "physics", "part:book/third/ch1"), { value: { status: "read" }, carriedFrom: ["part:book/first/ch1"] });
    assert.deepEqual(study.suggestions(), []);
  });

  it("follow their own entry when the new edition numbers them in another way", async (t) => {
    const { study, write } = await ready(t);
    record(study, 1, part("book/first/ch2", { status: "read" }));
    const entry = (from: string, to: string) => ({ from: `part:book/first/${from}`, to: [[`part:book/second/${to}`, "full"]] as const });
    write({
      "catalogue/book.yaml": { format: 1, kind: "work", id: "book", type: "book", title: "Book", editions: [
        { id: "second", contents: [{ id: "ch1", type: "chapter" }, { id: "ch2", type: "chapter" }] },
      ] },
      "programs/physics/read.yaml": contentOf.activity("physics.read", { resources: [{ edition: "book/second" }] }),
      "changes.yaml": changes(replaced("first", "second"), entry("ch1", "ch2"), entry("ch2", "ch1")),
    });
    await study.content.refresh();
    assert.deepEqual(shown(study, "physics", "part:book/second/ch1"), { value: { status: "read" }, carriedFrom: ["part:book/first/ch2"] });
    assert.equal(shown(study, "physics", "part:book/second/ch2").value, null);
    assert.deepEqual(study.suggestions(), []);
  });

  it("are a suggestion when two editions become one and only one was read", async (t) => {
    const { study, write } = await ready(t);
    record(study, 1, part("book/first/ch1", { status: "read" }));
    write({ ...edition("third"), "changes.yaml": changes(replaced("first", "third"), replaced("second", "third")) });
    await study.content.refresh();
    assert.equal(shown(study, "physics", "part:book/third/ch1").value, null);
    assert.deepEqual(study.suggestions().map(({ reference, reason }) => ({ reference, reason })), [
      { reference: "part:book/first/ch1", reason: "merged-partly-recorded" },
    ]);
  });

  it("keep what was recorded last through several editions", async (t) => {
    const { study, write } = await ready(t);
    record(study, 1, part("book/first/ch1", { status: "read" }));
    write({ ...edition("second"), "changes.yaml": changes(replaced("first", "second")) });
    await study.content.refresh();
    record(study, 2, part("book/second/ch1", { status: "pending" }));
    write({ ...edition("third"), "changes.yaml": changes(replaced("first", "second"), replaced("second", "third")) });
    await study.content.refresh();
    assert.deepEqual(shown(study, "physics", "part:book/third/ch1"), { value: { status: "pending" }, carriedFrom: ["part:book/second/ch1"] });
    assert.deepEqual(study.suggestions(), []);
  });
});

describe("a personal database that disappeared", () => {
  for (const [name, damage] of [["is empty", (file: string) => truncateSync(file, 0)], ["is missing", (file: string) => rmSync(file)]] as const) {
    it(`is not replaced by a new one when it ${name}`, async (t) => {
      const { study, dataDirectory, open } = await start(t, "a");
      record(study, 1, task("a", "completed"));
      study.close();
      damage(join(dataDirectory, "personal.db"));
      assert.throws(open, { name: "StorageError", message: /personal\.db/ });
    });
  }
});
