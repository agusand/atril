import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { summaryAnswer } from "../src/protocol.ts";
import { changes, RECEIVED } from "./fixtures.ts";
import { plan, rope } from "./plan.ts";
import { files, send, text, undo, type Fields } from "./programs.ts";
import { failure, served, type Served } from "./served.ts";

const DAY = 24 * 60 * 60_000;
const at = (day: number) => ({ occurredAt: RECEIVED - day * DAY, utcOffset: -180 });
const status = (field: string, reference: string, value: string, day = 0): Fields => ({ field, reference, value: { status: value }, ...at(day) });
const outcome = (value: string, day = 0): Fields => ({ field: "session", reference: rope, detail: "outcome", value: { outcome: value }, ...at(day) });
const phase = "phase:career/what-a-force-does";
/** What is read in the first phase, in order. */
const steps = ["what-is-a-force", "growth-and-drag", "work-and-energy", "energy-as-a-theorem", "partial-derivatives", "potential-energy-and-fields"].map((id) => `activity:physics.${id}`);
const [force = "", growth = ""] = steps;

const summary = async ({ get }: Served, since = 0) => summaryAnswer.parse(await (await get(`/api/1/summary?since=${since}`)).json());
const career = async (service: Served, since = 0) => {
  const { programs: [program] } = await summary(service, since);
  assert.ok(program);
  return program;
};

describe("the summary of what was done", () => {
  it("says nothing but how much there is to read while nothing is recorded", async (t) => {
    const service = await served(t, plan);
    const { seq, contentFingerprint } = await summary(service);
    assert.deepEqual([seq, contentFingerprint], [0, service.service.study.content.fingerprint()]);
    const { books, ...rest } = await career(service);
    assert.deepEqual(rest, { id: "career", readings: { written: 6, completed: 0, skipped: 0 }, closedPhases: [], problems: [], openDoubts: 0, done: [] });
    assert.ok(books.length > 1 && books.every(({ completed, skipped, written }) => completed === 0 && skipped === 0 && written > 0));
    // Only what is read of it as the main work of a reading. A stage that is planned has no readings yet.
    assert.deepEqual(books[0], { edition: "edition:feynman-lectures-1/english", written: 3, completed: 0, skipped: 0 });
    assert.ok(!books.some(({ edition }) => edition.includes("griffiths")));
  });

  it("counts the readings of each book, and one that is skipped is not one that was done", async (t) => {
    const service = await served(t, plan);
    await send(service, 1, status("activity", force, "completed"), status("activity", growth, "skipped"), status("activity", String(steps[2]), "partially-completed"));
    const { readings, books } = await career(service);
    assert.deepEqual(readings, { written: 6, completed: 1, skipped: 1 });
    const [feynman, simmons] = ["feynman", "simmons"].map((name) => books.find(({ edition }) => edition.includes(name)));
    assert.deepEqual([feynman?.completed, feynman?.skipped, simmons?.completed, simmons?.skipped], [1, 0, 0, 1]);
    await undo(service, 4, 1);
    assert.equal((await career(service)).readings.completed, 0);
  });

  it("says that a phase is closed when all of it was read or skipped and its problem done, and since when", async (t) => {
    const service = await served(t, plan);
    await send(service, 1, ...steps.map((step, index) => status("activity", step, index === 1 ? "skipped" : "completed", 10 - index)));
    assert.deepEqual((await career(service)).closedPhases, []);
    await send(service, 7, status("problem", rope, "postponed", 3));
    assert.deepEqual((await career(service)).closedPhases, []);
    await send(service, 8, status("problem", rope, "done", 2));
    assert.deepEqual((await career(service)).closedPhases, [{ reference: phase, ...at(2) }]);
    await send(service, 9, status("activity", force, "pending", 1));
    assert.deepEqual((await career(service)).closedPhases, []);
    await send(service, 10, status("activity", force, "completed", 0));
    assert.deepEqual((await career(service)).closedPhases, [{ reference: phase, ...at(0) }]);
  });

  it("does not ask for what is optional to close a phase", async (t) => {
    const service = await served(t, { ...plan, "program.yaml": String(plan["program.yaml"]).replace("- activity: physics.what-is-a-force", "- { activity: physics.what-is-a-force, optional: true }") });
    await send(service, 1, ...steps.slice(1).map((step) => status("activity", step, "completed")), status("problem", rope, "done"));
    assert.equal((await career(service)).closedPhases.length, 1);
  });

  it("says how each problem is and, apart, how it went, only since it was begun again", async (t) => {
    const service = await served(t, plan);
    await send(service, 1, status("problem", rope, "done", 9), outcome("needs-review", 9));
    assert.deepEqual((await career(service)).problems, [{ reference: rope, status: "done", outcome: "needs-review", ...at(9) }]);
    await send(service, 3, status("problem", rope, "pending", 8), status("problem", rope, "done", 7));
    assert.deepEqual((await career(service)).problems, [{ reference: rope, status: "done", outcome: null, ...at(7) }]);
    await send(service, 5, outcome("understood", 6));
    assert.equal((await career(service)).problems[0]?.outcome, "understood");
  });

  it("counts the doubts that are open", async (t) => {
    const service = await served(t, plan);
    const doubt = (id: number, resolved: boolean, reference = force) => text(reference, id, { kind: "doubt", text: "a", resolved });
    await send(service, 1, doubt(1, false), doubt(2, true), doubt(3, false, rope), text(phase, 4, { kind: "note", text: "a" }));
    assert.equal((await career(service)).openDoubts, 2);
  });

  it("gives what was done since a date, the last first: readings, chapters and problems that are still so", async (t) => {
    const service = await served(t, plan);
    const chapter = "part:feynman-lectures-1/english/ch12";
    await send(service, 1, status("activity", force, "completed", 40), status("activity", growth, "completed", 9), status("reading", chapter, "read", 5), status("problem", rope, "done", 1),
      status("activity", String(steps[2]), "in-progress", 1), status("activity", String(steps[3]), "skipped", 1), status("activity", String(steps[4]), "completed", 1), status("activity", String(steps[4]), "pending", 0));
    const recent = [
      { field: "problem", reference: rope, ...at(1) }, { field: "reading", reference: chapter, ...at(5) }, { field: "activity", reference: growth, ...at(9) },
    ];
    assert.deepEqual((await career(service, at(28).occurredAt)).done, recent);
    assert.deepEqual((await career(service, at(9).occurredAt)).done, recent);
    assert.deepEqual((await career(service)).done, [...recent, { field: "activity", reference: force, ...at(40) }]);
  });

  it("keeps the date and the outcome of what has another identifier today", async (t) => {
    const service = await served(t, plan);
    await send(service, 1, status("problem", rope, "done", 9), outcome("understood", 9));
    const now = "exercise:physics.new-rope";
    service.write({
      "program.yaml": String(plan["program.yaml"]).replace("closing: physics.climbers-rope", "closing: physics.new-rope"), "climbers-rope.yaml": undefined,
      "new-rope.yaml": String(plan["climbers-rope.yaml"]).replace("id: physics.climbers-rope", "id: physics.new-rope"), "changes.yaml": changes({ from: rope, to: [[now, "full"]] }),
    });
    await service.service.study.content.refresh();
    const { problems, done } = await career(service);
    assert.deepEqual([problems, done], [[{ reference: now, status: "done", outcome: "understood", ...at(9) }], [{ field: "problem", reference: now, ...at(9) }]]);
  });

  it("has every program, and refuses a date that is not one", async (t) => {
    const service = await served(t, files);
    await send(service, 1, status("activity", "activity:physics.read", "completed"));
    assert.deepEqual((await summary(service)).programs.map(({ id, readings, books }) => [id, readings.completed, books]), [
      ["physics", 1, [{ edition: "edition:book/first", written: 1, completed: 1, skipped: 0 }]], ["software", 0, [{ edition: "edition:book/first", written: 1, completed: 0, skipped: 0 }]],
    ]);
    for (const query of ["", "?since=x", "?since=-1", "?since=1&other=1"]) await failure(await service.get(`/api/1/summary${query}`), 400, "invalid-request");
  });
});
