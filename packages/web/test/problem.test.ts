import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import type { Content } from "academic-content";
import { renderBlock, renderInline } from "../build/markdown.ts";
import { placeOf } from "../src/study/address.ts";
import { problemOf, problemsEndedBy, problemsOf, stepsOf } from "../src/study/route.ts";
import { advance, startSession, type SessionEvent, type SessionState } from "../src/study/session-state.ts";
import { advanceStudies, keyOf, progressOf, sessionOf } from "../src/study/studies.ts";
import type { Problem, Program, WholeProblem } from "../src/study/study-session.ts";
import { contentOf, read, sessionsOf } from "./repository.ts";
import { browser, desk, until, type Desk } from "./study-service.ts";

/** The one that closes the first phase. */
const id = "physics.drinking-bird";
const reference = `exercise:${id}`;
let content: Content;
let programs: Program[];
let problems: ReadonlyMap<string, WholeProblem>;
let bird: Problem;
before(async () => {
  content = await contentOf("content");
  ({ programs, problems } = sessionsOf(content));
  const found = problemOf(programs, id);
  assert.ok(found !== null);
  bird = found;
});
const after = (...events: readonly SessionEvent[]): SessionState => events.reduce((state, event, i) => advance(bird, state, event, i + 1), startSession(bird));

describe("a problem on paper", () => {
  it("is built whole, with its text drawn", () => {
    // It has everything that a problem can have.
    const source = content.exercises.get("physics.water-cohesion");
    const whole = problems.get("physics.water-cohesion");
    assert.ok(source !== undefined && whole !== undefined);
    assert.deepEqual([whole.statement, whole.materials, whole.time], [renderBlock(source.statement ?? ""), (source.materials ?? []).map(renderInline), renderInline(source.time ?? "")]);
    assert.deepEqual([whole.clues, whole.hints], [(source.hints ?? []).map(renderBlock), source.hints?.length]);
    assert.deepEqual([whole.solution?.answer, whole.solution?.reasoning], [renderBlock(source.solution?.answer ?? ""), renderBlock(source.solution?.reasoning ?? "")]);
    assert.deepEqual([whole.criteria.length, whole.mistakes.length, whole.further?.answer], [source.criteria?.length, source.frequentMistakes?.length, renderBlock(source.further?.answer ?? "")]);
    assert.equal(whole.solution?.check.verified, false);
  });

  it("is known in the index only by what gives nothing away: every problem of a phase and of a session", () => {
    const sources = [...content.exercises.values()];
    assert.deepEqual([...problemsOf(programs), ...programs.flatMap(({ outside }) => outside.problems)].map(({ exercise }) => exercise).sort(), sources.map((each) => each.id).sort());
    const index = JSON.stringify(programs);
    for (const { hints = [], solution } of sources) {
      for (const text of [...hints, solution?.answer ?? ""].filter((each) => each !== "")) assert.ok(!index.includes(JSON.stringify(renderBlock(text)).slice(1, 60)));
    }
    const water = problems.get("physics.water-cohesion");
    assert.ok(water !== undefined && !read(water.statement).includes("11 °C"));
  });

  it("opens in its own address", () => {
    assert.deepEqual(placeOf(programs, [], `/problema/${id}`), { screen: "problem", problem: bird });
    assert.deepEqual(placeOf(programs, [], "/problema/nobody"), { screen: "home" });
  });

  it("opens its hints one by one, without passing the last one, and none of that says how it went", () => {
    const hint: SessionEvent = { type: "hint" };
    assert.deepEqual([after().hints, after(hint).hints, after(hint, hint).hints, after(hint, hint, hint, hint, hint).hints], [0, 1, 2, bird.hints]);
    const opened = after(hint, { type: "open", about: reference });
    assert.deepEqual([opened.opened, opened.judgement, opened.closed, opened.begun], [[reference], null, null, true]);
  });

  it("is done, left for later or pending again, whatever else was done, and how it went is something else", () => {
    const [done, later] = [{ type: "mark", closed: "whole" }, { type: "mark", closed: "halfway" }] as const;
    const states = [after(), after({ type: "write", about: reference, text: "230 km" }), after(done), after(later), after(done, { type: "start-again" })];
    assert.deepEqual(states.map((state) => progressOf(bird, { [keyOf(bird)]: state })), ["untouched", "started", "closed", "started", "untouched"]);
    assert.deepEqual([after(done).judgement, after(done, { type: "judge", judgement: "review" }).closed], [null, "whole"]);
  });

  it("waits in its place when the readings of its phase are marked at once, unless it was already done", () => {
    const [program] = programs;
    const steps = program?.stages[0]?.phases[0]?.steps ?? [];
    assert.ok(program !== undefined);
    assert.deepEqual([problemsEndedBy(program, {}, steps), problemsEndedBy(program, {}, steps.slice(1)), problemsEndedBy(program, {}, [])], [[bird], [], []]);
    assert.deepEqual(problemsEndedBy(program, advanceStudies(bird, {}, { type: "mark", closed: "whole" }), steps), []);
  });
});

const saved = (tab: Awaited<ReturnType<Desk["tab"]>>): Promise<void> => until("everything saved", () => tab.view.saving === "saved" && tab.view.waiting.length === 0);

describe("what is saved of a problem and of a light reading, with the real service", () => {
  it("is there in any device: the hints, what came out, how it went, that the solution was seen, and its state", async (t) => {
    const place = await desk(t, programs, { content: "content" });
    const tab = await place.tab(browser());
    for (const event of [{ type: "hint" }, { type: "write", about: reference, text: "Me dieron 230 km" }, { type: "hint" }, { type: "open", about: reference }, { type: "judge", judgement: "review" }] as const) tab.record(bird, event);
    await saved(tab);
    const recorded = () => place.service().study.studyOf(programs[0]?.id ?? "")?.problems.find((each) => each.reference === reference)?.value;
    assert.deepEqual(recorded(), { status: "in-progress" });
    tab.record(bird, { type: "mark", closed: "whole" });
    await saved(tab);
    assert.deepEqual(recorded(), { status: "done" });
    const other = sessionOf(bird, (await place.tab(browser())).view.studies);
    assert.deepEqual([other.hints, other.written[reference], other.judgement, other.seen, other.closed], [2, "Me dieron 230 km", "review", [reference], "whole"]);
    assert.deepEqual(place.service().study.writings(reference).map(({ value }) => value.kind), ["answer"]);
  });

  it("begins again without losing what was written, and can be left for later without having begun", async (t) => {
    const place = await desk(t, programs, { content: "content" });
    const tab = await place.tab(browser());
    tab.record(bird, { type: "mark", closed: "halfway" });
    await saved(tab);
    const history = () => place.service().study.history({ reference }).map((change) => (change.field === "problem" ? change.newValue?.status : change.field)).reverse();
    assert.deepEqual(history(), ["postponed"]);
    for (const event of [{ type: "hint" }, { type: "write", about: reference, text: "primera vez" }, { type: "start-again" }] as const) tab.record(bird, event);
    await saved(tab);
    // A text waits for the next letter, so it can arrive after the state that came later. Each one has its own time.
    assert.ok(history().includes("pending"));
    for (const view of [tab.view, (await place.tab(browser())).view]) {
      const { hints, written, earlier, closed } = sessionOf(bird, view.studies);
      assert.deepEqual([hints, written, earlier.map(({ text }) => text), closed], [0, {}, ["primera vez"], null]);
    }
  });

  it("keeps the texts of a problem written in two places at once, and calls by its name what waits", async (t) => {
    const place = await desk(t, programs, { content: "content" });
    const [one, two] = [await place.tab(browser()), await place.tab(browser())];
    one.record(bird, { type: "write", about: reference, text: "una" });
    two.record(bird, { type: "write", about: reference, text: "otra" });
    assert.deepEqual(two.view.waiting.map(({ activity }) => activity), Array(two.view.waiting.length).fill(keyOf(bird)));
    await saved(one);
    await saved(two);
    const { written, others } = sessionOf(bird, (await place.tab(browser())).view.studies);
    assert.deepEqual([written[reference], ...others.map(({ text }) => text)].sort(), ["otra", "una"]);
  });

  it("marks a reading as read, with its chapters and never as understood; as known, without them; and as pending, taking back what the mark said", async (t) => {
    const place = await desk(t, programs, { content: "content" });
    const tab = await place.tab(browser());
    const step = (name: string) => {
      const found = stepsOf(programs).find(({ activity }) => activity === name);
      assert.ok(found !== undefined);
      return found;
    };
    const [derivative, series] = [step("math.derivative"), step("math.series")];
    const progress = () => {
      const { activities = [], parts = [], concepts = [] } = place.service().study.progressOf(programs[0]?.id ?? "") ?? {};
      const some = (list: readonly { reference: string; value: { status: string } | null }[]) => list.flatMap(({ reference: about, value }) => (value === null ? [] : [[about.split(/[:/]/).at(-1), value.status]]));
      return { activities: some(activities), parts: some(parts), concepts: some(concepts) };
    };
    tab.record(derivative, { type: "mark", closed: "whole" });
    tab.record(series, { type: "mark", closed: "skipped" });
    await saved(tab);
    const chapters = content.activities.get("math.derivative")?.resources?.[0]?.parts ?? [];
    assert.deepEqual(progress(), { activities: [["math.derivative", "completed"], ["math.series", "skipped"]], parts: chapters.map((part) => [part, "read"]), concepts: [] });
    const elsewhere = (await place.tab(browser())).view.studies;
    assert.deepEqual([derivative, series].map((each) => progressOf(each, elsewhere)), ["closed", "skipped"]);
    for (const each of [derivative, series]) tab.record(each, { type: "start-again" });
    await saved(tab);
    assert.deepEqual(progress(), { activities: [["math.derivative", "pending"], ["math.series", "pending"]], parts: chapters.map((part) => [part, "pending"]), concepts: [] });
    assert.deepEqual([derivative, series].map((each) => progressOf(each, tab.view.studies)), ["untouched", "untouched"]);
  });

  it("goes back to where it was in an older study only what the study does not have", async (t) => {
    const place = await desk(t, programs, { content: "content" });
    const tab = await place.tab(browser());
    await place.stop();
    place.remember();
    await place.start();
    for (const event of [{ type: "hint" }, { type: "hint" }, { type: "write", about: reference, text: "antes" }, { type: "mark", closed: "whole" }] as const) tab.record(bird, event);
    await saved(tab);
    await place.stop();
    place.putBack();
    await place.start();
    await tab.wake();
    assert.deepEqual(tab.view.left.map(({ activity, text }) => [activity, text]), [[keyOf(bird), "antes"]]);
    await tab.bringBack();
    await saved(tab);
    const back = sessionOf(bird, (await place.tab(browser())).view.studies);
    assert.deepEqual([back.hints, back.written[reference], back.closed], [2, "antes", "whole"]);
  });
});
