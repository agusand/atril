import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { accepted, base, changeId, concept, contentOf, part, ready, record, secondProgram, shown, stamp, task } from "./fixtures.ts";

const both = { ...base, ...secondProgram };

describe("two programs over a shared base", () => {
  it("share one stored record of the progress in a chapter and of a concept", async (t) => {
    const { study } = await ready(t, both);
    record(study, 1, part("book/first/ch1", { status: "in-progress", page: "112" }), concept("force", "understood"));
    for (const program of ["physics", "software"]) {
      assert.deepEqual(shown(study, program, "part:book/first/ch1"), { value: { status: "in-progress", page: "112" }, carriedFrom: [] });
      assert.deepEqual(shown(study, program, "concept:force"), { value: { status: "understood" }, carriedFrom: [] });
    }
    assert.equal(study.history().length, 2);
    record(study, 3, part("book/first/ch1", { status: "read" }));
    for (const program of ["physics", "software"]) assert.deepEqual(shown(study, program, "part:book/first/ch1").value, { status: "read" });
  });

  it("keep the status of their activities apart", async (t) => {
    const { study } = await ready(t, both);
    record(study, 1, task("physics.read", "completed"));
    assert.deepEqual(shown(study, "physics", "activity:physics.read").value, { status: "completed" });
    assert.equal(shown(study, "software", "activity:software.build").value, null);
    assert.deepEqual(study.progressOf("software")?.activities.map(({ reference }) => reference), ["activity:software.build"]);
  });

  it("show in a program added later what was already done", async (t) => {
    const { study, write } = await ready(t);
    record(study, 1, part("book/first/ch1", { status: "read" }));
    write(secondProgram);
    await study.content.refresh();
    assert.deepEqual(shown(study, "software", "part:book/first/ch1").value, { status: "read" });
    assert.notDeepEqual(study.content.program("software")?.pedagogy, study.content.program("physics")?.pedagogy);
  });

  it("keep the state when content is renamed, moved to another file and reordered", async (t) => {
    const { study, write } = await ready(t);
    record(study, 1, task("physics.read", "completed"), part("book/first/ch1", { status: "read" }));
    write({
      "programs/physics/read.yaml": undefined,
      "elsewhere.yaml": contentOf.activity("physics.read", { title: "Renamed" }),
      "new.yaml": contentOf.activity("physics.new"),
      "programs/physics/program.yaml": contentOf.program("physics", ["physics.new", "physics.read"]),
    });
    await study.content.refresh();
    assert.deepEqual(study.progressOf("physics")?.activities, [
      { reference: "activity:physics.new", value: null, carriedFrom: [] },
      { reference: "activity:physics.read", value: { status: "completed" }, carriedFrom: [] },
    ]);
    assert.deepEqual(shown(study, "physics", "part:book/first/ch1").value, { status: "read" });
  });
});

describe("a work without listed chapters", () => {
  const paper = (contents?: object[]) => ({
    format: 1, kind: "work", id: "paper", type: "paper", title: "Paper", editions: [{ id: "only", ...(contents ? { contents } : {}) }],
  });
  const reading = (status: string) => ({ field: "reading", reference: "edition:paper/only", value: { status } });

  it("is recorded and shown as a whole in every program that uses it", async (t) => {
    const resources = [{ edition: "paper/only" }];
    const { study } = await ready(t, {
      ...both, "paper.yaml": paper(), "programs/physics/read.yaml": contentOf.activity("physics.read", { resources }),
      "programs/software/build.yaml": contentOf.activity("software.build", { type: "project", resources }),
    });
    assert.deepEqual(study.progressOf("physics")?.parts, [{ reference: "edition:paper/only", value: null, carriedFrom: [] }]);
    record(study, 1, reading("read"));
    for (const program of ["physics", "software"]) assert.deepEqual(shown(study, program, "edition:paper/only").value, { status: "read" });
  });

  it("keeps its record when chapters are listed later, and does not take them as read", async (t) => {
    const use = (parts?: string[]) => contentOf.activity("physics.read", { resources: [{ edition: "paper/only", ...(parts ? { parts } : {}) }] });
    const { study, write } = await ready(t, { ...base, "paper.yaml": paper(), "programs/physics/read.yaml": use() });
    record(study, 1, reading("read"));
    write({ "paper.yaml": paper([{ id: "s1", type: "section" }]), "programs/physics/read.yaml": use(["s1"]) });
    await study.content.refresh();
    const section = { reference: "part:paper/only/s1", value: null, carriedFrom: [] };
    assert.deepEqual(study.progressOf("physics")?.parts, [
      { reference: "edition:paper/only", value: { status: "read" }, carriedFrom: [] }, section,
    ]);
    accepted(study.undo({ ...stamp(2), undoes: changeId(1) }));
    assert.deepEqual(study.progressOf("physics")?.parts, [section]);
  });
});

describe("what a program covers", () => {
  it("lists once, in order of study, its activities, the parts they use with their sections, and the concepts they treat or need", async (t) => {
    const { study } = await ready(t, {
      ...base,
      "more.yaml": {
        format: 1, kind: "concepts", concepts: ["asked-again", "needed", "practised", "examined", "asked", "later", "staged"].map((id) => ({ id, name: id })),
      },
      "other.yaml": {
        format: 1, kind: "work", id: "other", type: "paper", title: "Other", editions: [{ id: "only", contents: [{ id: "s1", type: "section" }] }],
      },
      "whole.yaml": contentOf.activity("physics.whole", {
        resources: [{ edition: "book/first" }], prerequisites: [{ target: "concept:needed", relation: "strict" }],
        exercises: ["derive"], evaluations: ["exam"],
        prompts: [{ id: "keep", role: "guide", text: "?", where: "part:book/first/ch2", revisit: ["concept:asked-again", "activity:physics.read", "part:other/only/s1"] }], connections: { later: [{ target: "concept:later", note: "Comes back." }] },
      }),
      "area.yaml": contentOf.activity("physics.aside", { resources: undefined, type: "essay", concepts: undefined }),
      "exercise.yaml": {
        format: 1, kind: "exercise", id: "derive", title: "Derive", origin: "original", statement: "Derive.", concepts: [{ concept: "practised" }],
      },
      "exam.yaml": {
        format: 1, kind: "evaluation", id: "exam", title: "Exam", concepts: ["examined"],
        questions: [{ id: "why", type: "conceptual", prompt: "Why?", concepts: ["asked"] }],
      },
      "programs/physics/program.yaml": {
        format: 1, kind: "program", id: "physics", version: "0.1.0", title: "Physics",
        areas: [{ id: "top", title: "Top", areas: [{ id: "inner", title: "Inner", activities: ["physics.aside", "physics.read"] }] }],
        route: { stages: [
          { id: "one", title: "One", steps: [{ activity: "physics.read" }] },
          { id: "two", title: "Two", prerequisites: [{ target: "concept:staged", relation: "strict" }], resources: [{ edition: "book/first", parts: ["ch2"] }] },
        ] },
        alternativeRoutes: [{ id: "other", title: "Other", stages: [{ id: "three", title: "Three", steps: [{ activity: "physics.whole" }] }] }],
      },
    });
    const progress = study.progressOf("physics");
    const references = (items: readonly { reference: string }[] = []) => items.map(({ reference }) => reference);
    assert.deepEqual(references(progress?.activities), ["activity:physics.read", "activity:physics.whole", "activity:physics.aside"]);
    assert.deepEqual(references(progress?.parts), ["part:book/first/ch1", "part:book/first/ch1-s1", "part:book/first/ch2", "part:other/only/s1"]);
    assert.deepEqual(references(progress?.concepts), [
      "concept:force", "concept:staged", "concept:asked-again", "concept:needed", "concept:practised", "concept:examined", "concept:asked",
    ]);
  });
});
