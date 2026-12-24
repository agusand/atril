import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { stagesOfPlan } from "../build/career.ts";
import { locate, placeOf, stepsOf } from "../src/study/address.ts";
import { actToResume, comingAfter, pendingOf, standingOf, threadToPickUp } from "../src/study/home.ts";
import { placesOf, type SessionEvent } from "../src/study/session-state.ts";
import { advanceStudies, sessionOf, type Studies } from "../src/study/studies.ts";
import type { Program, StudySession } from "../src/study/study-session.ts";
import { contentOf, get, sessionsOf } from "./repository.ts";

let programs: Program[];
let steps: StudySession[];
let hamilton: StudySession;
before(async () => {
  const built = sessionsOf(await contentOf("content"), new Map([["physics-mathematics", ["Antes", "Mecánica analítica", "Después"]]]));
  programs = built.programs;
  steps = stepsOf(programs);
  hamilton = get(built.sessions, "variational.hamilton-principle");
});
const doing = (session: StudySession, ...events: readonly SessionEvent[]): Studies =>
  events.reduce<Studies>((studies, event, i) => advanceStudies(session, studies, event, i + 1), {});
const close: SessionEvent = { type: "close" };
/** Reads a step until the end and closes it. */
const finish = (session: StudySession, studies: Studies = {}): Studies =>
  [{ type: "go-to", place: placesOf(session).at(-1) ?? "" } as const, close].reduce((now, event, i) => advanceStudies(session, now, event, i + 1), studies);

describe("the home", () => {
  it("proposes the first step to whoever comes for the first time", () => {
    assert.deepEqual(standingOf(steps, {}, null), { kind: "first", step: steps[0], closed: null });
  });

  it("goes back to the step where one was, with what is still missing from there on", () => {
    const place = placesOf(hamilton)[3] ?? "";
    const studies = doing(hamilton, { type: "enter", act: "leer" }, { type: "go-to", place });
    assert.deepEqual(standingOf(steps, studies, hamilton.activity), { kind: "resume", step: hamilton, closed: null });
    // What was left out before does not come back as a debt.
    assert.deepEqual(pendingOf(hamilton, studies), ["leer", "reconstruir", "comparar"]);
    const read = advanceStudies(hamilton, studies, { type: "go-to", place: placesOf(hamilton).at(-1) ?? "" });
    assert.deepEqual(pendingOf(hamilton, read), ["reconstruir", "comparar"]);
  });

  it("goes on with the reading in the page where one stopped, when it was not the last one", () => {
    const place = placesOf(hamilton)[3] ?? "";
    const studies = doing(hamilton, { type: "enter", act: "leer" }, { type: "go-to", place }, { type: "enter", act: "terminar" }, close);
    assert.deepEqual(standingOf(steps, studies, hamilton.activity), { kind: "resume", step: hamilton, closed: null });
    assert.equal(actToResume(hamilton, studies), "leer");
    assert.equal(sessionOf(hamilton, studies).place, place);
    assert.deepEqual(pendingOf(hamilton, studies), ["leer", "reconstruir", "comparar"]);
    // What one did afterwards is where one is.
    assert.equal(actToResume(hamilton, advanceStudies(hamilton, studies, { type: "enter", act: "reconstruir" })), "reconstruir");
    assert.equal(actToResume(hamilton, advanceStudies(hamilton, finish(hamilton), { type: "enter", act: "terminar" })), "terminar");
    assert.equal(actToResume(hamilton, {}), "retomar");
  });

  it("after closing a step proposes the next one, or goes back to it if it was already started", () => {
    const at = steps.indexOf(hamilton);
    const [following, closed] = [steps[at + 1], finish(hamilton)];
    assert.ok(following !== undefined);
    assert.deepEqual(standingOf(steps, closed, hamilton.activity), { kind: "next", step: following, closed: hamilton });
    const started = advanceStudies(following, closed, { type: "judge", judgement: "review" });
    assert.deepEqual(standingOf(steps, started, hamilton.activity), { kind: "resume", step: following, closed: hamilton });
  });

  it("at the end of what is written offers what was skipped, and after that nothing", () => {
    const last = steps.at(-1);
    assert.ok(last !== undefined);
    assert.deepEqual(standingOf(steps, finish(last), last.activity), { kind: "next", step: steps[0], closed: last });
    const all = steps.reduce<Studies>((studies, step) => finish(step, studies), {});
    assert.deepEqual(standingOf(steps, all, last.activity), { kind: "done", step: null, closed: last });
  });

  it("has nothing left when every step is closed, also after opening the first one again", () => {
    const [first] = steps;
    assert.ok(first !== undefined);
    const all = steps.reduce<Studies>((studies, step) => finish(step, studies), {});
    assert.deepEqual(standingOf(steps, all, first.activity), { kind: "done", step: null, closed: first });
  });

  it("passes over the steps that were closed before their turn", () => {
    const [first, second, third] = steps;
    assert.ok(first !== undefined && second !== undefined && third !== undefined);
    const two = finish(first, finish(second));
    assert.deepEqual(standingOf(steps, two, first.activity), { kind: "next", step: third, closed: first });
  });

  it("brings back the latest doubt, wherever it is in the reading, also from a step already closed", () => {
    const [here, there] = [placesOf(hamilton)[2] ?? "", placesOf(hamilton)[5] ?? ""];
    const doubt = (place: string, text: string): SessionEvent => ({ type: "doubt", place, text });
    const studies = doing(hamilton, doubt(there, "primera"), doubt(here, "última"), close);
    assert.deepEqual(threadToPickUp(steps, studies), { step: hamilton, place: here, text: "última" });
    assert.equal(threadToPickUp(steps, {}), null);
    const following = steps[steps.indexOf(hamilton) + 1];
    assert.ok(following !== undefined);
    const later = advanceStudies(following, studies, doubt(placesOf(following)[0] ?? "", "después"), 99);
    assert.equal(threadToPickUp(steps, later)?.step, following);
  });

  it("without a doubt brings back the last thing written, without a place", () => {
    const write = (about: string, text: string): SessionEvent => ({ type: "write", about, text });
    const [first, second] = hamilton.prompts.try.map(({ reference }) => reference);
    const studies = doing(hamilton, write(first ?? "", "una"), write(second ?? "", "otra"), write(first ?? "", "una más"));
    assert.deepEqual(threadToPickUp(steps, studies), { step: hamilton, place: null, text: "una más" });
  });

  it("says what comes after a step, without the ones already closed", () => {
    const at = steps.indexOf(hamilton);
    assert.deepEqual(comingAfter(steps, {}, hamilton), steps.slice(at + 1, at + 3));
    const [following] = steps.slice(at + 1);
    assert.ok(following !== undefined);
    assert.deepEqual(comingAfter(steps, finish(following), hamilton), steps.slice(at + 2, at + 4));
    const last = steps.at(-1);
    assert.ok(last !== undefined);
    assert.deepEqual(comingAfter(steps, {}, last), []);
  });
});

describe("the career of a program", () => {
  it("is as long as its plan says, with the stages that can be studied in their place", () => {
    assert.deepEqual(programs[0]?.career, ["Antes", "Mecánica analítica", "Después"]);
    assert.deepEqual(programs[0]?.stages.map(({ number }) => number), [2]);
  });

  it("is that of the content when it has more stages than those with steps, or no plan", async () => {
    const { programs: examples } = sessionsOf(await contentOf("packages/academic-content/examples"));
    const physics = examples.find(({ id }) => id === "physics-example");
    assert.deepEqual([physics?.career.length, physics?.stages.map(({ number }) => number)], [2, [1]]);
  });

  it("leaves the plan aside, and says so, when it does not name a stage of the content", async () => {
    const { programs: built, warnings } = sessionsOf(await contentOf("content"), new Map([["physics-mathematics", ["Otra"]]]));
    assert.equal(built[0]?.career.length, 1);
    assert.equal(warnings.filter((warning) => warning.includes("Mecánica analítica")).length, 1);
  });

  it("is read from the table of the map, only the numbered stages", () => {
    const map = "| Etapa | Física |\n|---|---|\n| [E01](stages/01.md#e01) Volver a leer | a |\n| [E02](stages/01.md#e02) Mecánica analítica | b |\n\nDespués: [D1](x.md) cuerdas";
    assert.deepEqual(stagesOfPlan(map), ["Volver a leer", "Mecánica analítica"]);
  });
});

describe("the address of Atril", () => {
  it("opens the home, and so does anything that is nowhere", () => {
    for (const path of ["/", "/otra", "/estudio/nobody/leer"]) assert.equal(placeOf(programs, path), "home");
    for (const path of ["/pasos", "/pasos/"]) assert.equal(placeOf(programs, path), "steps");
    assert.deepEqual(placeOf(programs, `/estudio/${hamilton.activity}/leer`), locate(programs, `/estudio/${hamilton.activity}/leer`));
  });
});
