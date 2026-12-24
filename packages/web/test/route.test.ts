import assert from "node:assert/strict";
import { before, describe, it } from "node:test";
import type { Content } from "academic-content";
import { renderBlock, renderInline } from "../build/markdown.ts";
import { sayParts } from "../src/study/parts.ts";
import { booksInOrder, eventOfMark, MARKS, isLight, marksFor, phaseOf, problemsOf, stepsOf, stepsOfStage } from "../src/study/route.ts";
import { advanceStudies, sessionOf, type Studies } from "../src/study/studies.ts";
import type { Phase, Program, Stage, Step } from "../src/study/study-session.ts";
import { contentOf, get, sessionsOf, withActivity } from "./repository.ts";

const PROGRAM = "physics-mathematics";
let content: Content;
let program: Program;
let first: Stage;
let unit: Stage;
const step = (id: string, from = program): Step => get(new Map(stepsOf([from]).map((each) => [each.activity, each])), id);
before(async () => {
  content = await contentOf("content");
  const [built] = sessionsOf(content).programs;
  const [one, two] = built?.stages ?? [];
  assert.ok(built !== undefined && one !== undefined && two !== undefined);
  [program, first, unit] = [built, one, two];
});

describe("the route of a program", () => {
  it("has every stage of the content in its order, numbered among those of its kind, with what the content says of each", () => {
    const stages = content.programs.get(PROGRAM)?.route?.stages ?? [];
    assert.deepEqual(program.stages.map(({ id, title }) => [id, title]), stages.map(({ id, title }) => [id, title]));
    const count = (kind: string): number[] => program.stages.filter((stage) => stage.kind === kind).map(({ number }) => number);
    for (const kind of ["trunk", "destination", "branch"]) assert.deepEqual(count(kind), count(kind).map((_, i) => i + 1));
    assert.deepEqual(["trunk", "destination", "branch"].map((kind) => count(kind).length), [20, 7, 7]);
    const third = stages[2];
    assert.deepEqual([program.stages[2]?.about, program.stages[2]?.purpose, program.stages[2]?.why],
      [renderInline(third?.summary ?? ""), renderBlock(third?.purpose ?? ""), renderBlock(third?.whyHere ?? "")]);
  });

  it("says where each stage leads: to every one that asks for it, once", () => {
    const leads = new Map(program.stages.map(({ id, leadsTo }) => [id, leadsTo]));
    assert.deepEqual(leads.get("conformal-field-theory"), ["strings-and-d-branes", "holography"]);
    for (const { id, prerequisites = [] } of content.programs.get(PROGRAM)?.route?.stages ?? []) {
      for (const { target } of prerequisites.filter((each) => each.target.startsWith("stage:"))) assert.ok(leads.get(target.split("/")[1] ?? "")?.includes(id));
    }
  });

  it("has the phases with their readings in order and the problem that closes each one", () => {
    const [source] = content.programs.get(PROGRAM)?.route?.stages ?? [];
    assert.deepEqual(first.phases.map(({ id, title, outcome, steps, closing }) => [id, title, outcome, steps.map(({ activity }) => activity), closing]),
      (source?.phases ?? []).map(({ id, title, outcome = "", steps = [], closing = null }) => [id, title, renderInline(outcome), steps.map(({ activity }) => activity), closing]));
    const problems = problemsOf([program]);
    for (const { closing } of first.phases) assert.ok(problems.some(({ exercise }) => exercise === closing));
    // A stage whose steps have no phases is a single stretch without a name.
    assert.deepEqual(unit.phases.map(({ id, title, steps, closing }) => [id, title, steps.length, closing]), [[null, "", 8, null]]);
    assert.deepEqual(stepsOfStage(first).map(({ place }) => place.position), stepsOfStage(first).map((_, i) => i + 1));
    assert.equal(phaseOf(program, step("math.derivative"))?.id, "describing-motion");
  });

  it("says what one must know at the end of a phase, and of a reading only when it is opened", () => {
    const [source] = content.programs.get(PROGRAM)?.route?.stages ?? [];
    assert.deepEqual(first.phases.map(({ objectives }) => objectives), (source?.phases ?? []).map(({ objectives = [] }) => objectives.map(renderInline)));
    assert.ok(first.phases.every(({ objectives }) => objectives.length > 0));
    const asked = content.activities.get("math.derivative")?.objectives ?? [];
    const whole = sessionsOf(content).sessions.get("math.derivative");
    assert.deepEqual(whole?.reference.objectives, asked.map(renderInline));
    assert.ok(asked.length > 0 && !JSON.stringify(program).includes(JSON.stringify(renderInline(asked[0] ?? "")).slice(1, -1)));
  });

  it("calls each book as one says it, and tells apart those of the same author", () => {
    const names = new Map(program.stages.flatMap(({ works }) => works.map(({ book, short }) => [book, short] as const)));
    assert.deepEqual(["feynman-lectures-2_english", "olver-pdes_springer-2014", "lee-smooth-manifolds_second", "review-of-particle-physics_reviews-2026"].map((id) => names.get(id)), ["Feynman II", "Olver", "Lee, Introduction to Smooth Manifolds", "Particle Data Group"]);
    assert.equal(new Set(names.values()).size, names.size);
  });

  it("says of each reading what for, why there, and when it can be skipped", () => {
    const series = step("math.series");
    assert.deepEqual([series.lead, series.skipIf], [renderInline("Feynman va a sumar infinitas oscilaciones. ¿Cuándo está permitido?"), renderInline(content.activities.get("math.series")?.skipIf ?? "")]);
    const walk = step("physics.physics-and-other-sciences");
    assert.deepEqual([walk.optional, walk.note, walk.skipIf], [true, "Es un paseo, y nada de esta etapa depende de él.", ""]);
  });

  it("says when the reading changes of book, and when it goes back to one, also from a phase to the next", () => {
    const changes = booksInOrder(stepsOfStage(first)).filter(({ change }) => change !== null);
    assert.deepEqual(changes.slice(0, 5).map(({ step: { activity }, book, change }) => [activity, book?.title, change]), [
      ["physics.atoms-in-motion", "Lecciones de Física I", "new"], ["math.induction-and-sums", "Calculus I", "new"], ["physics.probability", "Lecciones de Física I", "back"],
      ["math.limits-and-continuity", "Calculus I", "back"], ["physics.motion", "Lecciones de Física I", "back"],
    ]);
  });

  it("of a stage that is only planned gives its works in order, with their chapters and what can be skipped", () => {
    const fields = program.stages.find(({ id }) => id === "fields-and-fourier");
    assert.deepEqual([fields?.phases, fields?.works.map(({ title, parts }) => [title, sayParts(parts)])], [[], [
      ["Cálculo Vectorial", "secciones 4.3 y 4.4, capítulos 7 y 8"], ["Introduction to Electrodynamics", "capítulos 1 a 3"], ["Introduction to PDEs", "capítulos 1 a 4"],
      ["Introduction to Electrodynamics", "capítulos 4 a 7"], ["The Feynman Lectures on Physics, Volume II", "capítulos 15 y 19"], ["Introduction to PDEs", "capítulos 6 y 7"],
    ]]);
    const olver = fields?.works[2];
    assert.deepEqual(olver?.remarks.map(({ kind, parts, note }) => [kind, sayParts(parts), note]), [["skippable", "capítulos 1 y 2", "Alcanza con una lectura rápida."]]);
    // Nobody confirmed the numbers of the first one; those of the second one were checked in its index.
    assert.deepEqual(fields?.works.slice(0, 2).map(({ isChecked }) => isChecked), [false, true]);
    const optics = program.stages.find(({ id }) => id === "electrodynamics-and-optics");
    assert.deepEqual(optics?.works.filter(({ isToConsult }) => isToConsult).map(({ title }) => title), ["Optics"]);
  });

  it("shows a phase that is only planned, without readings", () => {
    const source = content.programs.get(PROGRAM);
    assert.ok(source?.route !== undefined);
    const [stage] = source.route.stages;
    assert.ok(stage !== undefined);
    const route = { stages: [{ ...stage, phases: [...stage.phases ?? [], { id: "later", title: "Más adelante" }] }] };
    const [built] = sessionsOf({ ...content, programs: new Map([[PROGRAM, { ...source, route }]]) }).programs;
    const last: Phase | undefined = built?.stages[0]?.phases.at(-1);
    assert.deepEqual([last?.id, last?.steps, last?.closing], ["later", [], null]);
  });
});

describe("a light reading", () => {
  it("is one with a book and nothing to answer, and has a single moment", () => {
    assert.deepEqual(stepsOfStage(first).filter((each) => !isLight(each)), []);
    assert.deepEqual(stepsOfStage(unit).filter(isLight), []);
    assert.deepEqual(step("math.derivative").acts, ["leer"]);
    const asks = sessionsOf(withActivity(content, "math.derivative", { prompts: [{ id: "p", role: "close", text: "¿?" }] })).programs[0];
    assert.ok(asks !== undefined && !isLight(step("math.derivative", asks)));
  });
});

describe("the marks of a reading", () => {
  const mark = (each: Step, studies: Studies, name: "read" | "known" | "pending"): Studies => advanceStudies(each, studies, MARKS[name]);

  it("can be put at once, and taken away", () => {
    const series = step("math.series");
    assert.deepEqual(marksFor(series, {}), ["read", "known"]);
    for (const name of ["read", "known"] as const) {
      const marked = mark(series, {}, name);
      assert.deepEqual(marksFor(series, marked), ["pending"]);
      assert.deepEqual(marksFor(series, mark(series, marked, "pending")), ["read", "known"]);
    }
  });

  it("taken away from a reading with something written only open it again, with its words in their place", () => {
    const hamilton = step("variational.hamilton-principle");
    const about = hamilton.prompts.try[0]?.reference ?? "";
    const written = advanceStudies(hamilton, {}, { type: "write", about, text: "algo" });
    const read = mark(hamilton, written, "read");
    const event = eventOfMark("pending", hamilton, read);
    assert.deepEqual([marksFor(hamilton, read), event], [["pending"], { type: "reopen" }]);
    const { closed, written: words, earlier } = sessionOf(hamilton, advanceStudies(hamilton, read, event));
    assert.deepEqual([closed, words, earlier], [null, { [about]: "algo" }, []]);
    assert.deepEqual(eventOfMark("pending", hamilton, mark(hamilton, {}, "read")), MARKS.pending);
  });
});

it("chapters and sections are said by their name, with those that follow each other shortened", () => {
  const part = (type: "chapter" | "section" | "lecture", number: string, title = "") => ({ type, number, title });
  assert.deepEqual([
    sayParts([part("chapter", "7")]), sayParts([part("section", "4.1"), part("section", "4.2"), part("section", "4.3"), part("section", "4.10")]),
    sayParts([part("chapter", "2"), part("section", "3.1"), part("section", "3.2")]), sayParts([part("section", "", "lexer.js")]), sayParts([]),
    sayParts(["1", "2", "3", "4", "7", "8"].map((number) => part("lecture", number))),
  ], ["capítulo 7", "secciones 4.1 a 4.3 y 4.10", "capítulo 2, secciones 3.1 y 3.2", "sección lexer.js", "", "lecciones 1 a 4, 7 y 8"]);
});
