import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { buildSession } from "../build/build-session.ts";
import { hamiltonPrinciple } from "../build/plans/hamilton-principle.ts";
import { actAt, actPath, acts, advance, isDone, sectionAt, startSession, type SessionEvent, type SessionState } from "../src/study/session-state.ts";
import type { StudySession } from "../src/study/study-session.ts";
import { repositoryContent } from "./hamilton.ts";

let session: StudySession;
before(async () => { session = buildSession(await repositoryContent(), hamiltonPrinciple); });

const after = (...events: readonly SessionEvent[]): SessionState =>
  events.reduce((state, event) => advance(session, state, event), startSession(session));
const done = (state: SessionState) => acts.filter((act) => isDone(session, state, act));

describe("a study session", () => {
  it("starts with nothing done, nothing revealed and the first page", () => {
    const state = after();
    assert.deepEqual(done(state), []);
    assert.deepEqual([state.page, state.measuring, state.opened.length, state.judgement, state.closed], [34, false, 0, null, false]);
  });

  it("commits a prediction only when there is one, and lets it be changed", () => {
    assert.equal(after({ type: "write-prediction", text: "  \n" }, { type: "commit-prediction" }).prediction.committed, false);
    assert.equal(after({ type: "write-prediction", text: " \n" }).prediction.text, "");
    const committed = after({ type: "write-prediction", text: " la uniforme " }, { type: "commit-prediction" });
    assert.deepEqual(committed.prediction, { text: "la uniforme", committed: true });
    assert.equal(committed.measuring, true);
    assert.deepEqual(advance(session, committed, { type: "write-prediction", text: "otra" }), committed);
    const revised = advance(session, committed, { type: "revise-prediction" });
    assert.deepEqual(revised.prediction, { text: "la uniforme", committed: false });
  });

  it("measures without a prediction when the person asks for it", () => {
    const state = after({ type: "measure-anyway" });
    assert.deepEqual([state.measuring, state.prediction.committed], [true, false]);
  });

  it("keeps the page inside the reading, and finishes it on the last one", () => {
    assert.equal(after({ type: "turn-to", page: 33 }).page, 34);
    assert.equal(after({ type: "turn-to", page: 60 }).page, 45);
    assert.equal(after({ type: "turn-to", page: Number.NaN }).page, 34);
    assert.deepEqual(done(after({ type: "turn-to", page: 44 })), []);
    assert.deepEqual(done(after({ type: "turn-to", page: 45 })), ["leer"]);
  });

  it("keeps read and understood apart", () => {
    const read = after({ type: "turn-to", page: 45 });
    assert.equal(read.judgement, null);
    const judged = after({ type: "judge", judgement: "understood" });
    assert.deepEqual([judged.page, judged.judgement, isDone(session, judged, "leer")], [34, "understood", false]);
    assert.equal(advance(session, judged, { type: "judge", judgement: "understood" }).judgement, null);
    assert.equal(advance(session, judged, { type: "judge", judgement: "review" }).judgement, "review");
  });

  it("opens an explanation only when asked, and each answer by itself", () => {
    const everythingElse = after(
      { type: "write-prediction", text: "x" }, { type: "commit-prediction" }, { type: "turn-to", page: 45 },
      { type: "write-explanation", text: "y" }, { type: "finish-speaking" }, { type: "judge", judgement: "review" }, { type: "close" },
    );
    assert.deepEqual(everythingElse.opened, []);
    const opened = after({ type: "open", fold: "answer-1" }, { type: "open", fold: "answer-1" });
    assert.deepEqual(opened.opened, ["answer-1"]);
    assert.deepEqual(advance(session, opened, { type: "open", fold: "prediction" }).opened, ["answer-1", "prediction"]);
    assert.deepEqual(done(opened), ["comparar"]);
  });

  it("recalls each question by itself, and an answer can be taken back", () => {
    const first = after({ type: "recall", question: 0, answer: "no" }, { type: "recall", question: 1, answer: "yes" });
    assert.deepEqual(first.recalled, ["no", "yes", null]);
    assert.deepEqual(done(first), []);
    const all = advance(session, first, { type: "recall", question: 2, answer: "yes" });
    assert.deepEqual(done(all), ["retomar"]);
    assert.deepEqual(advance(session, all, { type: "recall", question: 0, answer: null }).recalled, [null, "yes", "yes"]);
    assert.equal(advance(session, all, { type: "recall", question: 7, answer: "yes" }), all);
  });

  it("counts an explanation said aloud as much as a written one", () => {
    assert.deepEqual(done(after({ type: "finish-speaking" })), ["explicar"]);
    assert.deepEqual(done(after({ type: "write-explanation", text: "una frase" })), ["explicar"]);
    assert.deepEqual(done(after({ type: "write-explanation", text: "  " })), []);
  });

  it("keeps one note for each page, in the order of the book, and forgets an empty one", () => {
    const written = after(
      { type: "write-note", page: 41, text: "¿Por qué estacionario?" }, { type: "write-note", page: 36, text: "No veo el signo" },
      { type: "write-note", page: 41, text: "¿Por qué no mínimo?" },
    );
    assert.deepEqual(written.notes, [{ page: 36, text: "No veo el signo" }, { page: 41, text: "¿Por qué no mínimo?" }]);
    assert.equal(written.page, 34);
    assert.deepEqual(advance(session, written, { type: "write-note", page: 36, text: "  " }).notes, [{ page: 41, text: "¿Por qué no mínimo?" }]);
    assert.deepEqual(after({ type: "write-note", page: 99, text: "x" }).notes, []);
  });

  it("closes where the person stopped, keeps everything, and opens again on the same page", () => {
    const closed = after(
      { type: "write-prediction", text: "la uniforme" }, { type: "commit-prediction" }, { type: "turn-to", page: 40 },
      { type: "write-note", page: 40, text: "duda" }, { type: "write-explanation", text: "y" }, { type: "close" },
    );
    assert.deepEqual([closed.closed, closed.page, isDone(session, closed, "terminar")], [true, 40, true]);
    assert.deepEqual([closed.prediction.text, closed.notes.length, closed.explanation], ["la uniforme", 1, "y"]);
    const again = advance(session, closed, { type: "reopen" });
    assert.deepEqual(again, { ...closed, closed: false });
    assert.equal(advance(session, closed, { type: "turn-to", page: 41 }).closed, false);
  });

  it("starts again from nothing only when asked", () => {
    const used = after({ type: "write-explanation", text: "y" }, { type: "write-note", page: 40, text: "duda" }, { type: "close" });
    assert.deepEqual(advance(session, used, { type: "start-again" }), startSession(session));
  });

  it("remembers what was tried with a bent path, from the moment the action is shown", () => {
    const bent = { system: "free", duration: 1.6, bends: [0.4, 0] } as const;
    assert.equal(after({ type: "experiment", experiment: bent }).tried.free, null);
    assert.deepEqual(after({ type: "experiment", experiment: bent }, { type: "measure-anyway" }).tried.free, { from: 1.6, to: 1.6 });
    const more = after({ type: "measure-anyway" }, { type: "experiment", experiment: bent }, { type: "experiment", experiment: { ...bent, duration: 2.5 } });
    assert.deepEqual(more.tried, { free: { from: 1.6, to: 2.5 }, oscillator: null });
    assert.deepEqual(after({ type: "measure-anyway" }, { type: "experiment", experiment: { ...bent, bends: [0, 0] } }).tried.free, null);
    // The other point alone always raises the action, so it does not count as having looked.
    assert.deepEqual(after({ type: "measure-anyway" }, { type: "experiment", experiment: { ...bent, bends: [0, 0.4] } }).tried.free, null);
  });
});

it("a page where a section ends and another begins belongs to the one that begins", () => {
  assert.deepEqual([34, 35, 36, 43, 44, 45].map((page) => sectionAt(session, page)), [0, 0, 1, 1, 2, 2]);
});

it("every act has its own address, and an unknown one has none", () => {
  for (const act of acts) assert.equal(actAt(session.activity, actPath(session.activity, act)), act);
  assert.equal(actPath(session.activity, "leer"), "/estudio/variational.hamilton-principle/leer");
  assert.equal(actAt(session.activity, "/estudio/variational.hamilton-principle/leer/"), "leer");
  for (const path of ["/", "/estudio/variational.hamilton-principle", "/estudio/other/leer", "/estudio/variational.hamilton-principle/nada"]) {
    assert.equal(actAt(session.activity, path), null);
  }
});
