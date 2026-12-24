import assert from "node:assert/strict";
import { copyFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { describe, it } from "node:test";
import { fingerprintOf } from "server/content-fingerprint";
import { base, contentOf, part, ready, record, refused, secondProgram, shown, stamp, workspace } from "./fixtures.ts";

const bookFile = "catalogue/book.yaml";

describe("content store", () => {
  it("is rebuilt when a file is changed, added or deleted, and only then", async (t) => {
    const { study, write, contentDirectory } = await ready(t);
    assert.deepEqual(await study.content.refresh(), { status: "unchanged" });
    utimesSync(join(contentDirectory, bookFile), 1, 1);
    assert.deepEqual(await study.content.refresh(), { status: "unchanged" });

    write({ "programs/physics/read.yaml": contentOf.activity("physics.read", { title: "New title" }) });
    assert.deepEqual(await study.content.refresh(), { status: "rebuilt" });
    assert.equal(study.content.activity("physics.read")?.title, "New title");
    write(secondProgram);
    assert.deepEqual(await study.content.refresh(), { status: "rebuilt" });
    assert.deepEqual(study.content.programs().map(({ id }) => id), ["physics", "software"]);
    write({ "programs/software/program.yaml": undefined });
    assert.deepEqual(await study.content.refresh(), { status: "rebuilt" });
    assert.deepEqual(study.content.programs().map(({ id }) => id), ["physics"]);
  });

  it("has the fingerprint that anyone gets from the same files, such as what builds the application", async (t) => {
    const { study, write, contentDirectory } = await ready(t);
    assert.equal(await fingerprintOf(contentDirectory), study.content.fingerprint());
    write({ "programs/physics/read.yaml": contentOf.activity("physics.read", { title: "New title" }) });
    const changed = await fingerprintOf(contentDirectory);
    assert.notEqual(changed, study.content.fingerprint());
    await study.content.refresh();
    assert.equal(changed, study.content.fingerprint());
    await assert.rejects(fingerprintOf(join(contentDirectory, "none")), { code: "ENOENT" });
  });

  it("works at once when it is opened again, without reading the files", async (t) => {
    const { study, open, contentDirectory } = await ready(t);
    study.close();
    rmSync(contentDirectory, { recursive: true });
    assert.equal(open().content.work("book")?.title, "Book");
  });

  it("gives back every kind of thing as it was written", async (t) => {
    const exercise = { format: 1, kind: "exercise", id: "derive", title: "Derive", origin: "original", statement: "Derive it." };
    const evaluation = {
      format: 1, kind: "evaluation", id: "exam", title: "Exam", questions: [{ id: "why", type: "conceptual", prompt: "Why?" }],
    };
    const { study } = await ready(t, {
      ...base, "exercise.yaml": exercise, "exam.yaml": evaluation,
      "dimensions.yaml": { format: 1, kind: "dimensions", dimensions: [{ id: "reasoning", name: "Reasoning" }] },
    });
    assert.deepEqual(study.content.work("book"), base[bookFile]);
    assert.deepEqual(study.content.program("physics"), base["programs/physics/program.yaml"]);
    assert.deepEqual(study.content.activity("physics.read"), base["programs/physics/read.yaml"]);
    assert.deepEqual(study.content.concept("force"), { id: "force", name: "Force" });
    assert.deepEqual(study.content.dimension("reasoning"), { id: "reasoning", name: "Reasoning" });
    assert.deepEqual(study.content.exercise("derive"), exercise);
    assert.deepEqual(study.content.evaluation("exam"), evaluation);
    assert.equal(study.content.work("other"), undefined);
  });

  it("keeps the last valid build and returns the problems when the files are invalid", async (t) => {
    const { study, write, open } = await ready(t);
    write({ [bookFile]: "kind: [" });
    for (const current of [study, open()]) {
      const result = await current.content.refresh();
      assert.equal(result.status, "rejected");
      assert.deepEqual(result.status === "rejected" && result.problems.map(({ code, file }) => ({ code, file })), [
        { code: "invalid-yaml", file: bookFile },
      ]);
      assert.equal(result.status === "rejected" && result.serving, "last-valid");
      assert.equal(current.content.work("book")?.title, "Book");
    }
    write({ [bookFile]: base[bookFile] });
    assert.deepEqual(await study.content.refresh(), { status: "unchanged" });
  });

  it("keeps the last valid build when the directory is missing, and says so", async (t) => {
    const { study, contentDirectory } = await ready(t);
    rmSync(contentDirectory, { recursive: true });
    const result = await study.content.refresh();
    assert.ok(result.status === "rejected");
    assert.equal(result.problems.length, 1);
    assert.match(result.problems[0]?.message ?? "", /could not be read.*ENOENT/);
    assert.equal(study.content.work("book")?.title, "Book");
  });

  it("starts empty when there has never been valid content", async (t) => {
    const study = workspace(t, {}).create();
    const result = await study.content.refresh();
    assert.ok(result.status === "rejected");
    assert.equal(result.serving, "nothing");
    assert.deepEqual(study.content.programs(), []);
    assert.equal(study.progressOf("physics"), undefined);
  });

  it("is built again if another version of the code made it, or if it was deleted", async (t) => {
    const { study, dataDirectory, open } = await ready(t);
    study.close();
    const file = join(dataDirectory, "content.db");
    const database = new DatabaseSync(file);
    database.exec("PRAGMA user_version = 9999");
    database.close();
    const reopened = open();
    assert.deepEqual(await reopened.content.refresh(), { status: "rebuilt" });
    assert.equal(reopened.content.work("book")?.title, "Book");
    reopened.close();
    rmSync(file);
    assert.deepEqual(await open().content.refresh(), { status: "rebuilt" });
  });

  it("keeps serving content made with other rules until the files are valid again", async (t) => {
    const { study, dataDirectory, write, open } = await ready(t);
    study.close();
    const database = new DatabaseSync(join(dataDirectory, "content.db"));
    // What rules other than these would have given.
    database.exec(`UPDATE build SET fingerprint = '${"0".repeat(64)}'`);
    database.close();
    write({ [bookFile]: "kind: [" });
    const reopened = open();
    const result = await reopened.content.refresh();
    assert.equal(result.status === "rejected" && result.serving, "last-valid");
    record(reopened, 1, part("book/first/ch1", { status: "read" }));
    assert.deepEqual(shown(reopened, "physics", "part:book/first/ch1").value, { status: "read" });
    write({ [bookFile]: base[bookFile] });
    assert.deepEqual(await reopened.content.refresh(), { status: "rebuilt" });
  });

  it("does not delete content whose tables it cannot read until it can replace it, and says that there is none meanwhile", async (t) => {
    const { study, dataDirectory, write, open } = await ready(t);
    record(study, 1, part("book/first/ch1", { status: "read" }));
    study.close();
    const file = join(dataDirectory, "content.db");
    const change = (version: number) => {
      const database = new DatabaseSync(file);
      database.exec(`PRAGMA user_version = ${version}`);
      database.close();
    };
    const probe = new DatabaseSync(file);
    const version = Number(probe.prepare("PRAGMA user_version").get()?.["user_version"]);
    probe.close();
    change(version + 1);
    write({ [bookFile]: "kind: [" });
    const newer = open();
    const result = await newer.content.refresh();
    assert.equal(result.status === "rejected" && result.serving, "nothing");
    assert.equal(newer.progressOf("physics"), undefined);
    assert.equal(newer.content.work("book"), undefined);
    assert.deepEqual(newer.suggestions(), []);
    refused(newer.record({ ...stamp(2), ...part("book/first/ch1", { status: "pending" }) }), "content-unavailable", /content/);
    assert.equal(newer.history().length, 1);
    newer.close();
    change(version);
    assert.deepEqual(shown(open(), "physics", "part:book/first/ch1").value, { status: "read" });
  });

  it("says that nothing can be served when the store is missing and the files are invalid", async (t) => {
    const { study, dataDirectory, write, open } = await ready(t);
    study.close();
    rmSync(join(dataDirectory, "content.db"));
    write({ [bookFile]: "kind: [" });
    const reopened = open();
    const result = await reopened.content.refresh();
    assert.equal(result.status === "rejected" && result.serving, "nothing");
    refused(reopened.record({ ...stamp(1), ...part("book/first/ch1", { status: "read" }) }), "content-unavailable", /content/);
  });

  it("refuses to write over a database that is not its own", async (t) => {
    const { study, dataDirectory, open } = await ready(t);
    study.close();
    copyFileSync(join(dataDirectory, "personal.db"), join(dataDirectory, "content.db"));
    assert.throws(open, { name: "StorageError", code: "wrong-database", message: /content\.db is another database(?!.*delete)/ });
  });

  it("says that a store made by an earlier version, without its mark, can be deleted", async (t) => {
    const { study, dataDirectory, open } = await ready(t);
    study.close();
    const database = new DatabaseSync(join(dataDirectory, "content.db"));
    database.exec("PRAGMA application_id = 0");
    database.close();
    assert.throws(open, { name: "StorageError", code: "wrong-database", message: /content\.db.*earlier version.*delete it/i });
  });

  it("says that a damaged store can be deleted", async (t) => {
    const { study, dataDirectory, open } = await ready(t);
    study.close();
    writeFileSync(join(dataDirectory, "content.db"), "this is not a database, and it is long enough to be read as a header".repeat(20));
    assert.throws(open, { name: "StorageError", code: "damaged", message: /content\.db.*delete it/i });
  });
});
