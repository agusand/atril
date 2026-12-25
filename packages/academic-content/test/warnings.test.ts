import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { Warning } from "../src/warning.ts";
import { accept, library, minimal, reading, warningsAbout, type Fields } from "./fixtures.ts";

const read = (id: string, parts: readonly string[] | undefined, more: Fields = {}) => ({
  ...reading, id, title: `Title of ${id}`, resources: [{ edition: "book/first", ...(parts && { parts }) }], ...more,
});
const strict = (...targets: readonly string[]) => ({ prerequisites: targets.map((target) => ({ target, relation: "strict" })) });
const steps = (...ids: readonly string[]) => ids.map((activity) => ({ activity }));
const route = (...stages: readonly Fields[]) => ({ ...minimal.program, route: { stages: stages.map((stage, at) => ({ id: `s${at}`, title: `Stage ${at}`, ...stage })) } });

/** Asserts that these files are valid and give exactly these warnings of one kind, by file and place. */
function expect(code: Warning["code"], expected: readonly (readonly [place: string, says: RegExp])[], ...files: readonly Fields[]): void {
  accept(...files);
  const found = warningsAbout(...files).filter((warning) => warning.code === code);
  assert.deepEqual(found.map(({ file, path }) => `${file} ${path}`), expected.map(([place]) => place), JSON.stringify(found, null, 2));
  for (const [index, { message, why, remedy }] of found.entries()) {
    assert.match(message, expected[index]?.[1] ?? /^$/);
    assert.ok(why.length > 20 && remedy.length > 20);
  }
}

describe("the same chapter in two readings of a route", () => {
  const twice = (...readings: readonly Fields[]) => [library, ...readings, route({ steps: steps("a", "b") })];

  it("is said in the second one, with the name of the first", () => {
    expect("repeated-reading", [["2.yaml resources[0]", /"ch1" of book\/first.*"Title of a" \(a\)/]], ...twice(read("a", ["ch1"]), read("b", ["ch2", "ch1"])));
  });

  it("is noticed when one is inside the other, or when one reads the whole book", () => {
    expect("repeated-reading", [["2.yaml resources[0]", /"ch1-s1"/]], ...twice(read("a", ["ch1"]), read("b", ["ch1-s1"])));
    expect("repeated-reading", [["2.yaml resources[0]", /"ch1-s1"/]], ...twice(read("a", ["ch1-s1"]), read("b", ["ch1"])));
    expect("repeated-reading", [["2.yaml resources[0]", /"ch2"/]], ...twice(read("a", undefined), read("b", ["ch2"])));
  });

  it("is not said when the second one says that it is on purpose, with a prerequisite of review", () => {
    for (const target of ["activity:a", "part:book/first/ch1", "edition:book/first"]) {
      expect("repeated-reading", [], ...twice(read("a", ["ch1"]), read("b", ["ch1"], { prerequisites: [{ target, relation: "review", note: "Now with proofs." }] })));
    }
    expect("repeated-reading", [["2.yaml resources[0]", /"ch1"/]],
      ...twice(read("a", ["ch1"]), read("b", ["ch1"], { prerequisites: [{ target: "part:book/first/ch2", relation: "review" }] })));
  });

  it("is not said of what is only consulted, or of readings that no route has together", () => {
    const consulted = read("b", undefined, { resources: [{ edition: "book/first", parts: ["ch1"], role: "reference" }] });
    expect("repeated-reading", [], ...twice(read("a", ["ch1"]), consulted));
    expect("repeated-reading", [], library, read("a", ["ch1"]), read("b", ["ch1"]), route({ steps: steps("a") }));
  });
});

describe("an activity that no route uses", () => {
  it("is said even if an area names it, and not when an alternative route has it", () => {
    const area = { ...minimal.program, areas: [{ id: "x", title: "X", activities: ["task"] }] };
    expect("unused-activity", [["0.yaml id", /"Task" \(task\)/]], minimal.activity, area);
    expect("unused-activity", [], minimal.activity, { ...minimal.program, alternativeRoutes: [{ id: "r", title: "R", stages: [{ id: "s", title: "S", steps: steps("task") }] }] });
  });
});

describe("a strict prerequisite", () => {
  const force = { ...minimal.concepts };
  const teaches = { concepts: [{ concept: "force" }] };

  it("that comes later is said, for an activity, a stage, a chapter and a concept", () => {
    const cases: readonly { target: string; later: Fields }[] = [
      { target: "activity:b", later: read("b", ["ch2"]) }, { target: "part:book/first/ch2", later: read("b", ["ch2"]) },
      { target: "concept:force", later: read("b", ["ch2"], teaches) },
    ];
    for (const { target, later } of cases) {
      expect("prerequisite-later", [["2.yaml prerequisites[0].target", /comes later, with the activity "Title of b" \(b\)\.$/]], library, force, read("a", ["ch1"], strict(target)), later, route({ steps: steps("a", "b") }));
    }
    expect("prerequisite-later", [["0.yaml route.stages[0].prerequisites[0].target", /stage "program\/s1".*"Stage 1"/]], route(strict("stage:program/s1"), {}));
  });

  it("that nothing covers is said, and one that comes before is not", () => {
    for (const target of ["part:book/first/ch2", "concept:force", "activity:task"]) {
      expect("prerequisite-uncovered", [["3.yaml prerequisites[0].target", /nothing in the route "program" covers/i]],
        library, force, minimal.activity, read("a", ["ch1"], strict(target)), route({ steps: steps("a") }));
    }
    const before = [library, force, read("a", ["ch1"], teaches), read("b", ["ch2"], strict("activity:a", "part:book/first/ch1-s1", "concept:force", "stage:program/s0")),
      route({ steps: steps("a") }, { steps: steps("b") })];
    expect("prerequisite-uncovered", [], ...before);
    expect("prerequisite-later", [], ...before);
  });

  it("is said once in each route, where it is first needed", () => {
    expect("prerequisite-uncovered", [["3.yaml route.stages[0].prerequisites[0].target", /The stage "Stage 0"/]], library, force, read("a", ["ch1"], strict("concept:force")),
      route({ ...strict("concept:force"), steps: steps("a") }));
  });

  it("is covered by all the sections of a chapter, by a planned stage, and by what the route says that is already known", () => {
    const needing = read("b", ["ch2"], strict("part:book/first/ch1"));
    expect("prerequisite-uncovered", [], library, read("a", ["ch1-s1"]), needing, route({ steps: steps("a", "b") }));
    expect("prerequisite-uncovered", [], library, needing, route({ resources: [{ edition: "book/first", parts: ["ch1"] }] }, { steps: steps("b") }));
    expect("prerequisite-uncovered", [], library, needing, route({ prerequisites: [{ target: "part:book/first/ch1", relation: "review" }] }, { steps: steps("b") }));
  });

  it("is looked for at the problem that closes a phase and at the problems of an activity, after its readings", () => {
    const problem = (target: string) => ({ ...minimal.exercise, ...strict(target) });
    const closed = (first: string, second: string) => route({ phases: [{ id: "p", title: "P", steps: steps(first), closing: "derive" }, { id: "q", title: "Q", steps: steps(second) }] });
    expect("prerequisite-later", [["2.yaml prerequisites[0].target", /"Derive" \(derive\)/]], library, read("a", ["ch1"]), problem("activity:b"), read("b", ["ch2"]), closed("a", "b"));
    expect("prerequisite-later", [], library, read("a", ["ch1"]), problem("activity:a"), read("b", ["ch2"]), closed("a", "b"));
    expect("prerequisite-later", [["2.yaml prerequisites[0].target", /"Derive" \(derive\)/]],
      library, read("a", ["ch1"], { exercises: ["derive"] }), problem("activity:b"), read("b", ["ch2"]), route({ steps: steps("a", "b") }));
  });

  it("is not looked for in another program, and only strict ones are", () => {
    const other = { ...route({ steps: steps("task") }), id: "other" };
    expect("prerequisite-uncovered", [], library, minimal.activity, read("a", ["ch1"], strict("activity:task", "stage:other/s0")), route({ steps: steps("a") }), other);
    const recommended = { prerequisites: [{ target: "activity:task", relation: "recommended" }] };
    expect("prerequisite-uncovered", [], library, minimal.activity, read("a", ["ch1"], recommended), route({ steps: steps("a") }));
  });
});

describe("what a phase lacks", () => {
  const whole = { id: "p", title: "P", objectives: ["Say why."], steps: steps("task"), closing: "derive" };
  const phase = (fields: Fields) => [minimal.activity, minimal.exercise, route({ phases: [fields] })];

  it("is said in one warning, with everything that is missing", () => {
    expect("incomplete-phase", [["2.yaml route.stages[0].phases[0]", /"P" has no objectives, readings or closing problem\./]], ...phase({ id: "p", title: "P" }));
    expect("incomplete-phase", [["2.yaml route.stages[0].phases[0]", /"P" has no closing problem\./]], ...phase({ ...whole, closing: undefined }));
    expect("incomplete-phase", [["2.yaml route.stages[0].phases[0]", /"P" has no objectives or readings\./]], ...phase({ ...whole, objectives: [], steps: [] }));
    expect("incomplete-phase", [], ...phase(whole));
  });
});

describe("a problem that no phase closes with", () => {
  it("is said unless an activity has it", () => {
    expect("unused-problem", [["0.yaml id", /"Derive" \(derive\)/]], minimal.exercise);
    expect("unused-problem", [], minimal.exercise, route({ phases: [{ id: "p", title: "P", closing: "derive" }] }));
    expect("unused-problem", [], minimal.exercise, { ...minimal.activity, exercises: ["derive"] });
  });
});

const verified = { status: "verified", checkedOn: "2026-01-31", sources: [{ citation: "The title page" }] };

describe("a chapter that is read and nobody checked", () => {
  const book = (chapter: Fields, edition: Fields = {}) => ({
    ...minimal.work, editions: [{ id: "first", contents: [{ id: "ch1", type: "chapter", parts: [{ id: "ch1-s1", type: "section" }], ...chapter }, { id: "ch2", type: "chapter" }], ...edition }],
  });
  const unverified = { verification: { status: "unverified", note: "From memory." } };
  const reads = (...parts: readonly string[]) => [read("a", parts), route({ steps: steps("a") })];

  it("is said at its edition, once for each program, with every chapter of it that is used", () => {
    expect("unchecked-reading", [["0.yaml editions[0]", /"program" uses ch1, ch2 of "Book" \(book\/first\)/]],
      book({}), read("a", ["ch1"]), read("b", ["ch1", "ch2"]), route({ steps: steps("a", "b") }));
    expect("unchecked-reading", [["0.yaml editions[0]", /"program"/], ["0.yaml editions[0]", /"other"/]],
      book({}), ...reads("ch1"), { ...route({ steps: steps("a") }), id: "other" });
  });

  it("is not said when a source backs it, by itself or through what has it", () => {
    expect("unchecked-reading", [], book({}, { contentsVerification: verified }), ...reads("ch1", "ch1-s1", "ch2"));
    expect("unchecked-reading", [], book({ verification: verified }), ...reads("ch1", "ch1-s1"));
    expect("unchecked-reading", [["0.yaml editions[0]", /uses ch1, ch1-s1 of/]], book(unverified, { contentsVerification: verified }), ...reads("ch1", "ch1-s1", "ch2"));
    expect("unchecked-reading", [["0.yaml editions[0]", /uses ch1 of/]], book({}, { verification: verified }), ...reads("ch1"));
  });

  it("is said of a whole book when nobody checked the book, and not of what no route reads", () => {
    const whole = [read("a", undefined), route({ steps: steps("a") })];
    expect("unchecked-reading", [["0.yaml editions[0]", /uses all of "Book"/]], book({}), ...whole);
    expect("unchecked-reading", [], book({}, { verification: verified }), ...whole);
    expect("unchecked-reading", [], book({}), read("a", ["ch1"]));
  });
});

describe("a planned work", () => {
  const book = (work: Fields, edition: Fields = {}) => ({ ...minimal.work, ...work, editions: [{ id: "first", ...edition }] });
  const planned = route({ resources: [{ edition: "book/first" }] }, { resources: [{ edition: "book/first" }] });

  it("is said once when nobody checked its edition against a source", () => {
    expect("unchecked-edition", [["1.yaml route.stages[0].resources[0].edition", /"Book" \(book\/first\)/]], book({}), planned);
    expect("unchecked-edition", [["1.yaml route.stages[0].resources[0].edition", /"Book"/]], book({}, { verification: { status: "unverified" } }), planned);
  });

  it("is backed by a source for the work, the edition or its contents, and only matters while it is planned", () => {
    for (const backed of [book({ verification: verified }), book({}, { verification: verified }), book({}, { contentsVerification: verified })]) {
      expect("unchecked-edition", [], backed, planned);
    }
    expect("unchecked-edition", [], book({}), minimal.activity, route({ steps: steps("task"), resources: [{ edition: "book/first" }] }));
  });
});
