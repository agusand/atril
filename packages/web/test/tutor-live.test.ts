import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { AnswerEvent, ConversationMessage } from "server/protocol";
import { begin, follow, questionIn, standingOf, type Outgoing } from "../src/tutor/live.ts";

const asked: Outgoing = { id: "1", conversation: "c", program: "p", about: "activity:a", title: "A", text: "¿Por qué?", after: null };
const said = (by: "person" | "tutor", message: string, text: string): ConversationMessage => {
  const written = { message, about: "activity:a", title: "A", occurredAt: 1, utcOffset: null, text };
  return by === "person" ? { by, ...written } : { by, ...written, answers: "q", ending: "complete", attempts: [], model: "m" };
};

describe("an answer while it arrives", () => {
  it("goes from being sent to being written, and never back", () => {
    const events: Exclude<AnswerEvent, { kind: "ended" }>[] = [
      { kind: "sent", parts: [], addedByClaude: "x" }, { kind: "starting" }, { kind: "thinking" }, { kind: "text", text: "Uno " }, { kind: "attempt", what: "abrir algo" }, { kind: "thinking" }, { kind: "text", text: "dos" },
    ];
    const seen = [begin(asked)];
    for (const event of events) seen.push(follow(seen.at(-1) ?? begin(asked), event));
    assert.deepEqual(seen.map(({ phase }) => phase), ["sending", "accepted", "starting", "thinking", "writing", "writing", "writing", "writing"]);
    assert.deepEqual([seen.at(-1)?.text, seen.at(-1)?.attempts, seen.at(-1)?.sent?.addedByClaude], ["Uno dos", ["abrir algo"], "x"]);
  });

  it("is found in its conversation by what was asked after what was there", () => {
    const old = said("person", "1", asked.text);
    assert.equal(questionIn([old], { ...asked, after: "1" }), undefined);
    const again = said("person", "3", asked.text);
    const messages = [old, said("tutor", "2", "Porque sí"), again, said("tutor", "4", "Porque no")];
    assert.equal(questionIn(messages, { ...asked, after: "2" }), again);
    assert.equal(questionIn(messages, { ...asked, after: "2", text: "otra" }), undefined);
    assert.equal(questionIn(messages, asked), old);
  });
});

describe("whether one can ask", () => {
  const state = { status: "off", problem: { code: "x", message: "x" }, canAsk: true, answering: null } as const;
  const off = (code: string, canAsk = true) => standingOf("here", { ...state, canAsk, problem: { code, message: "x" } });
  it("depends on whether asking can work", () => {
    assert.deepEqual([standingOf("asking", null), standingOf("none", null), standingOf("lost", null)], ["asking", "none", "lost"]);
    assert.deepEqual([standingOf("here", { ...state, status: "available", problem: null }), standingOf("here", { ...state, status: "starting", problem: null })], ["ready", "starting"]);
    // Only a question can say that the account works again.
    assert.deepEqual([off("signed-out"), off("no-quota")], ["doubtful", "doubtful"]);
    // Starting it again can be tried without a question.
    assert.deepEqual([off("not-installed"), off("could-not-start")], ["stopped", "stopped"]);
    assert.deepEqual([off("turned-off", false), off("unsafe", false)], ["off", "off"]);
  });
});
