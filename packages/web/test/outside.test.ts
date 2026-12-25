import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { readerAt } from "../src/saving/reader.ts";
import { addressOf, addressOfProblem, placeOf } from "../src/study/address.ts";
import { weeksOf } from "../src/study/dates.ts";
import { openDoubtsOf } from "../src/study/notes.ts";
import { closedPhasesOf, countOf, isLight, keptOutside, nowOf, problemNamed, problemsOf, stepNamed, stepsOf } from "../src/study/route.ts";
import { readingsOfBooks } from "../src/study/shelves.ts";
import { placesOf, startSession } from "../src/study/session-state.ts";
import { keyOf, sessionOf } from "../src/study/studies.ts";
import type { Problem, Program, Step } from "../src/study/study-session.ts";
import { contentOf, OWN, sessionsOf } from "./repository.ts";
import { browser, desk, until, type Desk } from "./study-service.ts";

const [READING, PROBLEM] = ["physics.waves-before", "physics.bridge-before"];
let programs: Program[];
let program: Program;
let waves: Step;
let bridge: Problem;
let built: ReturnType<typeof sessionsOf>;
before(async () => {
  built = sessionsOf(await contentOf(OWN));
  programs = built.programs;
  const [first] = programs;
  const [step, problem] = [stepNamed(programs, READING), problemNamed(programs, PROBLEM)];
  assert.ok(first !== undefined && step !== null && problem !== null);
  [program, waves, bridge] = [first, step, problem];
});
type Tab = Awaited<ReturnType<Desk["tab"]>>;
const saved = (tab: Tab): Promise<void> => until("everything saved", () => tab.view.saving === "saved" && tab.view.waiting.length === 0);
const kept = (tab: Tab): string[] => {
  const { steps, problems } = keptOutside(program, tab.view.studies);
  return [...steps.map(({ activity }) => activity), ...problems.map(({ exercise }) => exercise)];
};

describe("what is no longer in the route", () => {
  it("opens in its own address, with its words", () => {
    assert.deepEqual(placeOf(programs, [], addressOf(waves, "leer")), { screen: "step", step: waves, act: "leer" });
    assert.deepEqual(placeOf(programs, [], addressOfProblem(PROBLEM)), { screen: "problem", problem: bridge });
    assert.equal(built.sessions.get(READING)?.title, "Ondas, como antes");
    assert.match(built.problems.get(PROBLEM)?.statement ?? "", /conviene cruzarlo/);
  });

  it("has the way from a reading to the problem that left with it", () => {
    const { exercises } = built.sessions.get(READING)?.after ?? { exercises: [] };
    assert.ok(isLight(waves));
    assert.deepEqual(exercises.map(({ exercise }) => problemNamed([program], exercise)), [bridge]);
    assert.ok(!program.problems.includes(bridge));
  });

  it("is shown only when something of it is recorded, with its mark and what was written, in any device, and with the way back to it from its texts", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    assert.deepEqual(kept(tab), []);
    tab.record(waves, { type: "mark", closed: "whole" });
    assert.deepEqual(kept(tab), [READING]);
    tab.record(bridge, { type: "write", about: `exercise:${PROBLEM}`, text: "Al ritmo del puente" });
    tab.record(bridge, { type: "mark", closed: "whole" });
    tab.record(waves, { type: "note", id: crypto.randomUUID(), text: "una idea" });
    await saved(tab);
    const other = await place.tab(browser());
    assert.deepEqual(kept(other), [READING, PROBLEM]);
    const [read, solved] = [sessionOf(waves, other.view.studies), sessionOf(bridge, other.view.studies)];
    assert.deepEqual([read.closed, read.notes.map(({ text }) => text), solved.closed, solved.written[`exercise:${PROBLEM}`]], ["whole", ["una idea"], "whole", "Al ritmo del puente"]);
    // In Notas it has the way back to it.
    const texts = await readerAt((path, init) => fetch(place.service().url + path, init)).texts({ words: "idea" });
    assert.ok(texts.kind === "ok");
    assert.deepEqual(texts.value.texts.map(({ shownAt }) => shownAt), [[`activity:${READING}`]]);
  });

  it("is shown when all that is left of it is a text that waits for a decision", () => {
    const text = { id: "1", title: null, text: "Sube y baja", at: 1, utcOffset: null, askedAs: [], canMove: false, canDecide: true };
    const studies = { [keyOf(waves)]: { ...startSession(waves), unplaced: [text] } };
    assert.deepEqual(keptOutside(program, studies), { steps: [waves], problems: [] });
  });

  it("is not shown any more when its mark is taken back, with its chapters", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    tab.record(waves, { type: "mark", closed: "whole" });
    await saved(tab);
    const other = await place.tab(browser());
    other.record(waves, { type: "start-again" });
    await saved(other);
    assert.deepEqual(kept(other), []);
    const { parts = [] } = place.service().study.studyOf(program.id) ?? {};
    assert.deepEqual(parts.flatMap(({ reference, value }) => (reference.endsWith("/ch37") ? [value?.status] : [])), ["pending"]);
  });

  it("counts for nothing else", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    const look = (): unknown => {
      const { studies } = tab.view;
      return [stepsOf(programs).length, problemsOf(programs).length, countOf(stepsOf(programs), (step) => sessionOf(step, studies).closed !== null), nowOf(program, studies), closedPhasesOf(program, studies), readingsOfBooks(programs), openDoubtsOf(program, studies)];
    };
    const before = look();
    tab.record(waves, { type: "mark", closed: "whole" });
    tab.record(bridge, { type: "mark", closed: "whole" });
    tab.record(waves, { type: "doubt", place: placesOf(waves)[0] ?? "", text: "¿por qué?" });
    await saved(tab);
    assert.deepEqual(look(), before);
    assert.ok(!stepsOf(programs).includes(waves) && !problemsOf(programs).includes(bridge));
    const { programs: [summary] } = place.service().study.summary(0);
    // Its chapter is also in a stage, and there it is read.
    assert.deepEqual([summary?.done.filter(({ field }) => field !== "reading"), summary?.readings.completed, summary?.problems, summary?.openDoubts], [[], 0, [], 0]);
    assert.deepEqual(weeksOf(programs, tab.view.studies, summary?.done ?? []), []);
  });
});
