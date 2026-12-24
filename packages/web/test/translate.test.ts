import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import { apply, nothingRecorded, type Fact, type Records } from "../src/saving/records.ts";
import { deskOf, factsOf, sessionFrom } from "../src/saving/translate.ts";
import { advance, type SessionEvent } from "../src/study/session-state.ts";
import type { StudySession } from "../src/study/study-session.ts";
import { contentOf, get, sessionsOf } from "./repository.ts";

let sessions: ReadonlyMap<string, StudySession>;
before(async () => { ({ sessions } = sessionsOf(await contentOf("content"))); });

/** What there is recorded after something that the person did, and what it was. */
function after(session: StudySession, records: Records, event: SessionEvent, at: number): { records: Records; facts: Fact[] } {
  const state = sessionFrom(session, records, null);
  const facts = factsOf(session, event, state, advance(session, state, event, at), records, null, () => `text-${at}`);
  return { facts, records: facts.reduce((all, fact) => apply(all, { fact, occurredAt: at, changeId: `change-${at}` }), records) };
}

describe("a question of a text of ours", () => {
  it("has its answer and a doubt about it, which are two things", () => {
    const session = get(sessions, "variational.noether-theorem");
    const about = session.prompts.guide[0]?.reference ?? "";
    const answered = after(session, nothingRecorded, { type: "write", about, text: "la respuesta" }, 1);
    const doubted = after(session, answered.records, { type: "doubt", place: about, text: "la duda" }, 2);
    assert.deepEqual(doubted.facts.filter(({ field }) => field === "writing"), [{
      field: "writing", reference: `activity:${session.activity}`, writing: "text-2", value: { kind: "doubt", text: "la duda", resolved: false, place: { where: about } },
    }]);
    const state = sessionFrom(session, doubted.records, null);
    assert.deepEqual([state.written, state.doubts, state.others], [{ [about]: "la respuesta" }, [{ place: about, text: "la duda", at: 2 }], []]);
    // Of another version one knows of which of the two it is.
    const elsewhere = apply(doubted.records, { fact: { field: "writing", reference: `activity:${session.activity}`, writing: "x", value: { kind: "doubt", text: "vieja", resolved: false, place: { where: about } } }, occurredAt: 1, changeId: "x" });
    assert.deepEqual(sessionFrom(session, elsewhere, null).others, [{ id: "x", about, text: "vieja", at: 1, utcOffset: null, askedAs: [], isDoubt: true }]);
    // Each one goes on by itself, also for what this browser remembers.
    const edited = after(session, doubted.records, { type: "write", about, text: "otra respuesta" }, 3);
    assert.deepEqual(edited.facts.map((fact) => fact.field === "writing" && fact.writing), ["text-1"]);
    assert.deepEqual(Object.values(deskOf(session, state, doubted.records).chosen).sort(), ["text-1", "text-2"]);
  });
});

it("a browser still knows which text it was writing after confirming it with a space at the end", () => {
  const session = get(sessions, "variational.hamilton-principle");
  const about = session.prompts.try[0]?.reference ?? "";
  const written = after(session, nothingRecorded, { type: "write", about, text: "abc " }, 1);
  // As the keeper does: from the state on the screen, and not from what is recorded.
  const state = advance(session, sessionFrom(session, nothingRecorded, null), { type: "write", about, text: "abc " }, 1);
  const confirmed = advance(session, state, { type: "confirm", about }, 2);
  const facts = factsOf(session, { type: "confirm", about }, state, confirmed, written.records, null, () => "never");
  const records = facts.reduce((all, fact) => apply(all, { fact, occurredAt: 2, changeId: "change-2" }), written.records);
  assert.deepEqual(deskOf(session, confirmed, records).chosen, { [about]: "text-1" });
});
