import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { accept, assertProblem, minimal, reject, type Fields } from "./fixtures.ts";

const needs = (...targets: readonly string[]) => targets.map((target) => ({ target, relation: "strict" }));
const activity = (id: string, ...targets: readonly string[]) => ({ ...minimal.activity, id, prerequisites: needs(...targets) });
const concepts = (...list: readonly (readonly [id: string, ...dependsOn: string[]])[]) => ({
  ...minimal.concepts, concepts: list.map(([id, ...dependsOn]) => ({ id, name: id, dependsOn })),
});
const program = (...stages: readonly Fields[]) => ({ ...minimal.program, route: { stages: stages.map((stage) => ({ title: "S", ...stage })) } });

describe("what has to come before itself", () => {
  const cycles: readonly { name: string; files: readonly Fields[]; file?: string; path: string; says: RegExp }[] = [
    { name: "an activity that requires itself", files: [activity("a", "activity:a")], path: "prerequisites[0].target", says: /^The activity "a" requires itself\.$/ },
    {
      name: "a cycle between activities", files: [activity("a", "activity:b"), activity("b", "activity:c"), activity("c", "activity:a")],
      file: "2.yaml", path: "prerequisites[0].target", says: /cycle: activity:a -> activity:b -> activity:c -> activity:a\.$/,
    },
    { name: "a concept that depends on itself", files: [concepts(["x", "x"])], path: "concepts[0].dependsOn[0]", says: /^The concept "x" requires itself\.$/ },
    { name: "a cycle between concepts", files: [concepts(["x", "y"], ["y", "x"])], path: "concepts[1].dependsOn[0]", says: /cycle: concept:x -> concept:y -> concept:x/ },
    {
      name: "a cycle between stages", path: "route.stages[1].prerequisites[0].target", says: /cycle: stage:program\/one -> stage:program\/two -> stage:program\/one/,
      files: [program({ id: "one", prerequisites: needs("stage:program/two") }, { id: "two", prerequisites: needs("stage:program/one") })],
    },
    {
      name: "a cycle between an activity and a stage", file: "1.yaml", path: "prerequisites[0].target", says: /cycle: stage:program\/one -> activity:a -> stage:program\/one/,
      files: [program({ id: "one", prerequisites: needs("activity:a") }), activity("a", "stage:program/one")],
    },
  ];
  for (const { name, files, file, path, says } of cycles) {
    it(`is refused: ${name}`, () => {
      assertProblem(reject(...files), { code: "requirement-cycle", ...(file === undefined ? {} : { file }), path, says, remedy: /remove|"recommended"/i });
    });
  }

  it("is reported once when the same requirement is written twice", () => {
    assert.equal(reject(activity("a", "activity:b", "activity:b"), activity("b", "activity:a")).length, 1);
  });

  it("is not a cycle when two paths meet, or when a relation does not ask for it before", () => {
    accept(activity("a", "activity:b", "activity:c"), activity("b", "activity:d"), activity("c", "activity:d"), activity("d"));
    for (const relation of ["recommended", "acquired-during", "deepened-later", "review"]) {
      accept({ ...minimal.activity, id: "a", prerequisites: [{ target: "activity:b", relation }] }, activity("b", "activity:a"));
    }
  });
});

describe("the same activity twice in a route", () => {
  const step = { activity: "task" };
  const phases = (...steps: readonly (readonly Fields[])[]) => steps.map((each, index) => ({ id: `p${index}`, title: "P", steps: each }));

  it("is refused in the same phase, in another phase and in another stage", () => {
    const cases: readonly { route: Fields; path: string }[] = [
      { route: program({ id: "one", steps: [step, step] }), path: "route.stages[0].steps[1].activity" },
      { route: program({ id: "one", phases: phases([step], [step]) }), path: "route.stages[0].phases[1].steps[0].activity" },
      { route: program({ id: "one", steps: [step] }, { id: "two", phases: phases([step]) }), path: "route.stages[1].phases[0].steps[0].activity" },
    ];
    for (const { route, path } of cases) {
      assertProblem(reject(route, minimal.activity), {
        code: "repeated-step", path, says: /activity "task" is already in this route, at route\.stages\[0\]/, remedy: /another activity/,
      });
    }
  });

  it("is accepted in another route of the program and in another program", () => {
    const stages = [{ id: "one", title: "S", steps: [step] }];
    accept(
      minimal.activity, { ...program(...stages), alternativeRoutes: [{ id: "short", title: "Short", stages: [{ ...stages[0], id: "short-one" }] }] },
      { ...program(...stages), id: "other" },
    );
  });
});
