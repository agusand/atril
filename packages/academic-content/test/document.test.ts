import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadContent } from "../src/index.ts";
import { accept, assertProblem, load, minimal, reading, reject, type Fields } from "./fixtures.ts";

describe("closed vocabularies", () => {
  const claim = { status: "certain" };
  const cases: readonly { name: string; document: Fields; path: string; offers: RegExp }[] = [
    { name: "work type", document: { ...minimal.work, type: "scroll" }, path: "type", offers: /book.*paper.*code-repository/ },
    {
      name: "part type", path: "editions[0].contents[0].type", offers: /chapter.*section/,
      document: { ...minimal.work, editions: [{ id: "first", contents: [{ id: "a", type: "verse" }] }] },
    },
    {
      name: "access cost", path: "editions[0].access.cost", offers: /free.*paid/,
      document: { ...minimal.work, editions: [{ id: "first", access: { cost: "cheap" } }] },
    },
    { name: "activity type", document: { ...minimal.activity, type: "nap" }, path: "type", offers: /reading.*custom/ },
    { name: "difficulty", document: { ...minimal.activity, difficulty: "87%" }, path: "difficulty", offers: /introductory.*advanced/ },
    { name: "elaboration", document: { ...minimal.activity, elaboration: ["done"] }, path: "elaboration[0]", offers: /designed.*evaluations-included/ },
    { name: "verification status", document: { ...minimal.activity, verification: claim }, path: "verification.status", offers: /verified.*unverified/ },
    {
      name: "resource role", path: "resources[0].role", offers: /core.*supplementary/,
      document: { ...reading, resources: [{ edition: "book/first", role: "main" }] },
    },
    {
      name: "prerequisite relation", path: "prerequisites[0].relation", offers: /strict.*recommended.*acquired-during.*deepened-later.*review/,
      document: { ...minimal.activity, prerequisites: [{ target: "concept:force", relation: "maybe" }] },
    },
    {
      name: "treatment", path: "concepts[0].treatments[0]", offers: /intuitive.*formal/,
      document: { ...minimal.activity, concepts: [{ concept: "force", treatments: ["deep"] }] },
    },
    {
      name: "emphasis", path: "pedagogy.emphasis.theory", offers: /central.*optional/,
      document: { ...minimal.program, pedagogy: { emphasis: { theory: "max" } } },
    },
    { name: "exercise origin", document: { ...minimal.exercise, origin: "stolen" }, path: "origin", offers: /original.*reproduced.*referenced/ },
    { name: "evaluation purpose", document: { ...minimal.evaluation, purpose: "fun" }, path: "purpose", offers: /diagnostic/ },
    {
      name: "question type", path: "questions[0].type", offers: /conceptual.*multiple-choice/,
      document: { ...minimal.evaluation, questions: [{ id: "q", type: "riddle", prompt: "?" }] },
    },
    {
      name: "epistemic status", path: "concepts[0].epistemicStatus.status",
      offers: /established.*effective-model.*mathematical-framework.*hypothesis.*speculative/,
      document: { ...minimal.concepts, concepts: [{ id: "force", name: "Force", epistemicStatus: { status: "true" } }] },
    },
    {
      name: "change equivalence", path: "changes[0].to[0].equivalence", offers: /full.*partial.*none/,
      document: {
        ...minimal.changes,
        changes: [{ from: "activity:old", to: [{ target: "activity:task", equivalence: "87%" }], date: "2026-01-31", reason: "R" }],
      },
    },
  ];

  for (const { name, document, path, offers } of cases) {
    it(`rejects an unknown ${name} and offers the allowed values`, () => {
      assertProblem(reject(document), { code: "invalid-shape", path, says: /not allowed/, remedy: offers });
    });
  }
});

describe("unknown fields and personal state (S4)", () => {
  for (const field of ["progress", "notes", "attempts", "conversations", "titel"]) {
    it(`rejects the unknown field ${field}`, () => {
      assertProblem(reject({ ...minimal.activity, [field]: "x" }), {
        code: "invalid-shape", path: field, says: /unknown field/i, remedy: /remove/i,
      });
    });
  }

  const removed: readonly { name: string; document: Fields; path: string }[] = [
    { name: "prerequisites of an evaluation", document: { ...minimal.evaluation, prerequisites: [] }, path: "prerequisites" },
    {
      name: "note of a part", path: "editions[0].contents[0].note",
      document: { ...minimal.work, editions: [{ id: "first", contents: [{ id: "a", type: "chapter", note: "N" }] }] },
    },
    { name: "work type dataset", document: { ...minimal.work, type: "dataset" }, path: "type" },
    { name: "work type standard", document: { ...minimal.work, type: "standard" }, path: "type" },
  ];
  for (const { name, document, path } of removed) {
    it(`does not have the ${name}`, () => {
      assert.deepEqual(reject(document).map((problem) => problem.path), [path]);
    });
  }

  it("reports a nested unknown field at its own path", () => {
    assertProblem(reject({ ...minimal.work, editions: [{ id: "first", owned: true }] }), {
      code: "invalid-shape", path: "editions[0].owned", says: /unknown field/i, remedy: /remove/i,
    });
  });
});

describe("document envelope", () => {
  const file = (text: string) => {
    const result = loadContent([{ path: "bad.yaml", text }]);
    assert.ok(!result.ok);
    return result.problems;
  };

  it("rejects a format version it does not know", () => {
    assertProblem(reject({ ...minimal.activity, format: 2 }), {
      code: "unsupported-format", path: "format", says: /2/, remedy: /format: 1/,
    });
  });

  it("asks for the format version", () => {
    assertProblem(file("kind: activity\n"), { code: "unsupported-format", file: "bad.yaml", path: "format", says: /missing/i, remedy: /format: 1/ });
  });

  it("rejects an unknown kind and lists the known ones", () => {
    assertProblem(reject({ format: 1, kind: "novel" }), {
      code: "unknown-kind", path: "kind", says: /novel/, remedy: /work.*concepts.*program.*activity/,
    });
  });

  it("reports a YAML syntax error with its position", () => {
    const [problem] = file("format: 1\nkind: [activity\n");
    assert.equal(problem?.code, "invalid-yaml");
    assert.equal(problem?.file, "bad.yaml");
    assert.match(problem?.message ?? "", /line \d+/);
  });

  it("rejects repeated keys and files that are not a mapping", () => {
    assert.equal(file("format: 1\nformat: 1\n")[0]?.code, "invalid-yaml");
    assert.equal(file("")[0]?.code, "invalid-yaml");
    assert.equal(file("- a\n")[0]?.code, "invalid-yaml");
  });

  it("rejects alias expansion attacks instead of throwing", () => {
    const bomb = ["a: &a [x, x, x, x, x, x, x, x, x]", ...["b", "c", "d", "e"].map((name, index) => {
      const previous = "abcd"[index];
      return `${name}: &${name} [${Array(9).fill(`*${previous}`).join(", ")}]`;
    })].join("\n");
    assert.equal(file(bomb)[0]?.code, "invalid-yaml");
  });

  it("explains how to write an identifier and to quote a number", () => {
    assertProblem(reject({ ...minimal.activity, id: "My Task" }), {
      code: "invalid-shape", path: "id", says: /My Task/, remedy: /lowercase/,
    });
    assertProblem(reject({ ...minimal.activity, id: 7 }), { code: "invalid-shape", path: "id", says: /string/, remedy: /quote/i });
  });

  for (const [field, text] of [["number", "7.10"], ["isbn", "0201021161"]] as const) {
    it(`asks to quote an unquoted ${field} without repeating a value that lost digits`, () => {
      const place = field === "number" ? `contents: [{ id: a, type: section, number: ${text} }]` : `isbn: [${text}]`;
      const [problem, ...others] = file(`format: 1\nkind: work\nid: w\ntype: book\ntitle: T\neditions:\n  - id: e\n    ${place}\n`);
      assert.equal(others.length, 0);
      assert.match(problem?.remedy ?? "", /quot/i);
      assert.doesNotMatch(JSON.stringify(problem), /7\.1|201021161/);
    });
  }

  it("explains that each file holds one document", () => {
    const [problem] = file("format: 1\n---\nformat: 1\n");
    assert.equal(problem?.code, "invalid-yaml");
    assert.match(problem?.message ?? "", /more than one.*line 2/i);
    assert.match(problem?.remedy ?? "", /own file/);
    assert.doesNotMatch(JSON.stringify(problem), /parseAllDocuments/);
  });

  it("limits the length of each identifier", () => {
    const longest = "a".repeat(64);
    accept({ ...minimal.activity, id: longest });
    assertProblem(reject({ ...minimal.activity, id: `${longest}a` }), {
      code: "invalid-shape", path: "id", says: /aaa/, remedy: /64/,
    });
    const long = { target: `part:book/first/${longest}a`, relation: "strict" };
    assert.equal(reject({ ...minimal.activity, prerequisites: [long] })[0]?.path, "prerequisites[0].target");
  });

  it("reports the problems of every file at once", () => {
    const result = load({ ...minimal.activity, type: "nap" }, minimal.program, { ...minimal.exercise, extra: 1 });
    assert.ok(!result.ok);
    assert.deepEqual(result.problems.map((problem) => problem.file), ["0.yaml", "2.yaml"]);
  });
});
