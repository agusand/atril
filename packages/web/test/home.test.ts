import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { addressOfBook, addressOfPart, addressOfProgram, locate, placeOf, type Place } from "../src/study/address.ts";
import type { Act } from "../src/study/acts.ts";
import { actToResume, isReadingLeft, leftOpen, pendingOf } from "../src/study/home.ts";
import { followingOf, itemsOf, MARKS, nowOf, stepsOf, stepsOfStage } from "../src/study/route.ts";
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
  it("proposes always the first one of the route that is open, also if one looked at another one or did something further on", () => {
    const [program] = programs;
    const [first, second, third] = route;
    assert.ok(program !== undefined && first !== undefined && second !== undefined && third !== undefined);
    assert.equal(nowOf(program, {}), stepsOfStage(program.stages[0] ?? { phases: [] })[0]);
    const further = doing(hamilton, { type: "enter", act: "leer" }, { type: "go-to", place: placesOf(hamilton)[3] ?? "" });
    assert.equal(nowOf(program, further), first);
    // What was begun there is not forgotten, and the last one that was open goes first.
    const both = advanceStudies(noether, further, { type: "judge", judgement: "review" });
    assert.deepEqual([leftOpen(route, both, first, hamilton.activity), leftOpen(route, both, first, noether.activity), leftOpen(route, both, hamilton, null)], [[hamilton, noether], [noether, hamilton], [noether]]);
    // One that was read and one that was skipped leave the place to the next one.
    const marked = advanceStudies(second, advanceStudies(first, further, MARKS.read), MARKS.known);
    assert.equal(nowOf(program, marked), third);
    assert.equal(nowOf(program, advanceStudies(first, marked, MARKS.pending)), first);
  });

  it("after something goes on with what comes next in the route and, at the end, with what was left out", () => {
    const [program] = programs;
    assert.ok(program !== undefined);
    const items = itemsOf(program);
    const [first, second, third, last] = [items[0], items[1], items[2], items.at(-1)];
    assert.ok(first !== undefined && second !== undefined && third !== undefined && last !== undefined);
    assert.equal(followingOf(program, {}, first), second);
    assert.equal(followingOf(program, advanceStudies(second, {}, MARKS.known), first), third);
    assert.equal(followingOf(program, advanceStudies(last, {}, MARKS.read), last), first);
    assert.equal(followingOf(program, items.reduce<Studies>((studies, item) => advanceStudies(item, studies, MARKS.read), {}), last), null);
  });

  it("goes back to the step where one was, with what is still missing from there on", () => {
    const place = placesOf(hamilton)[3] ?? "";
    const studies = doing(hamilton, { type: "enter", act: "leer" }, { type: "go-to", place });
    // What was left out before does not come back as a debt.
    assert.deepEqual(pendingOf(hamilton, studies), ["leer", "reconstruir", "comparar"]);
    const read = advanceStudies(hamilton, studies, { type: "go-to", place: placesOf(hamilton).at(-1) ?? "" });
    assert.deepEqual(pendingOf(hamilton, read), ["reconstruir", "comparar"]);
  });

  it("goes on with the reading in the page where one stopped, when it was not the last one", () => {
    const place = placesOf(hamilton)[3] ?? "";
    const studies = doing(hamilton, { type: "enter", act: "leer" }, { type: "go-to", place }, { type: "enter", act: "terminar" }, close);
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

});

describe("the address of Atril", () => {
  it("opens the home, and so does anything that is nowhere", () => {
    for (const path of ["/", "/otra", "/estudio/nobody/leer"]) assert.deepEqual(placeOf(programs, [], path), { screen: "home" });
    assert.deepEqual(placeOf(programs, [], `/estudio/${hamilton.activity}/leer`), { screen: "step", ...locate(programs, `/estudio/${hamilton.activity}/leer`) });
  });

  it("opens the program, also from where it was before, at a stage or a phase, and ready to mark", () => {
    const [program] = programs;
    assert.ok(program !== undefined);
    const nowhere: Place = { screen: "route", program: null, part: null };
    for (const path of ["/programa", "/programa/", "/recorrido", "/pasos", "/programa/nobody/e1"]) assert.deepEqual(placeOf(programs, [], path), nowhere);
    assert.deepEqual(placeOf(programs, [], addressOfProgram(program.id)), { ...nowhere, program });
    for (const part of ["general-relativity", "what-a-force-does"]) for (const path of [addressOfPart(program.id, part), `/recorrido/${program.id}/${part}`]) assert.deepEqual(placeOf(programs, [], path), { ...nowhere, program, part });
    // The codes that the stages had before are of nobody now.
    assert.deepEqual(placeOf(programs, [], addressOfPart(program.id, "e09")), { ...nowhere, program });
    assert.deepEqual(placeOf(programs, [], "/programa/marcar"), { screen: "marking" });
  });

  it("opens what there is to do now, the problems and the notes", () => {
    assert.deepEqual(["/estudio", "/estudio/", "/problemas", "/notas"].map((path) => placeOf(programs, [], path).screen), ["study", "study", "problems", "notes"]);
  });

  it("opens the library, and a book of it", () => {
    const library = [{ id: "a.b" }];
    for (const path of ["/biblioteca", "/biblioteca/", "/biblioteca/nada"]) assert.deepEqual(placeOf(programs, library, path), { screen: "library", book: null });
    assert.deepEqual(placeOf(programs, library, addressOfBook("a.b")), { screen: "library", book: "a.b" });
  });
});
