import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { addressOfBook, addressOfStage, locate, placeOf } from "../src/study/address.ts";
import type { Act } from "../src/study/acts.ts";
import { actToResume, comingAfter, isReadingLeft, leftOpen, pendingOf, standingOf, threadToPickUp } from "../src/study/home.ts";
import { MARKS, stepsOf, stepsOfStage } from "../src/study/route.ts";
import { placesOf, type SessionEvent } from "../src/study/session-state.ts";
import { advanceStudies, sessionOf, type Studies } from "../src/study/studies.ts";
import type { Program, Step } from "../src/study/study-session.ts";
import { contentOf, get, sessionsOf } from "./repository.ts";

let programs: Program[];
/** Every step of the program, and those of the model unit, which are of the second stage. */
let route: Step[];
let steps: Step[];
let hamilton: Step;
let noether: Step;
before(async () => {
  programs = sessionsOf(await contentOf("content")).programs;
  route = stepsOf(programs);
  steps = route.filter(({ activity }) => activity.startsWith("variational."));
  const byActivity = new Map(steps.map((step) => [step.activity, step]));
  hamilton = get(byActivity, "variational.hamilton-principle");
  noether = get(byActivity, "variational.noether-theorem");
});
const doing = (session: Step, ...events: readonly SessionEvent[]): Studies =>
  events.reduce<Studies>((studies, event, i) => advanceStudies(session, studies, event, i + 1), {});
const close: SessionEvent = { type: "close" };
/** Reads a step until the end and closes it. */
const finish = (session: Step, studies: Studies = {}): Studies =>
  [{ type: "go-to", place: placesOf(session).at(-1) ?? "" } as const, close].reduce((now, event, i) => advanceStudies(session, now, event, i + 1), studies);

describe("the home", () => {
  it("proposes the first reading of the first stage to whoever comes for the first time", () => {
    assert.deepEqual(standingOf(route, {}, null), { kind: "first", step: route[0], closed: null });
    assert.equal(route[0], stepsOfStage(programs[0]?.stages[0] ?? { phases: [] })[0]);
  });

  it("proposes always the first one of the route that is open, also if one looked at another one or did something further on", () => {
    const [first, second, third] = route;
    assert.ok(first !== undefined && second !== undefined && third !== undefined);
    const further = doing(hamilton, { type: "enter", act: "leer" }, { type: "go-to", place: placesOf(hamilton)[3] ?? "" });
    assert.deepEqual(standingOf(route, further, hamilton.activity), { kind: "next", step: first, closed: null });
    // What was begun there is not forgotten.
    assert.deepEqual([leftOpen(route, further, hamilton.activity), leftOpen(route, {}, null)], [[hamilton], []]);
    // One that was read and one that was skipped leave the place to the next one.
    const marked = advanceStudies(second, advanceStudies(first, further, MARKS.read), MARKS.known);
    assert.deepEqual(standingOf(route, marked, second.activity), { kind: "next", step: third, closed: null });
    assert.equal(standingOf(route, advanceStudies(first, marked, MARKS.pending), null).step, first);
  });

  it("of a program with nothing written says that, and never that everything is over", () => {
    assert.deepEqual(standingOf([], {}, null), { kind: "unwritten", step: null, closed: null });
  });

  it("goes back to the step where one was, with what is still missing from there on", () => {
    const place = placesOf(hamilton)[3] ?? "";
    const studies = doing(hamilton, { type: "enter", act: "leer" }, { type: "go-to", place });
    assert.deepEqual(standingOf([hamilton], studies, hamilton.activity), { kind: "resume", step: hamilton, closed: null });
    // What was left out before does not come back as a debt.
    assert.deepEqual(pendingOf(hamilton, studies), ["leer", "reconstruir", "comparar"]);
    const read = advanceStudies(hamilton, studies, { type: "go-to", place: placesOf(hamilton).at(-1) ?? "" });
    assert.deepEqual(pendingOf(hamilton, read), ["reconstruir", "comparar"]);
  });

  it("goes on with the reading in the page where one stopped, when it was not the last one", () => {
    const place = placesOf(hamilton)[3] ?? "";
    const studies = doing(hamilton, { type: "enter", act: "leer" }, { type: "go-to", place }, { type: "enter", act: "terminar" }, close);
    assert.deepEqual(standingOf([hamilton], studies, hamilton.activity), { kind: "resume", step: hamilton, closed: null });
    assert.equal(actToResume(hamilton, studies), "leer");
    assert.equal(sessionOf(hamilton, studies).place, place);
    assert.deepEqual(pendingOf(hamilton, studies), ["leer", "reconstruir", "comparar"]);
    assert.equal(actToResume(hamilton, advanceStudies(hamilton, finish(hamilton), { type: "enter", act: "terminar" })), "terminar");
    assert.equal(actToResume(hamilton, {}), "retomar");
  });

  it("says that the reading is missing until its last page, whatever was opened later, and goes back to it unless something was done there", () => {
    const [close = "", place = ""] = [hamilton.prompts.close[0]?.reference, placesOf(hamilton)[3]];
    const reading = doing(hamilton, { type: "enter", act: "leer" }, { type: "go-to", place });
    const then = (from: Studies, ...events: readonly SessionEvent[]): Studies => events.reduce((now, event, i) => advanceStudies(hamilton, now, event, i + 10), from);
    const enter = (act: Act): SessionEvent => ({ type: "enter", act });
    for (const from of [reading, then(reading, enter("terminar"), { type: "close" })]) {
      for (const act of ["reconstruir", "comparar", "terminar"] as const) {
        const only = then(from, enter(act));
        assert.deepEqual([actToResume(hamilton, only), pendingOf(hamilton, only)], ["leer", ["leer", "reconstruir", "comparar"]], act);
        assert.equal(isReadingLeft(hamilton, sessionOf(hamilton, only)), true);
      }
      // Nothing is locked: whoever did something there goes on there, and the reading is still missing.
      for (const did of [{ type: "write", about: close, text: "a" }, { type: "spoke", about: close }, { type: "confirm", about: close, onPaper: true }] as const) {
        const there = then(from, enter("reconstruir"), did);
        assert.deepEqual([actToResume(hamilton, there), pendingOf(hamilton, there)], ["reconstruir", ["leer", "comparar"]], did.type);
      }
      const seen = then(from, enter("comparar"), { type: "open", about: close });
      assert.equal(actToResume(hamilton, seen), "comparar");
      assert.ok(pendingOf(hamilton, seen).includes("leer"));
    }
    // What was opened while reading a text of ours was not done where one compares.
    const guide = noether.prompts.guide[0]?.reference ?? "";
    const text = [enter("leer"), { type: "go-to", place: guide }, { type: "open", about: guide }, enter("comparar")] as const;
    assert.equal(actToResume(noether, doing(noether, ...text)), "leer");
    // At the last page nothing of this holds, nor before opening the book.
    const read = then(reading, { type: "go-to", place: placesOf(hamilton).at(-1) ?? "" }, enter("reconstruir"));
    assert.deepEqual([actToResume(hamilton, read), pendingOf(hamilton, read)], ["reconstruir", ["reconstruir", "comparar"]]);
    assert.equal(isReadingLeft(hamilton, sessionOf(hamilton, doing(hamilton, enter("intentar")))), false);
  });

  it("after closing a step proposes the next one, or goes back to it if it was already started", () => {
    const from = steps.slice(steps.indexOf(hamilton));
    const [following, closed] = [from[1], finish(hamilton)];
    assert.ok(following !== undefined);
    assert.deepEqual(standingOf(from, closed, hamilton.activity), { kind: "next", step: following, closed: hamilton });
    const started = advanceStudies(following, closed, { type: "judge", judgement: "review" });
    assert.deepEqual(standingOf(from, started, hamilton.activity), { kind: "resume", step: following, closed: hamilton });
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

describe("the address of Atril", () => {
  it("opens the home, and so does anything that is nowhere", () => {
    for (const path of ["/", "/otra", "/estudio/nobody/leer"]) assert.deepEqual(placeOf(programs, [], path), { screen: "home" });
    assert.deepEqual(placeOf(programs, [], `/estudio/${hamilton.activity}/leer`), { screen: "step", ...locate(programs, `/estudio/${hamilton.activity}/leer`) });
  });

  it("opens the route, also from where the list of steps was, and a stage of a program", () => {
    const [program] = programs;
    for (const path of ["/recorrido", "/recorrido/", "/pasos", "/recorrido/nobody/e1"]) assert.deepEqual(placeOf(programs, [], path), { screen: "route", program: null, stage: null });
    assert.deepEqual(placeOf(programs, [], addressOfStage("physics-mathematics", "general-relativity")), { screen: "route", program, stage: "general-relativity" });
    // The codes that the stages had before are of nobody now.
    assert.deepEqual(placeOf(programs, [], addressOfStage("physics-mathematics", "e09")), { screen: "route", program, stage: null });
  });

  it("opens the library, and a book of it", () => {
    const library = [{ id: "a.b" }];
    for (const path of ["/biblioteca", "/biblioteca/", "/biblioteca/nada"]) assert.deepEqual(placeOf(programs, library, path), { screen: "library", book: null });
    assert.deepEqual(placeOf(programs, library, addressOfBook("a.b")), { screen: "library", book: "a.b" });
  });
});
