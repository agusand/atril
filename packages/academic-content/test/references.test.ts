import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadContent, ownerOf } from "../src/index.ts";
import { accept, assertProblem, library, minimal, reading, reject, type Fields } from "./fixtures.ts";

const prerequisite = (target: string) => ({ ...minimal.activity, prerequisites: [{ target, relation: "strict" }] });

describe("broken references", () => {
  const cases: readonly { name: string; documents: readonly Fields[]; path: string; missing: RegExp }[] = [
    { name: "edition of a resource", documents: [reading], path: "resources[0].edition", missing: /edition "book\/first"/ },
    {
      name: "chapter of a resource", path: "resources[0].parts[1]", missing: /part "book\/first\/ch9"/,
      documents: [{ ...reading, resources: [{ edition: "book/first", parts: ["ch1", "ch9"] }] }, library],
    },
    {
      name: "section to pay attention to", path: "resources[0].attention[0].parts[0]", missing: /ch9/,
      documents: [{ ...reading, resources: [{ edition: "book/first", attention: [{ parts: ["ch9"], note: "N" }] }] }, library],
    },
    {
      name: "section to skip", path: "resources[0].skippable[0].parts[0]", missing: /ch9/,
      documents: [{ ...reading, resources: [{ edition: "book/first", skippable: [{ parts: ["ch9"], note: "N" }] }] }, library],
    },
    { name: "prerequisite concept", documents: [prerequisite("concept:mass")], path: "prerequisites[0].target", missing: /concept "mass"/ },
    { name: "prerequisite part", documents: [prerequisite("part:book/first/ch9"), library], path: "prerequisites[0].target", missing: /ch9/ },
    {
      name: "part that needs a prerequisite", path: "prerequisites[0].neededFor[0]", missing: /ch9/,
      documents: [{
        ...minimal.activity, prerequisites: [{ target: "part:book/first/ch1", relation: "strict", neededFor: ["part:book/first/ch9"] }],
      }, library],
    },
    { name: "concept worked on", documents: [{ ...minimal.activity, concepts: [{ concept: "mass" }] }], path: "concepts[0].concept", missing: /mass/ },
    {
      name: "connection", path: "connections.later[0].target", missing: /activity "next"/,
      documents: [{ ...minimal.activity, connections: { later: [{ target: "activity:next", note: "N" }] } }],
    },
    { name: "exercise", documents: [{ ...minimal.activity, exercises: ["none"] }], path: "exercises[0]", missing: /exercise "none"/ },
    { name: "evaluation", documents: [{ ...minimal.activity, evaluations: ["none"] }], path: "evaluations[0]", missing: /evaluation "none"/ },
    {
      name: "concept another concept depends on", path: "concepts[0].dependsOn[0]", missing: /mass/,
      documents: [{ ...minimal.concepts, concepts: [{ id: "force", name: "Force", dependsOn: ["mass"] }] }],
    },
    {
      name: "activity of a nested area", path: "areas[0].areas[0].activities[0]", missing: /activity "none"/,
      documents: [{ ...minimal.program, areas: [{ id: "a", title: "A", areas: [{ id: "b", title: "B", activities: ["none"] }] }] }],
    },
    {
      name: "activity of the route", path: "route.stages[0].steps[0].activity", missing: /activity "none"/,
      documents: [{ ...minimal.program, route: { stages: [{ id: "s", title: "S", steps: [{ activity: "none" }] }] } }],
    },
    {
      name: "activity of an alternative route", path: "alternativeRoutes[0].stages[0].steps[0].activity", missing: /activity "none"/,
      documents: [{
        ...minimal.program,
        alternativeRoutes: [{ id: "r", title: "R", stages: [{ id: "s", title: "S", steps: [{ activity: "none" }] }] }],
      }],
    },
    {
      name: "evidence dimension of a program", path: "evidence.dimensions[0].dimension", missing: /dimension "none"/,
      documents: [{ ...minimal.program, evidence: { dimensions: [{ dimension: "none" }] } }],
    },
    { name: "concept of an exercise", documents: [{ ...minimal.exercise, concepts: [{ concept: "mass" }] }], path: "concepts[0].concept", missing: /mass/ },
    { name: "concept of an evaluation", documents: [{ ...minimal.evaluation, concepts: ["mass"] }], path: "concepts[0]", missing: /mass/ },
    {
      name: "dimension of an answer criterion", path: "questions[0].answer.criteria[0].dimension", missing: /dimension "none"/,
      documents: [{
        ...minimal.evaluation,
        questions: [{ id: "q", type: "open", prompt: "?", answer: { criteria: [{ description: "C", dimension: "none" }] } }],
      }],
    },
    {
      name: "edition of an exercise source", path: "source.edition", missing: /edition "none\/first"/,
      documents: [{ ...minimal.exercise, source: { edition: "none/first" } }],
    },
    {
      name: "part of an exercise source", path: "source.part", missing: /part "book\/first\/ch9"/,
      documents: [{ ...minimal.exercise, source: { edition: "book/first", part: "ch9" } }, library],
    },
  ];

  for (const { name, documents, path, missing } of cases) {
    it(`names the file, path and remedy of a broken ${name}`, () => {
      assertProblem(reject(...documents), { code: "broken-reference", path, says: missing, remedy: /define|correct/i });
    });
  }

  it("explains the form of a typed reference", () => {
    assertProblem(reject(prerequisite("force")), {
      code: "invalid-shape", path: "prerequisites[0].target", says: /force/, remedy: /concept:<id>/,
    });
  });
});

describe("sharing", () => {
  it("lets two programs use the same activity, work and concept without copying them", () => {
    const route = { stages: [{ id: "one", title: "One", steps: [{ activity: "read" }] }] };
    const content = accept(library, reading, { ...minimal.program, route }, { ...minimal.program, id: "other", route });
    assert.equal(content.programs.size, 2);
    assert.equal(content.works.size, 1);
  });
});

describe("stable identifiers", () => {
  it("reports an identifier defined twice and where it was first defined", () => {
    assertProblem(reject(minimal.activity, minimal.activity), {
      code: "duplicate-id", file: "1.yaml", path: "id", says: /activity "task".*0\.yaml/, remedy: /unique/i,
    });
  });

  it("reports nested identifiers repeated within their owner only", () => {
    const contents = [{ id: "ch1", type: "chapter" }, { id: "ch1", type: "chapter" }];
    assertProblem(reject({ ...minimal.work, editions: [{ id: "first", contents }] }), {
      code: "duplicate-id", path: "editions[0].contents[1].id", says: /ch1/, remedy: /unique/i,
    });
    const questions = minimal.evaluation.questions;
    accept({ ...minimal.evaluation, questions }, { ...minimal.evaluation, id: "other", questions });
  });

  it("keeps stage identifiers unique across the routes of a program", () => {
    const stages = [{ id: "s", title: "S" }];
    assertProblem(reject({ ...minimal.program, route: { stages }, alternativeRoutes: [{ id: "r", title: "R", stages }] }), {
      code: "duplicate-id", path: "alternativeRoutes[0].stages[0].id", says: /stage "program\/s"/, remedy: /unique/i,
    });
  });
});

describe("planned stages", () => {
  const stage = { id: "waves", title: "Waves" };
  const program = (fields: Fields) => ({ ...minimal.program, route: { stages: [{ id: "start", title: "Start" }, { ...stage, ...fields }] } });

  it("carry their main works, prerequisites, branch mark, state and review before they have activities", () => {
    const content = accept(library, minimal.concepts, program({
      optional: true,
      resources: [{ edition: "book/first", role: "core", parts: ["ch1"], attention: [{ parts: ["ch2"], note: "N" }] }],
      prerequisites: [
        { target: "stage:program/start", relation: "strict" },
        { target: "concept:force", relation: "recommended", neededFor: ["part:book/first/ch1"] },
      ],
      verification: { status: "unverified" },
      reviews: [{ reviewer: "Ada", reviewedOn: "2026-01-31" }],
    }), { ...minimal.activity, prerequisites: [{ target: "stage:program/waves", relation: "review" }] });
    assert.equal(content.programs.get("program")?.route?.stages[1]?.resources?.length, 1);
  });

  const broken: readonly { name: string; fields: Fields; path: string }[] = [
    { name: "edition", fields: { resources: [{ edition: "none/first" }] }, path: "resources[0].edition" },
    { name: "part", fields: { resources: [{ edition: "book/first", parts: ["ch9"] }] }, path: "resources[0].parts[0]" },
    { name: "stage", fields: { prerequisites: [{ target: "stage:program/none", relation: "strict" }] }, path: "prerequisites[0].target" },
  ];
  for (const { name, fields, path } of broken) {
    it(`report a broken ${name}`, () => {
      assertProblem(reject(program(fields), library), {
        code: "broken-reference", path: `route.stages[1].${path}`, says: new RegExp(name), remedy: /define|correct/i,
      });
    });
  }
});

describe("owner of a reference", () => {
  const cases = [
    { reference: "part:book/first/ch1", owner: { kind: "part", owner: "edition:book/first", localId: "ch1" } },
    { reference: "edition:book/first", owner: { kind: "edition", owner: "work:book", localId: "first" } },
    { reference: "question:exam/why", owner: { kind: "question", owner: "evaluation:exam", localId: "why" } },
    { reference: "activity:task", owner: undefined },
  ];
  for (const { reference, owner } of cases) {
    it(`of ${reference} is ${owner?.owner ?? "nothing"}`, () => assert.deepEqual(ownerOf(reference), owner));
  }
});

describe("references written in the wrong form", () => {
  it("say to drop the prefix where only the identifier goes", () => {
    assertProblem(reject({ ...minimal.activity, exercises: ["exercise:derive"] }, minimal.exercise), {
      code: "invalid-shape", path: "exercises[0]", says: /exercise:derive/, remedy: /drop.*"derive"/i,
    });
    assertProblem(reject({ ...reading, resources: [{ edition: "edition:book/first" }] }, library), {
      code: "invalid-shape", path: "resources[0].edition", says: /edition:book/, remedy: /drop.*"book\/first"/i,
    });
    assertProblem(reject({ ...reading, resources: [{ edition: "book/first", parts: ["part:book/first/ch1"] }] }, library), {
      code: "invalid-shape", path: "resources[0].parts[0]", says: /part:book/, remedy: /drop.*"ch1"/i,
    });
  });

  it("say what an identifier of another kind is", () => {
    assertProblem(reject({ ...minimal.activity, exercises: ["exam"] }, minimal.evaluation), {
      code: "broken-reference", path: "exercises[0]", says: /no exercise "exam".*is an evaluation/, remedy: /evaluation/,
    });
  });

  it("load unquoted in the short form", () => {
    const text = "format: 1\nkind: activity\nid: task\ntype: project\ntitle: T\nprerequisites: [{ target: activity:task, relation: review }]\n";
    assert.ok(loadContent([{ path: "a.yaml", text }]).ok);
  });
});
