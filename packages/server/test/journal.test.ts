import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, it } from "node:test";
import { createStudy, openStudy } from "../src/index.ts";
import { accepted, changeId, concept, DEVICE, part, ready, RECEIVED, record, refused, shown, stamp, task, workspace } from "./fixtures.ts";

const chapter = "part:book/first/ch1";
const reading = (page: string) => part("book/first/ch1", { status: "in-progress", page });

describe("recording", () => {
  it("stores the new value and a journal entry with the old one", async (t) => {
    const { study, open } = await ready(t);
    record(study, 1, reading("10"), reading("20"));
    study.close();
    const reopened = open();
    const said = { utcOffset: null, title: "Book (first): One", isTitleSure: true };
    const entry = { deviceId: DEVICE, ...said, undoes: null, receivedAt: RECEIVED, contentFingerprint: reopened.content.fingerprint(), field: "reading", reference: chapter };
    const value = (page: string) => ({ status: "in-progress", page });
    assert.deepEqual(reopened.history(), [
      { seq: 2, changeId: changeId(2), occurredAt: 1_800_000_000_002, ...entry, oldValue: value("10"), newValue: value("20") },
      { seq: 1, changeId: changeId(1), occurredAt: 1_800_000_000_001, ...entry, oldValue: null, newValue: value("10") },
    ]);
    assert.deepEqual(shown(reopened, "physics", chapter).value, value("20"));
  });

  it("does not take reading as understanding, nor finishing an activity as reading", async (t) => {
    const { study } = await ready(t);
    record(study, 1, part("book/first/ch1", { status: "read" }));
    assert.equal(shown(study, "physics", "concept:force").value, null);
    assert.equal(shown(study, "physics", "activity:physics.read").value, null);
    record(study, 2, task("physics.read", "completed"));
    assert.equal(shown(study, "physics", "concept:force").value, null);
    assert.equal(shown(study, "physics", "part:book/first/ch1-s1").value, null);
  });

  it("accepts every state at any moment", async (t) => {
    const { study } = await ready(t);
    record(
      study, 1,
      ...["completed", "pending", "partially-completed", "skipped", "in-progress"].map((status) => task("physics.read", status)),
      ...["read", "pending", "partially-read", "in-progress"].map((status) => part("book/first/ch1", { status })),
      part("book/first/ch1", { status: "partially-read", page: "xii" }),
      ...["understood", "needs-review", "pending"].map((status) => concept("force", status)),
    );
    assert.equal(study.history().length, 13);
  });

  const valid = { ...stamp(1), ...reading("10") };
  const invalid: { name: string; request: unknown; code?: string; says: RegExp }[] = [
    { name: "something that is not a change", request: "read", says: /object/ },
    { name: "an unknown field", request: { ...valid, field: "mood" }, says: /field/ },
    { name: "an extra key", request: { ...valid, note: "x" }, says: /note/ },
    { name: "a change identifier that is not a UUID", request: { ...valid, changeId: "1" }, says: /changeId/ },
    { name: "a missing device", request: { ...valid, deviceId: undefined }, says: /deviceId/ },
    { name: "a time that is not in whole milliseconds", request: { ...valid, occurredAt: 1.5 }, says: /occurredAt/ },
    { name: "a time before 1970", request: { ...valid, occurredAt: -1 }, says: /occurredAt/ },
    { name: "a state of another kind of thing", request: { ...stamp(1), ...part("book/first/ch1", { status: "completed" }) }, says: /status/ },
    { name: "a chapter that is skipped, because only an activity can be", request: { ...stamp(1), ...part("book/first/ch1", { status: "skipped" }) }, says: /status/ },
    { name: "a page of a chapter that was not started", request: { ...stamp(1), ...part("book/first/ch1", { status: "pending", page: "3" }) }, says: /page/ },
    { name: "an empty page", request: { ...stamp(1), ...reading(" ") }, says: /page/ },
    { name: "a reference of another kind", request: { ...valid, reference: "concept:force" }, says: /part:/ },
    { name: "a malformed reference", request: { ...valid, reference: "part:book" }, says: /reference/ },
    { name: "something that the content has never had", request: { ...valid, reference: "part:book/first/ch9" }, code: "unknown-reference", says: /ch9/ },
  ];
  for (const { name, request, code = "invalid-request", says } of invalid) {
    it(`refuses ${name} and stores nothing`, async (t) => {
      const { study } = await ready(t);
      refused(study.record(request), code, says);
      assert.deepEqual(study.history(), []);
      assert.equal(shown(study, "physics", chapter).value, null);
    });
  }

  it("applies a repeated change once, even after later ones", async (t) => {
    const { study } = await ready(t);
    const first = { ...stamp(1), ...reading("10") };
    const original = study.record(first);
    assert.ok(original.ok && original.applied);
    record(study, 2, reading("20"));
    assert.deepEqual(study.record({ ...first, changeId: first.changeId.toUpperCase() }), { ...original, applied: false });
    assert.equal(study.history().length, 2);
    assert.deepEqual(shown(study, "physics", chapter).value, { status: "in-progress", page: "20" });
  });

  it("takes a page that is undefined as no page, also when the change is repeated", async (t) => {
    const { study } = await ready(t);
    const request = { ...stamp(1), ...part("book/first/ch1", { status: "in-progress", page: undefined }) };
    const original = study.record(request);
    assert.ok(original.ok);
    assert.deepEqual(original.change.newValue, { status: "in-progress" });
    assert.deepEqual(study.record(request), { ...original, applied: false });
  });

  it("refuses another change with an identifier already used", async (t) => {
    const { study } = await ready(t);
    record(study, 1, reading("10"));
    refused(study.record({ ...stamp(1), ...reading("11") }), "change-id-reused", /000000000001/);
    refused(study.undo({ ...stamp(1), undoes: changeId(1) }), "change-id-reused", /000000000001/);
    assert.equal(study.history().length, 1);
  });

  it("gives the history of one thing, newest first and by pages", async (t) => {
    const { study } = await ready(t);
    record(study, 1, reading("1"), concept("force", "pending"), reading("2"), reading("3"));
    const seqs = (query?: Parameters<typeof study.history>[0]) => study.history(query).map(({ seq }) => seq);
    assert.deepEqual(seqs(), [4, 3, 2, 1]);
    assert.deepEqual(seqs({ limit: 2 }), [4, 3]);
    assert.deepEqual(seqs({ before: 3 }), [2, 1]);
    assert.deepEqual(seqs({ reference: chapter }), [4, 3, 1]);
    assert.deepEqual(seqs({ reference: chapter, before: 4, limit: 1 }), [3]);
    for (const query of [{ limit: -1 }, { limit: 0 }, { limit: 1.5 }, { before: -1 }]) assert.throws(() => seqs(query), RangeError);
    // What a caller without types could pass.
    const untyped: unknown = JSON.parse("null");
    assert.throws(() => Reflect.apply(study.history, study, [untyped]), { name: "TypeError", message: /history.*limit/ });
  });
});

describe("the time of a change", () => {
  const day = 24 * 60 * 60 * 1000;
  const at = (occurredAt: number) => ({ ...stamp(1), occurredAt, ...reading("10") });

  for (const [name, offset] of [["a day ahead of the service", day], ["two years old, from a device that was offline", -730 * day]] as const) {
    it(`may be ${name}, and the time of arrival is stored too`, async (t) => {
      const { study } = await ready(t);
      const { receivedAt, occurredAt } = accepted(study.record(at(RECEIVED + offset)));
      assert.deepEqual({ receivedAt, occurredAt }, { receivedAt: RECEIVED, occurredAt: RECEIVED + offset });
    });
  }

  for (const [name, time] of [["later", RECEIVED + day + 1], ["earlier", RECEIVED - 730 * day - 1], ["that of a clock that was reset", 0]] as const) {
    it(`is refused when it is ${name}, also for an undo`, async (t) => {
      const { study } = await ready(t);
      refused(study.record(at(time)), "implausible-time", /clock/);
      record(study, 2, reading("10"));
      refused(study.undo({ ...stamp(3), occurredAt: time, undoes: changeId(2) }), "implausible-time", /clock/);
      assert.equal(study.history().length, 1);
    });
  }

  it("does not matter for a change that was already stored", async (t) => {
    const { study, clock } = await ready(t);
    const original = study.record(at(RECEIVED));
    clock.now += 1000 * day;
    assert.deepEqual(study.record(at(RECEIVED)), { ...original, applied: false });
  });
});

describe("undoing", () => {
  const page = (value: string) => ({ status: "in-progress", page: value });

  it("adds a change that brings the previous value back and keeps the history", async (t) => {
    const { study } = await ready(t);
    record(study, 1, reading("10"), reading("20"));
    const undone = accepted(study.undo({ ...stamp(3), undoes: changeId(2) }));
    assert.deepEqual(undone, {
      ...stamp(3), seq: 3, undoes: changeId(2), receivedAt: RECEIVED, contentFingerprint: null, field: "reading", reference: chapter,
      utcOffset: null, title: "Book (first): One", isTitleSure: true,
      oldValue: page("20"), newValue: page("10"),
    });
    assert.deepEqual(shown(study, "physics", chapter).value, page("10"));
    assert.deepEqual(study.history().map(({ seq }) => seq), [3, 2, 1]);
  });

  it("goes back step by step to nothing, and forward again by undoing each undo", async (t) => {
    const { study } = await ready(t);
    const now = () => shown(study, "physics", chapter).value;
    record(study, 1, reading("10"), reading("20"));
    const steps: [undo: number, expected: unknown][] = [[2, page("10")], [1, null], [4, page("10")], [3, page("20")], [2, page("10")]];
    for (const [index, [target, expected]] of steps.entries()) {
      accepted(study.undo({ ...stamp(3 + index), undoes: changeId(target) }));
      assert.deepEqual(now(), expected, `step ${index}`);
    }
    assert.equal(study.history().length, 7);
  });

  it("refuses when the thing changed again later, even to the same value, and changes nothing", async (t) => {
    const { study } = await ready(t);
    record(study, 1, reading("10"), reading("20"), reading("10"));
    for (const target of [1, 2]) refused(study.undo({ ...stamp(9), undoes: changeId(target) }), "changed-later", /later/);
    assert.equal(study.history().length, 3);
    assert.deepEqual(shown(study, "physics", chapter).value, page("10"));
  });

  it("refuses what is already undone", async (t) => {
    const { study } = await ready(t);
    record(study, 1, reading("10"));
    accepted(study.undo({ ...stamp(2), undoes: changeId(1) }));
    refused(study.undo({ ...stamp(3), undoes: changeId(1) }), "changed-later", /later/);
    assert.equal(study.history().length, 2);
  });

  it("is not affected by changes to other things", async (t) => {
    const { study } = await ready(t);
    record(study, 1, reading("10"), concept("force", "understood"));
    accepted(study.undo({ ...stamp(3), undoes: changeId(1) }));
    assert.equal(shown(study, "physics", chapter).value, null);
    assert.deepEqual(shown(study, "physics", "concept:force").value, { status: "understood" });
  });

  it("applies a repeated undo once", async (t) => {
    const { study } = await ready(t);
    record(study, 1, reading("10"));
    const request = { ...stamp(2), undoes: changeId(1) };
    const original = study.undo(request);
    assert.deepEqual(study.undo(request), { ...original, applied: false });
    assert.equal(study.history().length, 2);
  });

  it("refuses an unknown change and a malformed request", async (t) => {
    const { study } = await ready(t);
    refused(study.undo({ ...stamp(2), undoes: changeId(1) }), "unknown-change", /000000000001/);
    refused(study.undo({ ...stamp(2), undoes: 1 }), "invalid-request", /undoes/);
    assert.deepEqual(study.history(), []);
  });
});

describe("where data lives", () => {
  it("does not create a missing data folder, because it could be a mistake in the path", (t) => {
    const { dataDirectory, contentDirectory } = workspace(t);
    assert.throws(() => createStudy({ dataDirectory: `${dataDirectory}-other`, contentDirectory }), {
      name: "StorageError", code: "cannot-open", message: /folder/,
    });
  });

  it("needs the name of the folder", (t) => {
    const { contentDirectory } = workspace(t);
    for (const start of [createStudy, openStudy]) {
      assert.throws(() => start({ dataDirectory: " ", contentDirectory }), { name: "StorageError", code: "cannot-open", message: /dataDirectory/ });
    }
    assert.ok(!existsSync("personal.db") && !existsSync("content.db"));
  });

  it("is created only by the first run", async (t) => {
    const { study, dataDirectory, create, open } = await ready(t);
    record(study, 1, reading("10"));
    study.close();
    assert.throws(create, { name: "StorageError", code: "already-exists", message: /personal\.db/ });
    assert.equal(open().history().length, 1);
    const other = workspace(t);
    assert.throws(other.open, { name: "StorageError", code: "missing-database", message: /personal\.db/ });
    assert.ok(!existsSync(join(other.dataDirectory, "personal.db")));
    assert.ok(existsSync(dataDirectory));
  });

  const traces = [
    { name: "the copy of the content", file: "content.db" },
    { name: "a journal that SQLite left", file: "personal.db-journal" },
  ];
  for (const { name, file } of traces) {
    for (const left of ["missing", "empty"]) {
      it(`is not created over one that is ${left} when there is ${name}, unless the caller confirms it`, async (t) => {
        const { dataDirectory, create, open } = workspace(t);
        const database = join(dataDirectory, "personal.db");
        const trace = join(dataDirectory, file);
        if (left === "empty") writeFileSync(database, "");
        if (file === "content.db") writeFileSync(trace, "");
        else writeFileSync(trace, "what is left");
        const names = readdirSync(dataDirectory);
        const content = readFileSync(trace);
        assert.throws(create, { name: "StorageError", code: "lost-database", message: new RegExp(`personal\\.db .*${file}.*startOver`) });
        assert.throws(open, { name: "StorageError", code: "missing-database" });
        assert.deepEqual(readdirSync(dataDirectory), names);
        assert.deepEqual(readFileSync(trace), content);

        assert.deepEqual(create({ startOver: true }).history(), []);
        if (file === "content.db") return;
        const kept = readdirSync(dataDirectory).filter((entry) => entry.startsWith(file));
        assert.deepEqual(kept, [`${file}.kept-${RECEIVED}`]);
        assert.deepEqual(readFileSync(join(dataDirectory, kept[0] ?? "")), content);
      });
    }
  }

  it("is not created either over one that has a header but no tables, when there is the copy of the content", (t) => {
    const { dataDirectory, create } = workspace(t);
    const database = new DatabaseSync(join(dataDirectory, "personal.db"));
    database.exec("PRAGMA user_version = 1; PRAGMA user_version = 0");
    database.close();
    writeFileSync(join(dataDirectory, "content.db"), "");
    assert.throws(create, { name: "StorageError", code: "lost-database", message: /content\.db/ });
    assert.deepEqual(create({ startOver: true }).history(), []);
  });

  it("never starts over when there is something recorded", async (t) => {
    const { study, create, open } = await ready(t);
    record(study, 1, reading("10"));
    study.close();
    assert.throws(() => create({ startOver: true }), { name: "StorageError", code: "already-exists" });
    assert.equal(open().history().length, 1);
  });

  it("can be created after a first run that was interrupted", (t) => {
    const { dataDirectory, create } = workspace(t);
    writeFileSync(join(dataDirectory, "personal.db"), "");
    assert.deepEqual(create().history(), []);
  });
});
