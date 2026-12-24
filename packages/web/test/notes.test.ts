import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { readerAt } from "../src/saving/reader.ts";
import { apart } from "../src/study/dates.ts";
import { notesOf } from "../src/study/notes.ts";
import { closedPhasesOf, notebookOf, problemOf, stepsOf } from "../src/study/route.ts";
import { placesOf, type SessionEvent } from "../src/study/session-state.ts";
import { keyOf, progressOf, sessionOf } from "../src/study/studies.ts";
import type { Notebook, Problem, Program, Step } from "../src/study/study-session.ts";
import { wayBack } from "../src/study/undo.ts";
import { contentOf, sessionsOf } from "./repository.ts";
import { browser, desk, until, type Desk } from "./study-service.ts";

let programs: Program[];
let program: Program;
let atoms: Step;
let water: Problem;
let phase: Notebook;
before(async () => {
  programs = sessionsOf(await contentOf("content")).programs;
  const [built] = programs;
  const first = built?.stages[0]?.phases[0];
  assert.ok(built !== undefined && first?.steps[0] !== undefined);
  const closing = problemOf(programs, first.closing);
  const notebook = notebookOf(built, first);
  assert.ok(closing !== null && notebook !== null);
  [program, atoms, water, phase] = [built, first.steps[0], closing, notebook];
});
const [one, two] = ["11111111-1111-4111-8111-111111111111", "22222222-2222-4222-8222-222222222222"];
const note = (id: string, text: string): SessionEvent => ({ type: "note", id, text });
type Tab = Awaited<ReturnType<Desk["tab"]>>;
const saved = (tab: Tab): Promise<void> => until("everything saved", () => tab.view.saving === "saved" && tab.view.waiting.length === 0);
const notesIn = (tab: Tab, subject: Notebook): string[] => sessionOf(subject, tab.view.studies).notes.map(({ text }) => text);

describe("a note", () => {
  it("is of a reading, of a problem or of a phase, and is there in any device", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    for (const subject of [atoms, water, phase]) tab.record(subject, note(crypto.randomUUID(), `sobre ${keyOf(subject)}: $E=mc^2$`));
    await saved(tab);
    for (const seen of [tab, await place.tab(browser())]) for (const subject of [atoms, water, phase]) assert.deepEqual(notesIn(seen, subject), [`sobre ${keyOf(subject)}: $E=mc^2$`]);
  });

  it("answers nothing: it begins no reading, it is not the answer of a problem nor a doubt, and it is never among the texts that lost their place", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    for (const subject of [atoms, water]) tab.record(subject, note(crypto.randomUUID(), "una idea"));
    await saved(tab);
    for (const { view } of [tab, await place.tab(browser())]) for (const subject of [atoms, water]) {
      const { written, doubts, others, earlier, unplaced, begun } = sessionOf(subject, view.studies);
      assert.deepEqual([progressOf(subject, view.studies), written, doubts, others, earlier, unplaced, begun], ["untouched", {}, [], [], [], [], false]);
    }
    const { activities = [], problems = [] } = place.service().study.studyOf(program.id) ?? {};
    assert.deepEqual([...activities, ...problems].filter(({ value }) => value !== null), []);
  });

  it("can be several, each one is changed by itself, and stays when the reading begins again", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    tab.record(atoms, note(one, "primera"));
    tab.record(atoms, note(two, "segunda"));
    tab.record(atoms, note(one, "primera, mejor"));
    await saved(tab);
    tab.record(atoms, { type: "mark", closed: "whole" });
    tab.record(atoms, { type: "start-again" });
    await saved(tab);
    for (const seen of [tab, await place.tab(browser())]) assert.deepEqual([notesIn(seen, atoms).sort(), sessionOf(atoms, seen.view.studies).earlier], [["primera, mejor", "segunda"], []]);
  });

  it("deleted by mistake comes back whole, without touching the others", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    tab.record(atoms, note(one, "la que borro"));
    await saved(tab);
    const before = sessionOf(atoms, tab.view.studies);
    tab.record(atoms, note(one, ""));
    const after = sessionOf(atoms, tab.view.studies);
    assert.deepEqual(notesIn(tab, atoms), []);
    await saved(tab);
    tab.record(atoms, note(two, "escrita después"));
    const way = wayBack({ event: note(one, ""), chapters: [], before, after }, sessionOf(atoms, tab.view.studies));
    assert.equal(way.length, 1);
    for (const event of way) tab.record(atoms, event);
    await saved(tab);
    assert.deepEqual(notesIn(await place.tab(browser()), atoms).sort(), ["escrita después", "la que borro"]);
  });
});

describe("a mark of a session that is taken back", () => {
  it("leaves each chapter and the page as they were, at whatever point the session was", async (t) => {
    const hamilton = stepsOf(programs).find(({ activity }) => activity === "variational.hamilton-principle");
    assert.ok(hamilton?.reading?.kind === "book");
    const sections = hamilton.reading.sections.map(({ reference }) => reference);
    // The first section is read page by page, and one is in the second.
    const reading = placesOf(hamilton).slice(1, 4).map((at): SessionEvent => ({ type: "go-to", place: at }));
    const about = hamilton.prompts.try[0]?.reference ?? "";
    const cases: readonly { done: readonly SessionEvent[]; statuses: readonly string[] }[] = [
      { done: reading, statuses: ["read", "in-progress", "pending"] },
      { done: [...reading, { type: "close" }], statuses: ["read", "partially-read", "pending"] },
      // Something was written, and the book was not opened.
      { done: [{ type: "write", about, text: "la uniforme" }], statuses: ["pending", "pending", "pending"] },
    ];
    for (const { done, statuses } of cases) {
      const place = await desk(t, programs);
      const tab = await place.tab(browser());
      const readings = () => {
        const parts = new Map(place.service().study.progressOf(program.id)?.parts.map(({ reference, value }) => [reference, value]));
        return sections.map((section) => parts.get(section) ?? { status: "pending" });
      };
      for (const each of done) tab.record(hamilton, each);
      await saved(tab);
      const asItWas = readings();
      assert.deepEqual(asItWas.map(({ status }) => status), statuses);
      const event: SessionEvent = { type: "mark", closed: "whole" };
      const before = sessionOf(hamilton, tab.view.studies);
      const chapters = tab.unreadChaptersOf(hamilton);
      tab.record(hamilton, event);
      const after = sessionOf(hamilton, tab.view.studies);
      await saved(tab);
      assert.deepEqual(readings().map(({ status }) => status), ["read", "read", "read"]);
      for (const back of wayBack({ event, before, after, chapters }, after)) tab.record(hamilton, back);
      await saved(tab);
      assert.deepEqual(readings(), asItWas);
      for (const { view } of [tab, await place.tab(browser())]) {
        const { closed, place: at, written } = sessionOf(hamilton, view.studies);
        assert.deepEqual([closed, at, written], [before.closed, before.place, before.written]);
      }
    }
  });

  it("leaves a chapter that nobody opened out of what is read in part, when one goes from it to another one", async (t) => {
    const hamilton = stepsOf(programs).find(({ activity }) => activity === "variational.hamilton-principle");
    assert.ok(hamilton?.reading?.kind === "book");
    const [first] = hamilton.reading.sections;
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    const event: SessionEvent = { type: "mark", closed: "whole" };
    const before = sessionOf(hamilton, tab.view.studies);
    const chapters = tab.unreadChaptersOf(hamilton);
    tab.record(hamilton, event);
    const after = sessionOf(hamilton, tab.view.studies);
    for (const back of wayBack({ event, before, after, chapters }, after)) tab.record(hamilton, back);
    tab.record(hamilton, { type: "go-to", place: placesOf(hamilton).at(-1) ?? "" });
    await saved(tab);
    assert.equal(tab.unreadChaptersOf(hamilton).find(({ reference }) => reference === first?.reference)?.status, "pending");
  });

  it("leaves read what a light reading had read before", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    assert.ok(atoms.reading?.kind === "book");
    const event: SessionEvent = { type: "mark", closed: "whole" };
    tab.record(atoms, event);
    // It is open again, and its chapter was read all the same.
    tab.record(atoms, { type: "start-again", chapters: [] });
    const before = sessionOf(atoms, tab.view.studies);
    const chapters = tab.unreadChaptersOf(atoms);
    tab.record(atoms, event);
    const after = sessionOf(atoms, tab.view.studies);
    for (const back of wayBack({ event, before, after, chapters }, after)) tab.record(atoms, back);
    await saved(tab);
    assert.deepEqual([progressOf(atoms, tab.view.studies), tab.unreadChaptersOf(atoms)], ["untouched", []]);
  });
});

describe("what the service says of everything", () => {
  it("finds the texts by their words, with what each one is about", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    tab.record(atoms, note(one, "La energía de enlace"));
    tab.record(phase, note(two, "Otra cosa"));
    await saved(tab);
    const reader = readerAt((path, init) => fetch(new URL(path, place.service().url), init));
    const found = await reader.texts({ words: "energia" });
    assert.ok(found.kind === "ok");
    assert.deepEqual(found.value.texts.map(({ value, owners }) => [value.text, owners]), [["La energía de enlace", [`activity:${atoms.activity}`]]]);
    const notes = await reader.texts({ kind: "note", limit: 1 });
    assert.ok(notes.kind === "ok" && notes.value.next !== null);
    const more = await reader.texts({ kind: "note", limit: 1, before: notes.value.next });
    assert.ok(more.kind === "ok");
    assert.deepEqual([notes.value.texts, more.value.texts].map((page) => page.map(({ value }) => value.text)), [["Otra cosa"], ["La energía de enlace"]]);
  });

  it("closes a phase by the same rule as the screens", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    const steps = program.stages[0]?.phases[0]?.steps ?? [];
    const agrees = async (): Promise<string[]> => {
      await saved(tab);
      const service = place.service().study.summary(0).programs.flatMap(({ closedPhases }) => closedPhases.map(({ reference }) => reference));
      assert.deepEqual(closedPhasesOf(program, tab.view.studies), service);
      return service;
    };
    // The optional one is left out, and that does not keep it open.
    assert.ok(steps.some(({ optional }) => optional));
    for (const step of steps.filter(({ optional }) => !optional)) tab.record(step, { type: "mark", closed: step === atoms ? "skipped" : "whole" });
    assert.deepEqual(await agrees(), []);
    tab.record(water, { type: "mark", closed: "halfway" });
    assert.deepEqual(await agrees(), []);
    tab.record(water, { type: "mark", closed: "whole" });
    assert.deepEqual(await agrees(), [keyOf(phase)]);
    const [first] = steps.filter(({ optional }) => !optional);
    assert.ok(first !== undefined);
    tab.record(first, { type: "start-again" });
    assert.deepEqual(await agrees(), []);
  });

  it("counts the same open doubts as this page, also those from before beginning again", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser());
    const [, second] = stepsOf(programs);
    assert.ok(second !== undefined);
    const doubt = (step: Step): SessionEvent => ({ type: "doubt", place: placesOf(step)[0] ?? "", text: "¿por qué?" });
    const counts = (seen: Tab): (number | undefined)[] => [notesOf([program], seen.view.studies).filter(({ isOpenDoubt }) => isOpenDoubt).length, place.service().study.summary(0).programs[0]?.openDoubts];
    for (const step of [atoms, second]) tab.record(step, doubt(step));
    // What is not a doubt does not count, before beginning again nor after.
    tab.record(water, { type: "write", about: `exercise:${water.exercise}`, text: "230 km" });
    await saved(tab);
    assert.deepEqual(counts(tab), [2, 2]);
    for (const subject of [atoms, water]) tab.record(subject, { type: "start-again" });
    await saved(tab);
    for (const seen of [tab, await place.tab(browser())]) assert.deepEqual(counts(seen), [2, 2]);
    // The text still says that it is from before.
    assert.deepEqual(notesOf([program], tab.view.studies).map(({ kind }) => kind).sort(), ["doubt", "earlier", "earlier"]);
    // Written again, it is one more.
    tab.record(atoms, doubt(atoms));
    await saved(tab);
    assert.deepEqual(counts(tab), [3, 3]);
  });

  it("tells what was marked at once from what was finished one by one, by what is recorded", async (t) => {
    const place = await desk(t, programs);
    const tab = await place.tab(browser(), { now: () => clock });
    let clock = Date.now() - 100_000;
    const steps = stepsOf(programs).slice(0, 12);
    for (const step of steps.slice(0, 10)) tab.record(step, { type: "mark", closed: "whole" });
    clock += 60_000;
    tab.record(steps[10] ?? atoms, { type: "mark", closed: "whole" });
    clock += 5_000;
    tab.record(steps[11] ?? atoms, { type: "mark", closed: "whole" });
    await saved(tab);
    const [summary] = place.service().study.summary(0).programs;
    const { single, atOnce } = apart(summary?.done ?? []);
    assert.deepEqual([single.map(({ reference }) => reference), atOnce], [steps.slice(10).reverse().map((step) => `activity:${step.activity}`), 10]);
  });
});
