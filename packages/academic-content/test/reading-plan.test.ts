import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { buildJsonSchemas, definitionsOf, loadContentDirectory, type Content, type Program } from "../src/index.ts";
import { accept, assertProblem, library, minimal, reading, reject, type Fields } from "./fixtures.ts";

const inRoute = (...stages: readonly Fields[]) => ({ ...minimal.program, route: { stages } });
const withPhases = (...phases: readonly Fields[]) => inRoute({ id: "one", title: "One", phases });
const phase = { id: "forces", title: "Forces" };

describe("a real stage written as a reading plan", () => {
  const directory = fileURLToPath(new URL("fixtures/reading-plan", import.meta.url));

  async function load(): Promise<{ content: Content; stages: NonNullable<Program["route"]>["stages"] }> {
    const result = await loadContentDirectory(directory);
    assert.ok(result.ok, result.ok ? "" : JSON.stringify(result.problems, null, 2));
    return { content: result.content, stages: result.content.programs.get("career")?.route?.stages ?? [] };
  }

  it("says which chapters of which book are read, in order, going from one book to another and back", async () => {
    const { content, stages } = await load();
    const [first] = stages[0]?.phases ?? [];
    const read = first?.steps?.map(({ activity }) => content.activities.get(activity)?.resources?.[0]);
    assert.deepEqual(read?.map((resource) => [resource?.edition.split("/")[0], resource?.parts]), [
      ["feynman-lectures-1", ["ch12"]],
      ["simmons-differential-equations", ["s1", "s2", "s3", "s4", "s5"]],
      ["feynman-lectures-1", ["ch13"]],
      ["apostol-calculus-1", ["s2-14", "s4-14", "s5-1", "s5-2", "s5-3", "s5-4"]],
      ["apostol-calculus-1", ["s4-22"]],
      ["feynman-lectures-1", ["ch14"]],
    ]);
  });

  it("says what each reading is for, who can skip it and what to look for", async () => {
    const { content } = await load();
    const readings = [...content.activities.values()];
    assert.ok(readings.every(({ motivation, prompts }) => motivation !== undefined && prompts === undefined));
    assert.deepEqual(readings.map(({ skipIf }) => skipIf !== undefined), [false, true, false, true, true, false]);
    assert.deepEqual(readings.map(({ resources }) => resources?.[0]?.attention?.length ?? 0), [4, 0, 4, 0, 0, 3]);
  });

  it("closes the phase with one problem that has everything needed to solve it on paper and to judge the answer", async () => {
    const { content, stages } = await load();
    const [first] = stages[0]?.phases ?? [];
    const problem = content.exercises.get(first?.closing ?? "");
    assert.equal(first?.outcome, "Elegir entre fuerzas y energía, y decir qué se pierde y dónde.");
    assert.equal(problem?.title, "La cuerda que frena a un escalador");
    assert.deepEqual(problem.materials, ["Papel y lápiz", "Calculadora"]);
    assert.match(problem.time ?? "", /2 y 3 horas/);
    assert.deepEqual([problem.prerequisites?.length, problem.hints?.length, problem.criteria?.length, problem.frequentMistakes?.length], [5, 3, 5, 4]);
    assert.match(problem.solution?.reasoning ?? "", /Sin rozamiento[^]*¿Protege\?/);
    assert.match(problem.further?.question ?? "", /pasa cuerda de un lado al otro/);
    assert.match(problem.further?.answer ?? "", /6,2 kN/);
  });

  it("shows which phases and stages are only planned, and what is known of them", async () => {
    const { content, stages } = await load();
    assert.deepEqual(stages[0]?.phases?.map(({ steps, closing }) => [steps?.length, closing !== undefined]), [
      [6, true], [undefined, false], [undefined, false], [undefined, false], [undefined, false],
    ]);
    const planned = stages[1];
    assert.deepEqual([planned?.steps, planned?.phases], [undefined, undefined]);
    assert.match(planned?.summary ?? "", /Maxwell/);
    assert.match(planned?.whyHere ?? "", /cambiar de fenómeno/);
    assert.deepEqual(planned?.resources?.map(({ edition, parts }) => [edition.split("/")[0], parts?.[0]]), [
      ["marsden-tromba-vector-calculus", "s4-3"], ["griffiths-electrodynamics", "ch1"], ["olver-pdes", "ch1"],
      ["griffiths-electrodynamics", "ch4"], ["feynman-lectures-2", "ch15"], ["olver-pdes", "ch6"],
    ]);
    assert.deepEqual([...content.works.values()].filter(({ titleToConfirm }) => titleToConfirm).map(({ id }) => id), ["olver-pdes"]);
  });
});

describe("phases", () => {
  it("need only an identifier and a title, in any route", () => {
    accept(withPhases(phase));
    accept({ ...minimal.program, alternativeRoutes: [{ id: "r", title: "R", stages: [{ id: "one", title: "One", phases: [phase] }] }] });
    assertProblem(reject(withPhases({ id: "forces" })), { code: "invalid-shape", path: "route.stages[0].phases[0].title", says: /missing/i, remedy: /add/i });
  });

  it("say what the learner must know at the end in the same field as an activity, and it may be left out", () => {
    const objectives = ["Explain why $F = ma$ is not only a definition."];
    const content = accept(library, { ...reading, objectives }, withPhases({ ...phase, outcome: "Choose between forces and energy.", objectives }, { id: "energy", title: "Energy" }));
    const phases = content.programs.get("program")?.route?.stages[0]?.phases;
    assert.deepEqual(phases?.map((each) => each.objectives), [objectives, undefined]);
    assert.deepEqual(content.activities.get("read")?.objectives, objectives);
    assertProblem(reject(withPhases({ ...phase, objectives: [" "] })), {
      code: "invalid-shape", path: "route.stages[0].phases[0].objectives[0]", says: /not valid/, remedy: /write some text/i,
    });
  });

  it("are the only place for the steps of a stage that has them", () => {
    assertProblem(reject(inRoute({ id: "one", title: "One", steps: [{ activity: "task" }], phases: [phase] }), minimal.activity), {
      code: "invalid-shape", path: "route.stages[0]", says: /do not fit together/, remedy: /steps.*phases/,
    });
    const { program } = buildJsonSchemas();
    assert.ok(program?.$defs);
    const { Stage: stage } = program.$defs;
    assert.deepEqual(stage?.not, { required: ["steps", "phases"] });
  });

  it("have identifiers that are unique in the program", () => {
    const stage = (id: string) => ({ id, title: "S", phases: [phase] });
    assertProblem(reject(inRoute(stage("one"), stage("two"))), {
      code: "duplicate-id", path: "route.stages[1].phases[0].id", says: /phase "program\/forces"/, remedy: /unique/i,
    });
  });

  it("can be followed in the ledger, also when only their program was replaced", () => {
    const change = (from: string, target: string) => ({ from, to: [{ target, equivalence: "full" }], date: "2026-01-31", reason: "R" });
    const changes = (...entries: readonly Fields[]) => ({ ...minimal.changes, changes: entries });
    accept(withPhases(phase), changes(change("phase:program/old", "phase:program/forces")));
    accept(withPhases(phase), changes(change("program:draft", "program:program"), change("phase:program/old", "phase:draft/forces")));
    assertProblem(reject(withPhases(phase), changes(change("phase:program/old", "phase:program/none"))), {
      code: "broken-reference", file: "1.yaml", path: "changes[0].to[0].target", says: /phase "program\/none"/, remedy: /define|correct/i,
    });
  });

  it("can exchange and reorder readings without changing any identifier", () => {
    const [one, two] = [{ activity: "read" }, { activity: "task" }];
    const identifiers = (first: readonly Fields[], second: readonly Fields[]) => {
      const content = accept(library, reading, minimal.activity, withPhases({ ...phase, steps: first }, { id: "energy", title: "Energy", steps: second }));
      return [...content.programs.values(), ...content.activities.values()].flatMap(definitionsOf).map(({ kind, id }) => `${kind}:${id}`);
    };
    const before = identifiers([one, two], []);
    assert.deepEqual(identifiers([two], [one]), before);
    assert.deepEqual(before, ["program:program", "stage:program/one", "phase:program/forces", "phase:program/energy", "activity:read", "activity:task"]);
  });

  const broken: readonly { name: string; fields: Fields; path: string }[] = [
    { name: "activity", fields: { steps: [{ activity: "none" }] }, path: "steps[0].activity" },
    { name: "exercise", fields: { closing: "none" }, path: "closing" },
  ];
  for (const { name, fields, path } of broken) {
    it(`report a broken ${name}`, () => {
      assertProblem(reject(withPhases({ ...phase, ...fields })), {
        code: "broken-reference", path: `route.stages[0].phases[0].${path}`, says: new RegExp(`${name} "none"`), remedy: /define|correct/i,
      });
    });
  }
});

describe("an exercise that is solved on paper", () => {
  it("may leave the question to go further open", () => {
    accept({ ...minimal.exercise, further: { question: "Why does the washboard appear?" } });
    assertProblem(reject({ ...minimal.exercise, further: { answer: "A" } }), {
      code: "invalid-shape", path: "further.question", says: /missing/i, remedy: /add/i,
    });
  });

  it("names the dimension of a criterion as an evaluation does", () => {
    const criteria = [{ description: "The ratio before the numbers", dimension: "reasoning" }];
    accept(minimal.dimensions, { ...minimal.exercise, criteria });
    assertProblem(reject({ ...minimal.exercise, criteria }), {
      code: "broken-reference", path: "criteria[0].dimension", says: /dimension "reasoning"/, remedy: /define|correct/i,
    });
  });
});

describe("the place of a stage in the whole route", () => {
  it("is the trunk, a destination or a branch", () => {
    const content = accept(inRoute(
      { id: "trunk", title: "Trunk" }, { id: "strings", title: "Strings", destination: true }, { id: "optics", title: "Optics", optional: true },
    ));
    const stages = content.programs.get("program")?.route?.stages;
    assert.deepEqual(stages?.map(({ destination, optional }) => [destination, optional]), [[undefined, undefined], [true, undefined], [undefined, true]]);
  });
});
