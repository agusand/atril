import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { weeksOf } from "../src/study/dates.ts";
import { actToResume } from "../src/study/home.ts";
import { notesOf } from "../src/study/notes.ts";
import { isPhaseClosed, itemsOf, MARKS, nowOf, phaseOfSubject, problemOf, stepsOf } from "../src/study/route.ts";
import { search, type Entry } from "../src/study/search.ts";
import { placesOf, type SessionEvent } from "../src/study/session-state.ts";
import { advanceStudies, keyOf, progressOf, sessionOf, type Studies } from "../src/study/studies.ts";
import type { Phase, Problem, Program, Step, Subject } from "../src/study/study-session.ts";
import { wayBack } from "../src/study/undo.ts";
import { contentOf, sessionsOf } from "./repository.ts";

let program: Program;
let phase: Phase;
let water: Problem;
const step = (id: string): Step => {
  const found = stepsOf([program]).find(({ activity }) => activity === id);
  assert.ok(found !== undefined);
  return found;
};
before(async () => {
  const [built] = sessionsOf(await contentOf("content")).programs;
  const first = built?.stages[0]?.phases[0];
  assert.ok(built !== undefined && first !== undefined);
  [program, phase] = [built, first];
  const closing = problemOf([program], phase.closing);
  assert.ok(closing !== null);
  water = closing;
});
const doing = (subject: Subject, studies: Studies, ...events: readonly SessionEvent[]): Studies => events.reduce((now, event) => advanceStudies(subject, now, event), studies);
const readPhase = (): Studies => phase.steps.reduce<Studies>((studies, each) => doing(each, studies, MARKS.read), {});

describe("what to do now", () => {
  it("is the first thing of the route that is open: a reading, or the problem of a phase whose readings are over", () => {
    assert.equal(nowOf(program, {}), phase.steps[0]);
    assert.equal(nowOf(program, readPhase()), water);
    // Done or left for later, it does not stop anybody.
    const following = program.stages[0]?.phases[1]?.steps[0];
    for (const closed of ["whole", "halfway"] as const) assert.equal(nowOf(program, doing(water, readPhase(), { type: "mark", closed })), following);
    const all = itemsOf(program).reduce<Studies>((studies, item) => doing(item, studies, { type: "mark", closed: "whole" }), {});
    assert.equal(nowOf(program, all), null);
  });

  it("belongs to a phase, whether it is a reading or the problem that closes it", () => {
    assert.deepEqual([...phase.steps, water].map((subject) => phaseOfSubject(program, subject)), [...phase.steps, water].map(() => phase));
    const loose = { ...water, exercise: "of-a-session" };
    assert.equal(phaseOfSubject(program, loose), null);
  });

  it("a phase is closed when what is not optional is over and its problem is done, and not when it was left for later", () => {
    const [read, later] = [readPhase(), doing(water, readPhase(), { type: "mark", closed: "halfway" })];
    assert.deepEqual([{}, read, later, doing(water, read, { type: "mark", closed: "whole" })].map((studies) => isPhaseClosed(program, phase, studies)), [false, false, false, true]);
    // What is optional does not keep it open, and one whose problem is not written yet cannot be closed.
    const needed = phase.steps.filter(({ optional }) => !optional).reduce<Studies>((studies, each) => doing(each, studies, MARKS.known), doing(water, {}, { type: "mark", closed: "whole" }));
    assert.deepEqual([isPhaseClosed(program, phase, needed), isPhaseClosed(program, { ...phase, closing: null }, read)], [true, false]);
  });
});

describe("taking back what was just said", () => {
  /** Says something, does other things meanwhile, and takes back what was said. */
  const back = (subject: Subject, studies: Studies, event: SessionEvent, ...meanwhile: readonly SessionEvent[]): Studies => {
    const said = doing(subject, studies, event);
    const later = doing(subject, said, ...meanwhile);
    return doing(subject, later, ...wayBack({ event, chapters: [], before: sessionOf(subject, studies), after: sessionOf(subject, said) }, sessionOf(subject, later)));
  };

  it("leaves a reading as it was, whatever was marked", () => {
    const series = step("math.series");
    for (const event of [MARKS.read, MARKS.known]) assert.equal(progressOf(series, back(series, {}, event)), "untouched");
    const read = doing(series, {}, MARKS.read);
    assert.equal(progressOf(series, back(series, read, MARKS.pending)), "closed");
  });

  it("gives back the page where one was, which the mark had taken to the last one", () => {
    const hamilton = step("variational.hamilton-principle");
    const fourth = placesOf(hamilton)[3] ?? "";
    const reading = doing(hamilton, {}, { type: "enter", act: "leer" }, { type: "go-to", place: fourth });
    // After marking it, the screen goes to the end of the session.
    const after = back(hamilton, reading, MARKS.read, { type: "enter", act: "terminar" });
    assert.deepEqual([sessionOf(hamilton, after).closed, sessionOf(hamilton, after).place, actToResume(hamilton, after)], [null, fourth, "leer"]);
    // One that was stopped halfway is so again, at the page where it was stopped.
    const stopped = doing(hamilton, reading, { type: "close" });
    const again = back(hamilton, stopped, MARKS.read, { type: "enter", act: "terminar" });
    assert.deepEqual([sessionOf(hamilton, again).closed, sessionOf(hamilton, again).place, actToResume(hamilton, again)], ["halfway", fourth, "leer"]);
  });

  it("never moves what was written: the reading stays open with it", () => {
    const series = step("math.series");
    const doubt: SessionEvent = { type: "doubt", place: placesOf(series)[0] ?? "", text: "¿por qué uniforme?" };
    const after = sessionOf(series, back(series, doing(series, {}, doubt), MARKS.read));
    assert.deepEqual([after.closed, after.doubts.map(({ text }) => text), after.earlier], [null, ["¿por qué uniforme?"], []]);
  });

  it("never touches what was written or done after the mark, in the same reading or in any other", () => {
    const [series, derivative] = [step("math.series"), step("math.derivative")];
    const doubt = (each: Step, text: string): SessionEvent => ({ type: "doubt", place: placesOf(each)[0] ?? "", text });
    const elsewhere = doing(derivative, {}, doubt(derivative, "en otra"));
    for (const mark of [MARKS.read, MARKS.known]) {
      const studies = back(series, elsewhere, mark, doubt(series, "después de marcar"));
      const { closed, doubts, earlier } = sessionOf(series, studies);
      assert.deepEqual([closed, doubts.map(({ text }) => text), earlier], [null, ["después de marcar"], []]);
      assert.equal(studies[keyOf(derivative)], elsewhere[keyOf(derivative)]);
    }
    const about = `exercise:${water.exercise}`;
    const problem = sessionOf(water, back(water, {}, { type: "mark", closed: "whole" }, { type: "write", about, text: "230 km" }, { type: "hint" }, { type: "judge", judgement: "review" }));
    assert.deepEqual([problem.closed, problem.written[about], problem.hints, problem.judgement, problem.earlier], [null, "230 km", 1, "review", []]);
  });

  it("does nothing when it was changed since: there is no longer what to take back", () => {
    const series = step("math.series");
    const changed = back(series, {}, MARKS.read, MARKS.pending, MARKS.known);
    assert.equal(progressOf(series, changed), "skipped");
  });

  it("brings a problem that was left for later back to where it was", () => {
    const later: SessionEvent = { type: "mark", closed: "halfway" };
    assert.equal(progressOf(water, back(water, {}, later)), "untouched");
    const begun = back(water, doing(water, {}, { type: "hint" }), later);
    assert.deepEqual([sessionOf(water, begun).hints, sessionOf(water, begun).closed], [1, null]);
  });
});

it("what was finished goes in its week, from the last one, and only what is still so", () => {
  const [first, second, third] = phase.steps;
  assert.ok(first !== undefined && second !== undefined && third !== undefined);
  const studies = [first, second].reduce<Studies>((now, each) => doing(each, now, MARKS.read), {});
  // Thursday the 24th and Sunday the 20th of December.
  const on = (each: Step, date: number) => ({ reference: `activity:${each.activity}`, occurredAt: new Date(2026, 11, date, 22).getTime() });
  assert.deepEqual(weeksOf([program], studies, [on(second, 24), on(third, 24), on(first, 20)]).map(({ monday, subjects }) => [new Date(monday).getDate(), subjects]), [[21, [second]], [14, [first]]]);
});

it("the notes are everything that the person wrote, the last one first, each with where it was", () => {
  const hamilton = step("variational.hamilton-principle");
  const [place, about] = [placesOf(hamilton)[3] ?? "", hamilton.prompts.try[0]?.reference ?? ""];
  const write = (subject: Subject, studies: Studies, event: SessionEvent, at: number): Studies => advanceStudies(subject, studies, event, at);
  let studies = write(hamilton, {}, { type: "write", about, text: "la uniforme" }, 1);
  studies = write(hamilton, studies, { type: "doubt", place, text: "¿y si no?" }, 3);
  studies = write(water, studies, { type: "write", about: `exercise:${water.exercise}`, text: "230 km" }, 2);
  assert.deepEqual(notesOf([program], studies).map(({ subject, kind, text, place: where }) => [keyOf(subject), kind, text, where]), [
    [keyOf(hamilton), "doubt", "¿y si no?", place], [keyOf(water), "result", "230 km", null], [keyOf(hamilton), "answer", "la uniforme", null],
  ]);
  // A note is there too, whatever happens to its reading.
  const noted = write(hamilton, studies, { type: "note", id: "n", text: "una idea" }, 5);
  assert.deepEqual(notesOf([program], noted).map(({ kind }) => kind), ["note", "doubt", "result", "answer"]);
  // What was written before beginning again is still there, and says so.
  const again = write(hamilton, studies, { type: "start-again" }, 4);
  assert.deepEqual(notesOf([program], again).map(({ kind }) => kind), ["earlier", "result", "earlier"]);
});

it("the search needs every word, with or without accents, and puts first what begins so", () => {
  const entry = (text: string, detail = ""): Entry => ({ group: "Lecturas", text, detail });
  const all = [entry("Feynman I, capítulo 12", "Características de la fuerza"), entry("Simmons, secciones 1 a 5", "Caída con resistencia"), entry("Caracterización"), { ...entry("Marcar como leída", "Feynman I, capítulo 12"), group: "Otra cosa", isAction: true }];
  const found = (words: string): string[] => search(all, words).map(({ text }) => text);
  assert.deepEqual(found("caracteristicas"), ["Feynman I, capítulo 12"]);
  assert.deepEqual(found("carac"), ["Caracterización", "Feynman I, capítulo 12"]);
  assert.deepEqual(found("feynman 12"), ["Feynman I, capítulo 12"]);
  assert.deepEqual([found("nada"), found("leida")], [[], ["Marcar como leída"]]);
  // A chapter that is inside of what is said shortened is found too, whole and not as a piece of another number.
  const inside = { ...entry("King, capítulos 1 a 12"), also: "1 2 3 4 5 6 7 8 9 10 11 12" };
  assert.deepEqual([search([inside], "king 7"), search([inside], "king 72")], [[inside], []]);
});
