import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { buildLibrary } from "../build/library.ts";
import { stepsOf, stepsOfStage } from "../src/study/route.ts";
import { placesOf } from "../src/study/session-state.ts";
import { booksOfStage, byPrinting, ribbonsOf, stageOf, trunkOf } from "../src/study/shelves.ts";
import { advanceStudies, type Studies } from "../src/study/studies.ts";
import type { Erratum, LibraryBook, Program, Step } from "../src/study/study-session.ts";
import { contentOf, get, sessionsOf } from "./repository.ts";

const [gelfand, goldstein] = ["gelfand-fomin-calculus-of-variations_revised-english", "goldstein-classical-mechanics_third"];
let programs: Program[];
let library: LibraryBook[];
let euler: Step;
let hamilton: Step;
before(async () => {
  const content = await contentOf("content");
  programs = sessionsOf(content).programs;
  library = buildLibrary(content, programs);
  const steps = new Map(stepsOf(programs).map((step) => [step.activity, step]));
  euler = get(steps, "variational.euler-equation");
  hamilton = get(steps, "variational.hamilton-principle");
});
const turn = (step: Step, at: number, studies: Studies = {}): Studies => advanceStudies(step, studies, { type: "go-to", place: placesOf(step).at(at) ?? "" });

describe("the ribbon of a book", () => {
  it("is only in the books that one is reading, at the page where one is", () => {
    assert.equal(ribbonsOf(programs, {}, {}).size, 0);
    const both = turn(hamilton, 3, turn(euler, 2));
    const ribbons = ribbonsOf(programs, both, {});
    assert.deepEqual([...ribbons].map(([book, { step, page }]) => [book, step.activity, page]), [[gelfand, euler.activity, 16], [goldstein, hamilton.activity, 37]]);
  });

  it("goes away when the step is finished, and with two steps in the same book it is in the last one that was open", () => {
    const read = turn(euler, -1);
    assert.equal(ribbonsOf(programs, advanceStudies(euler, read, { type: "close" }), {}).size, 0);
    const first = stepsOf(programs).find(({ activity }) => activity === "variational.functionals-and-first-variation");
    assert.ok(first !== undefined);
    const two = turn(first, 1, turn(euler, 2));
    for (const step of [first, euler]) assert.equal(ribbonsOf(programs, two, { "physics-mathematics": step.activity }).get(gelfand)?.step, step);
  });
});

describe("the shelves", () => {
  it("have a book in each stage that comes back to it, but it is only studied, and one is only in it, where there are readings", () => {
    const [program] = programs;
    assert.ok(program !== undefined);
    const ribbons = ribbonsOf(programs, turn(hamilton, 3), {});
    const standing = program.stages.flatMap((stage) => booksOfStage(library, stage, ribbons).filter(({ book }) => book.id === goldstein).map(({ isStudied, ribbon }) => [stage.id, isStudied, ribbon?.page]));
    assert.deepEqual(standing, [["analytical-mechanics", true, 37], ["order-chaos-and-real-analysis", false, undefined], ["relativity-radiation-and-classical-fields", false, undefined]]);
  });

  it("put the errata together by the printings in which they hold, first those of any copy", () => {
    const erratum = (page: number, printings: Erratum["printings"]): Erratum => ({ page, section: "", says: null, correction: "", printings });
    const early = { from: 1, to: 5 };
    const groups = byPrinting([erratum(1, early), erratum(2, null), erratum(3, { from: null, to: 5 }), erratum(4, { from: 6, to: null })]);
    assert.deepEqual(groups.map(({ errata }) => errata.map(({ page }) => page)), [[2], [1, 3], [4]]);
  });
});

it("of the trunk only its own stages count as written: a branch with readings has a number of its own", () => {
  const [program] = programs;
  assert.ok(program !== undefined);
  const branch = program.stages.find(({ kind }) => kind === "branch");
  const written = program.stages.map((stage) => (stage === branch ? { ...stage, phases: program.stages[0]?.phases ?? [] } : stage));
  const { trunk, ready } = trunkOf({ ...program, stages: written });
  assert.deepEqual([trunk.length, ready.map(({ id }) => id)], [20, ["reading-physics-again", "analytical-mechanics"]]);
});

it("one is in the stage of the step where one goes on, or in the first one when nothing is written", () => {
  const [program] = programs;
  assert.ok(program !== undefined);
  const [first] = program.stages;
  const planned = program.stages.filter((stage) => stepsOfStage(stage).length === 0);
  assert.deepEqual([stageOf(program, hamilton), stageOf(program, stepsOf(programs)[0] ?? null), stageOf(program, null), stageOf({ ...program, stages: planned }, null), stageOf({ ...program, stages: [] }, null)],
    ["analytical-mechanics", first?.id, "analytical-mechanics", planned[0]?.id, null]);
});
