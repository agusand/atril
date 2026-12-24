import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { buildLibrary } from "../build/library.ts";
import { readPlan } from "../build/read-plan.ts";
import { stepsOf } from "../src/study/address.ts";
import { placesOf } from "../src/study/session-state.ts";
import { booksOfStage, byPrinting, ribbonsOf, shelvesOf, stageOf, trunkOf, usesOf } from "../src/study/shelves.ts";
import { advanceStudies, type Studies } from "../src/study/studies.ts";
import type { Erratum, LibraryBook, Program, StudySession } from "../src/study/study-session.ts";
import { contentOf, get, sessionsOf } from "./repository.ts";

const [gelfand, goldstein] = ["gelfand-fomin-calculus-of-variations_revised-english", "goldstein-classical-mechanics_third"];
let programs: Program[];
let library: LibraryBook[];
let euler: StudySession;
let hamilton: StudySession;
before(async () => {
  const content = await contentOf("content");
  const plans = new Map([["physics-mathematics", await readPlan("physics-mathematics")]]);
  const built = sessionsOf(content, plans);
  programs = built.programs;
  library = buildLibrary(content, programs, plans);
  euler = get(built.sessions, "variational.euler-equation");
  hamilton = get(built.sessions, "variational.hamilton-principle");
});
const turn = (step: StudySession, at: number, studies: Studies = {}): Studies => advanceStudies(step, studies, { type: "go-to", place: placesOf(step).at(at) ?? "" });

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
    const [first] = stepsOf(programs);
    assert.ok(first !== undefined);
    const two = turn(first, 1, turn(euler, 2));
    for (const step of [first, euler]) assert.equal(ribbonsOf(programs, two, { "physics-mathematics": step.activity }).get(gelfand)?.step, step);
  });
});

describe("the shelves", () => {
  it("are the stages that read something, in the order of the career", () => {
    const [program] = programs;
    assert.ok(program !== undefined);
    const shelves = shelvesOf(programs, library, ribbonsOf(programs, turn(hamilton, 3), {}));
    assert.deepEqual(shelves.map(({ stage }) => stage.id), program.career.map(({ id }) => id).filter((id) => booksOfStage(library, program, id, new Map()).length > 0));
    // The same book stands in each stage that comes back to it.
    const standing = shelves.flatMap(({ stage, books }) => books.filter(({ book }) => book.id === goldstein).map(({ isStudied, ribbon }) => [stage.id, isStudied, ribbon?.page]));
    // But it is only studied, and one is only in it, where there are steps.
    assert.deepEqual(standing, [["e02", true, 37], ["e04", false, undefined], ["e08", false, undefined]]);
  });

  it("know in which steps a book is read, and what of it", () => {
    const book = library.find(({ id }) => id === goldstein);
    assert.ok(book !== undefined);
    const uses = usesOf(programs, book);
    assert.ok(uses.some(({ step, what }) => step === hamilton && what.endsWith("págs. 34 a 45")) && uses.every(({ step }) => step !== euler));
  });

  it("put the errata together by the printings in which they hold, first those of any copy", () => {
    const erratum = (page: number, printings: Erratum["printings"]): Erratum => ({ page, section: "", says: null, correction: "", printings });
    const early = { from: 1, to: 5 };
    const groups = byPrinting([erratum(1, early), erratum(2, null), erratum(3, { from: null, to: 5 }), erratum(4, { from: 6, to: null })]);
    assert.deepEqual(groups.map(({ errata }) => errata.map(({ page }) => page)), [[2], [1, 3], [4]]);
  });
});

it("of the trunk only its own stages count as written: a branch with steps has a number of its own", () => {
  const [program] = programs;
  const [written] = program?.stages ?? [];
  assert.ok(program !== undefined && written !== undefined);
  const { trunk, ready } = trunkOf({ ...program, stages: [written, { ...written, id: "r1", number: 1 }] });
  assert.deepEqual([trunk.length, ready.map(({ id }) => id)], [20, ["e02"]]);
});

it("one is in the stage of the step where one goes on", () => {
  const [program] = programs;
  assert.ok(program !== undefined);
  assert.deepEqual([stageOf(program, hamilton), stageOf(program, null), stageOf({ ...program, stages: [] }, null)], ["e02", "e02", null]);
});
