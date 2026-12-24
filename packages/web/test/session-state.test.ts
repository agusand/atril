import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { isDone, piecesOf, wasOpened, type Act } from "../src/study/acts.ts";
import { addressOf, locate } from "../src/study/address.ts";
import { stepsOf } from "../src/study/route.ts";
import { advance, placesOf, startSession, type SessionEvent, type SessionState } from "../src/study/session-state.ts";
import { advanceStudies, nextStep, progressOf, sessionOf, type Studies } from "../src/study/studies.ts";
import type { Program, StudySession } from "../src/study/study-session.ts";
import { contentOf, get, sessionsOf } from "./repository.ts";

const id = "variational.hamilton-principle";
const free = `prompt:${id}/free-particle`;
const force = `prompt:${id}/any-force`;
const tell = `prompt:${id}/say-it`;

let programs: Program[];
let sessions: ReadonlyMap<string, StudySession>;
let session: StudySession;
before(async () => {
  const built = sessionsOf(await contentOf("content"));
  programs = built.programs;
  sessions = new Map([...built.sessions].filter(([activity]) => activity.startsWith("variational.")));
  session = get(sessions, id);
});

const after = (...events: readonly SessionEvent[]): SessionState =>
  events.reduce((state, event, i) => advance(session, state, event, i + 1), startSession(session));
const page = (number: number): string => placesOf(session)[number - 34] ?? "";

describe("a study session", () => {
  it("starts with nothing written, nothing revealed and the first page", () => {
    const state = after();
    assert.deepEqual([state.place, state.written, state.opened, state.judgement, state.closed], [page(34), {}, [], null, null]);
  });

  it("confirms an attempt only when there is one, on the screen or on paper, and lets it be changed", () => {
    assert.deepEqual(after({ type: "write", about: free, text: " \n" }), after());
    assert.deepEqual(after({ type: "confirm", about: free }).confirmed, []);
    const confirmed = after({ type: "write", about: free, text: " la uniforme " }, { type: "confirm", about: free });
    assert.deepEqual([confirmed.written[free], confirmed.confirmed], ["la uniforme", [free]]);
    assert.equal(confirmed.writtenAt[free], 2);
    assert.equal(after({ type: "write", about: free, text: "la uniforme" }, { type: "confirm", about: free }).writtenAt[free], 1);
    assert.equal(advance(session, confirmed, { type: "write", about: free, text: "otra" }), confirmed);
    assert.deepEqual(advance(session, confirmed, { type: "revise", about: free }).confirmed, []);
    const onPaper = after({ type: "confirm", about: force, onPaper: true });
    assert.deepEqual([onPaper.confirmed, onPaper.written], [[force], {}]);
  });

  it("keeps each text with its question, and one for each", () => {
    const state = after({ type: "write", about: free, text: "a" }, { type: "write", about: tell, text: "b" }, { type: "write", about: tell, text: "c" });
    assert.deepEqual(state.written, { [free]: "a", [tell]: "c" });
    assert.deepEqual(advance(session, state, { type: "write", about: tell, text: "" }).written, { [free]: "a" });
  });

  it("shows the action of a figure after an attempt, or when asked, and remembers what was tried since", () => {
    const bent = { system: "free", duration: 1.6, bends: [0.4, 0] } as const;
    const move = (duration = 1.6): SessionEvent => ({ type: "move-figure", about: free, experiment: { ...bent, duration } });
    assert.equal(after(move()).figures[free]?.tried.free, null);
    assert.deepEqual(after(move(), { type: "unveil", about: free }).figures[free]?.tried.free, { from: 1.6, to: 1.6 });
    const tried = after({ type: "write", about: free, text: "a" }, { type: "confirm", about: free }, move(), move(2.5));
    assert.deepEqual(tried.figures[free]?.tried, { free: { from: 1.6, to: 2.5 }, oscillator: null });
    assert.deepEqual(tried.figures[force], after().figures[force]);
    assert.equal(tried.figures[force]?.experiment.system, "oscillator");
  });

  it("goes only to places of its reading", () => {
    assert.equal(after({ type: "go-to", place: page(40) }).place, page(40));
    assert.equal(after({ type: "go-to", place: "nowhere" }).place, page(34));
  });

  it("keeps one doubt for each place, in the order of the reading, and forgets an empty one", () => {
    const state = after({ type: "doubt", place: page(41), text: "x" }, { type: "doubt", place: page(36), text: "y" }, { type: "doubt", place: page(41), text: "z" });
    assert.deepEqual(state.doubts, [{ place: page(36), text: "y", at: 2 }, { place: page(41), text: "z", at: 3 }]);
    assert.deepEqual(advance(session, state, { type: "doubt", place: page(36), text: " " }).doubts, [{ place: page(41), text: "z", at: 3 }]);
    assert.deepEqual(after({ type: "doubt", place: "nowhere", text: "x" }).doubts, []);
  });

  it("opens an explanation only when asked, and each one by itself", () => {
    const state = after({ type: "write", about: free, text: "a" }, { type: "confirm", about: free }, { type: "go-to", place: page(45) }, { type: "spoke", about: tell });
    assert.deepEqual(state.opened, []);
    assert.deepEqual(after({ type: "open", about: free }, { type: "open", about: free }).opened, [free]);
  });

  it("keeps read and understood apart, and says it is closed until something changes", () => {
    const read = after({ type: "go-to", place: page(45) }, { type: "close" });
    assert.deepEqual([read.judgement, read.closed], [null, "whole"]);
    assert.equal(after({ type: "go-to", place: page(37) }, { type: "close" }).closed, "halfway");
    const judged = after({ type: "judge", judgement: "understood" });
    assert.deepEqual([judged.place, judged.judgement], [page(34), "understood"]);
    assert.equal(advance(session, judged, { type: "judge", judgement: "understood" }).judgement, null);
    assert.equal(advance(session, read, { type: "reopen" }).closed, null);
    assert.equal(advance(session, read, { type: "go-to", place: page(44) }).closed, null);
  });

  it("starts again without losing what was written: it goes with what was written before", () => {
    const state = after({ type: "write", about: free, text: "a" }, { type: "doubt", place: page(36), text: "b" }, { type: "judge", judgement: "review" }, { type: "start-again" });
    const { earlier, ...rest } = state;
    const { earlier: _none, ...fresh } = startSession(session);
    assert.deepEqual(rest, fresh);
    assert.deepEqual(earlier, [{ about: free, text: "a", at: 1 }, { about: page(36), text: "b", at: 2 }].map((text) => ({ ...text, utcOffset: null, askedAs: [] })));
    const again = [{ type: "write", about: free, text: "c" }, { type: "start-again" }] as const;
    assert.deepEqual(again.reduce((now, event) => advance(session, now, event, 9), state).earlier.map(({ text }) => text), ["a", "b", "c"]);
    // The text of another device can be later than the one that this browser goes on with.
    const written = after({ type: "write", about: free, text: "mine" });
    const both = { ...written, writtenAt: { [free]: 3 }, others: [{ id: "x", about: free, text: "later", at: 5, utcOffset: null, askedAs: [], isDoubt: false }] };
    assert.deepEqual(advance(session, both, { type: "start-again" }, 9).earlier.map(({ at }) => at), [3, 5]);
  });

  it("says when each act gave what it is for", () => {
    const whole: readonly Act[] = ["retomar", "intentar", "leer", "reconstruir", "comparar", "terminar"];
    const done = (state: SessionState): Act[] => whole.filter((act) => isDone(session, state, act));
    assert.deepEqual(done(after()), []);
    const recalled = session.prompts.recall.map(({ reference }): SessionEvent => ({ type: "recall", about: reference, answer: "yes" }));
    assert.deepEqual(done(after(...recalled.slice(1))), []);
    assert.deepEqual(done(after(...recalled)), ["retomar"]);
    assert.deepEqual(done(after({ type: "confirm", about: free, onPaper: true })), []);
    assert.deepEqual(done(after({ type: "confirm", about: free, onPaper: true }, { type: "confirm", about: force, onPaper: true })), ["intentar"]);
    assert.deepEqual(done(after({ type: "go-to", place: page(45) })), ["leer"]);
    assert.deepEqual(done(after({ type: "spoke", about: tell })), ["reconstruir"]);
    assert.deepEqual(done(after({ type: "write", about: tell, text: "algo" })), ["reconstruir"]);
    // What one tried before reading and what one rebuilt at the end; the rest is there for whoever wants it.
    assert.deepEqual(done(after({ type: "open", about: free })), []);
    assert.deepEqual(done(after({ type: "open", about: "debrief" })), []);
    assert.deepEqual(done(after({ type: "open", about: free }, { type: "open", about: tell })), ["comparar"]);
    // The door of the questions for later is not an answer to compare with.
    assert.deepEqual(done(after({ type: "open", about: "evaluation:variational.unit-retention" })), []);
    assert.deepEqual(done(after({ type: "close" })), ["terminar"]);
  });

  it("says which parts of the comparison were opened", () => {
    const opened = (state: SessionState) => piecesOf(session).filter((piece) => wasOpened(session, state, piece));
    assert.deepEqual(piecesOf(session), ["attempts", "guides", "closing", "debrief"]);
    assert.deepEqual(opened(after()), []);
    assert.deepEqual(opened(after({ type: "open", about: force }, { type: "open", about: "debrief" })), ["attempts", "debrief"]);
  });

  it("without a reading has no place", () => {
    const closing = get(sessions, "variational.unit-closing");
    assert.deepEqual([startSession(closing).place, placesOf(closing)], [null, []]);
  });
});

describe("the studies of a program", () => {
  const euler = "variational.euler-equation";
  const write = { type: "write", about: free, text: "a" } as const;
  const run = (...steps: readonly [string, SessionEvent][]): Studies =>
    steps.reduce<Studies>((studies, [activity, event]) => advanceStudies(get(sessions, activity), studies, event), {});

  it("keep what was done in a step while another one is open", () => {
    // Stopping before the end of the reading leaves it open.
    assert.equal(progressOf(session, run([id, { type: "go-to", place: page(37) }], [id, { type: "close" }])), "started");
    const studies = run([id, write], [euler, { type: "go-to", place: placesOf(get(sessions, euler))[3] ?? "" }]);
    assert.equal(sessionOf(session, studies).written[free], "a");
    assert.equal(sessionOf(get(sessions, euler), studies).written[free], undefined);
  });

  it("start only with something done, and starting one again leaves the others", () => {
    assert.equal(progressOf(session, {}), "untouched");
    assert.equal(progressOf(session, run([id, { type: "enter", act: "leer" }])), "untouched");
    assert.equal(progressOf(session, run([id, write])), "started");
    assert.equal(progressOf(session, run([id, write], [id, { type: "go-to", place: page(45) }], [id, { type: "close" }])), "closed");
    // Stopping before the end of the reading leaves it open.
    assert.equal(progressOf(session, run([id, { type: "go-to", place: page(37) }], [id, { type: "close" }])), "started");
    const studies = run([id, write], [euler, { type: "judge", judgement: "review" }], [euler, { type: "start-again" }]);
    assert.deepEqual([progressOf(session, studies), progressOf(get(sessions, euler), studies)], ["started", "untouched"]);
  });
});

it("one goes on where one was last, or with the next step after closing it", () => {
  const steps = [...sessions.values()];
  const first = steps[0]?.activity ?? "";
  assert.deepEqual(nextStep(steps, {}, null), { step: get(sessions, first), started: false });
  assert.deepEqual(nextStep(steps, {}, id), { step: session, started: true });
  const finish = (step: StudySession, studies: Studies): Studies =>
    ([{ type: "go-to", place: placesOf(step).at(-1) ?? "" }, { type: "close" }] as const).reduce((now, event) => advanceStudies(step, now, event), studies);
  const closed = finish(session, {});
  const after = get(sessions, "variational.goldstein-constraints");
  assert.deepEqual(nextStep(steps, closed, id), { step: after, started: false });
  assert.deepEqual(nextStep(steps, advanceStudies(after, closed, { type: "judge", judgement: "review" }), id), { step: after, started: true });
  const last = get(sessions, "variational.unit-closing");
  assert.deepEqual(nextStep(steps, finish(last, {}), last.activity), { step: get(sessions, first), started: false });
  const all = steps.reduce<Studies>((studies, step) => finish(step, studies), {});
  assert.equal(nextStep(steps, all, last.activity), null);
});

describe("addresses", () => {
  it("name the step and the act, and go back to the act where the person was", () => {
    assert.equal(addressOf(session, "leer"), `/estudio/${id}/leer`);
    const step = stepsOf(programs).find(({ activity }) => activity === id);
    assert.deepEqual(locate(programs, `/estudio/${id}/leer/`), { step, act: "leer" });
    assert.deepEqual(locate(programs, `/estudio/${id}`), { step, act: null });
    assert.deepEqual(locate(programs, `/estudio/${id}/conversar`), { step, act: null });
    for (const path of ["/", "/estudio/nobody/leer", "/otra"]) assert.equal(locate(programs, path), null);
  });
});
