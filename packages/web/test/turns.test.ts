import assert from "node:assert/strict";
import { beforeEach, describe, it } from "node:test";
import type { Entry } from "../src/saving/outbox.ts";
import type { Fact } from "../src/saving/records.ts";
import { isBadMoment, Turns } from "../src/saving/turns.ts";
import { openingView, savingOf, type Circumstances, type Saving } from "../src/saving/view.ts";

const START = 1_798_000_000_000;
let now: number;
let turns: Turns;
beforeEach(() => {
  now = START;
  turns = new Turns({ writing: 1200, turning: 800, between: [2000, 5000, 30_000], checking: 60_000 }, () => now);
});

const text = (writing: string): Fact => ({ field: "writing", reference: "prompt:a/b", writing, value: { kind: "answer", text: "a" } });
const step = (status: "in-progress" | "completed"): Fact => ({ field: "activity", reference: "activity:a", value: { status } });
const entry = (order: number, fact: Fact, problem: string | null = null): Entry => ({
  id: `${String(START + order).padStart(15, "0")}-${order}`, changeId: String(order), occurredAt: START + order, contentFingerprint: null, fact, base: null, basedOn: null, wasSent: false, problem,
});

describe("the turns to send", () => {
  it("wait for the next letter, but not for ever while one goes on writing", () => {
    const written = entry(0, text("w"));
    turns.made(written, now);
    assert.deepEqual([turns.next([written]), turns.wait([written])], [undefined, 1200]);
    now += 9500;
    turns.made(written, now);
    assert.equal(turns.wait([written]), 500);
    now += 500;
    assert.equal(turns.next([written]), written);
  });

  it("go in order for the same thing, and what waits behind another does not count for how long to wait", () => {
    const [refused, behind, other] = [entry(1, step("in-progress")), entry(2, step("completed")), entry(3, text("w"))];
    assert.equal(turns.refused(refused, "implausible-time", [refused, behind]), true);
    const held = { ...refused, problem: "implausible-time" };
    assert.deepEqual([turns.next([held, behind]), turns.wait([held, behind]), turns.next([held, behind, other])], [undefined, 30_000, other]);
    // One refused for good never goes by itself, and makes nobody wait.
    assert.equal(turns.next([{ ...refused, problem: "invalid-request" }, behind]), behind);
    assert.equal(turns.wait([{ ...refused, problem: "invalid-request" }]), null);
  });

  it("all wait when the refusal speaks of the service, until the person asks", () => {
    const queue = [entry(1, text("a")), entry(2, text("b"))] as const;
    assert.equal(turns.refused(queue[0], "read-only", queue), false);
    assert.deepEqual([turns.next(queue), turns.wait(queue)], [undefined, 30_000]);
    turns.hurry();
    assert.equal(turns.next(queue), queue[0]);
  });

  it("are further apart with each failure, and after some it is something to tell", () => {
    const queue = [entry(1, text("a"))];
    const waits = Array.from({ length: 5 }, () => {
      turns.failed();
      return [turns.wait(queue), turns.isTooMuch];
    });
    assert.deepEqual(waits, [[2000, false], [5000, false], [30_000, false], [30_000, false], [30_000, true]]);
    turns.attended();
    assert.deepEqual([turns.wait(queue), turns.isFailing], [0, false]);
  });

  it("tell a bad moment of the service from a refusal", () => {
    assert.deepEqual(([[503, "locked"], [500, "internal"], [503, "read-only"], [422, "implausible-time"], [400, "invalid-request"]] as const).map(([status, code]) => isBadMoment(status, code)),
      [true, true, false, false, false]);
  });
});

it("says what is true of the saving: never saved while something can be missing, and attention only when there is something to do", () => {
  const { waiting: none, isShelfFull, isShelfSilent, isBroken } = openingView;
  const calm: Circumstances = { waiting: none, isShelfFull, isShelfSilent, isBroken, isAlone: false, isLost: false, isFailing: false, isRecovering: false };
  const waiting = [{ id: "1", activity: null, about: "", text: null, problem: null }];
  const cases: readonly [Partial<Circumstances>, Saving][] = [
    [{}, "saved"], [{ isAlone: true, isBroken: true }, "none"], [{ isRecovering: true }, "saving"], [{ waiting }, "saving"], [{ waiting, isLost: true, isFailing: true }, "offline"],
    [{ waiting, isShelfFull: true }, "saving"], [{ waiting, isShelfFull: true, isFailing: true, isLost: true }, "attention"], [{ isShelfSilent: true, isRecovering: true }, "attention"],
    [{ waiting, isBroken: true }, "attention"], [{ waiting: [{ id: "1", activity: null, about: "", text: null, problem: "read-only" }] }, "attention"],
  ];
  assert.deepEqual(cases.map(([change]) => savingOf({ ...calm, ...change })), cases.map(([, saving]) => saving));
});
