import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { stepsOf } from "../src/study/route.ts";
import { placesOf } from "../src/study/session-state.ts";
import { byPrinting, ribbonsOf } from "../src/study/shelves.ts";
import { advanceStudies, type Studies } from "../src/study/studies.ts";
import type { Erratum, Program, Step } from "../src/study/study-session.ts";
import { contentOf, get, sessionsOf } from "./repository.ts";

const [gelfand, goldstein] = ["gelfand-fomin-calculus-of-variations_revised-english", "goldstein-classical-mechanics_third"];
let programs: Program[];
let euler: Step;
let hamilton: Step;
before(async () => {
  programs = sessionsOf(await contentOf("content")).programs;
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
  it("put the errata together by the printings in which they hold, first those of any copy", () => {
    const erratum = (page: number, printings: Erratum["printings"]): Erratum => ({ page, section: "", says: null, correction: "", printings });
    const early = { from: 1, to: 5 };
    const groups = byPrinting([erratum(1, early), erratum(2, null), erratum(3, { from: null, to: 5 }), erratum(4, { from: 6, to: null })]);
    assert.deepEqual(groups.map(({ errata }) => errata.map(({ page }) => page)), [[2], [1, 3], [4]]);
  });
});
