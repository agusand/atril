import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { compareVersions, type Comparison } from "../src/compare.ts";
import { library, loaded, minimal, reading, type Fields } from "./fixtures.ts";

const steps = (...ids: readonly string[]) => ids.map((activity) => ({ activity }));
const route = (...phases: readonly Fields[]) => ({
  ...minimal.program, route: { stages: [{ id: "s", title: "Stage", phases: phases.map((phase, at) => ({ id: `p${at}`, title: `Phase ${at}`, ...phase })) }] },
});
const task = (id: string, title = `Title of ${id}`) => ({ ...minimal.activity, id, title });
const ledger = (from: string, ...to: readonly (readonly [target: string, equivalence: string])[]) => ({
  ...minimal.changes, changes: [{ from, to: to.map(([target, equivalence]) => ({ target, equivalence })), date: "2026-01-31", reason: "Better." }],
});
const compare = (before: readonly Fields[], after: readonly Fields[]) => compareVersions(loaded(...before), loaded(...after));
const nothing: Comparison = { lost: [], replaced: [], split: [], retired: [], changed: [], moved: [], renamed: [], added: [] };
const [a, b, c] = [task("a"), task("b"), task("c")];

describe("comparing two versions", () => {
  it("finds nothing when only the files moved", () => {
    assert.deepEqual(compare([a, b], [b, a]), nothing);
  });

  it("tells what was added and what has another name", () => {
    const { added, renamed, ...rest } = compare([a], [task("a", "New title"), b]);
    assert.deepEqual(added, ['activity "b" (Title of b)']);
    assert.deepEqual(renamed, ['activity "a": from "Title of a" to "New title"']);
    assert.deepEqual({ ...rest, added: [], renamed: [] }, nothing);
  });

  it("shows where a long question began to say something else", () => {
    const asking = (text: string) => ({ ...a, prompts: [{ id: "why", role: "try", text: `${"The same long beginning. ".repeat(5)}${text}` }] });
    assert.deepEqual(compare([asking("Why?")], [asking("How?")]).renamed, ['prompt "a/why": from "...ame long beginning. Why?" to "...ame long beginning. How?"']);
  });

  it("does not take the same question on other lines for another one", () => {
    const asking = (text: string) => ({ ...a, prompts: [{ id: "why", role: "try", text }] });
    assert.deepEqual(compare([asking("One line\nand another")], [asking("One line and\nanother")]), nothing);
  });

  it("adds up the new chapters of a book, and does not list what is inside something new", () => {
    const shorter = { ...library, editions: [{ id: "first" }] };
    assert.deepEqual(compare([shorter], [library]).added, ['3 parts in the edition "book/first": ch1, ch1-s1, ch2']);
    assert.deepEqual(compare([a], [a, library, minimal.evaluation]).added, ['evaluation "exam" (Exam)', "1 work: book"]);
  });

  it("tells what went to another phase, out of the route or into it", () => {
    const { moved } = compare([a, b, c, route({ steps: steps("a", "b") }, {})], [a, b, c, route({ steps: steps("c") }, { steps: steps("a") })]);
    assert.deepEqual(moved, [
      'activity "a" (Title of a): from phase "program/p0" to phase "program/p1"', 'activity "b" (Title of b): from phase "program/p0" to no place in a route',
      'activity "c" (Title of c): from no place in a route to phase "program/p0"',
    ]);
  });

  it("tells the new order of a phase once, and not when something was only put in between", () => {
    const before = [a, b, c, route({ steps: steps("a", "b") })];
    assert.deepEqual(compare(before, [a, b, c, route({ steps: steps("b", "a") })]).moved, ['The order in the phase "program/p0" (Phase 0) is now: b, a']);
    assert.deepEqual(compare([a, b, route({ steps: steps("a", "b") })], [a, b, c, route({ steps: steps("a", "c", "b") })]), {
      ...nothing, added: ['activity "c" (Title of c)'],
    });
  });

  it("tells the problem that closes another phase", () => {
    const { moved } = compare([minimal.exercise, route({ closing: "derive" }, {})], [minimal.exercise, route({}, { closing: "derive" })]);
    assert.deepEqual(moved, ['exercise "derive" (Derive): from phase "program/p0" to phase "program/p1"']);
  });

  it("tells that a problem went from a phase to an activity, or from one activity to another", () => {
    const having = { exercises: ["derive"] };
    const inRoute = route({ steps: steps("a", "b") });
    const closing = [minimal.exercise, a, b, route({ steps: steps("a", "b"), closing: "derive" })];
    const ofA = [minimal.exercise, { ...a, ...having }, b, inRoute];
    assert.deepEqual(compare(closing, ofA).moved, ['exercise "derive" (Derive): from phase "program/p0" to activity "a"']);
    assert.deepEqual(compare(ofA, [minimal.exercise, a, { ...b, ...having }, inRoute]).moved, ['exercise "derive" (Derive): from activity "a" to activity "b"']);
  });

  it("says the place of a problem once when its activity is in two routes", () => {
    const [first, second] = [{ ...a, exercises: ["derive"] }, { ...b, exercises: ["derive"] }];
    const twoRoutes = (activity: string) => ({
      ...route({ steps: steps(activity) }), alternativeRoutes: [{ id: "short", title: "Short", stages: [{ id: "t", title: "T", steps: steps(activity) }] }],
    });
    const { moved } = compare([minimal.exercise, first, b, twoRoutes("a")], [minimal.exercise, a, second, twoRoutes("b")]);
    assert.ok(moved.includes('exercise "derive" (Derive): from activity "a" to activity "b"'), moved.join("\n"));
  });

  it("tells that a reading asks for other chapters under the same identifier", () => {
    const at = (parts: readonly string[]) => ({ ...reading, resources: [{ edition: "book/first", parts }] });
    assert.deepEqual(compare([library, at(["ch1"])], [library, at(["ch2"])]), {
      ...nothing, changed: ['activity "read" (Read): now also reads book/first/ch2; no longer reads book/first/ch1'],
    });
  });

  it("tells a split apart from what one thing replaced, also when only one of its parts remains", () => {
    const split = ledger("activity:a", ["activity:b", "full"], ["activity:c", "none"]);
    assert.deepEqual(compare([a], [b, c, split]), { ...nothing, split: ['activity "a" (Title of a) -> activity "b" (Title of b): full; activity "c" (Title of c): none'] });
    assert.deepEqual(compare([a], [b, split, ledger("activity:c")]), { ...nothing, split: ['activity "a" (Title of a) -> activity "b" (Title of b): full'] });
  });

  it("tells what a replacement is worth through a chain", () => {
    assert.deepEqual(compare([a], [c, ledger("activity:a", ["activity:b", "full"]), ledger("activity:b", ["activity:c", "partial"])]).replaced, [
      'activity "a" (Title of a) -> activity "c" (Title of c): partial',
    ]);
  });

  it("tells apart what was retired from what was taken away without an entry", () => {
    assert.deepEqual(compare([a, b], [b, ledger("activity:a")]), { ...nothing, retired: ['activity "a" (Title of a)'] });
    assert.deepEqual(compare([a, b], [b]), { ...nothing, lost: ['activity "a" (Title of a)'] });
  });

  it("notices a question that its replaced evaluation left behind, and not one that followed it", () => {
    const exam = (id: string, ...questions: readonly string[]) => ({
      ...minimal.evaluation, id, questions: questions.map((question) => ({ id: question, type: "conceptual", prompt: `${question}?` })),
    });
    const { lost, replaced } = compare([exam("old", "why", "how")], [exam("new", "why"), ledger("evaluation:old", ["evaluation:new", "full"])]);
    assert.deepEqual(replaced, ['evaluation "old" (Exam) -> evaluation "new" (Exam): full']);
    assert.deepEqual(lost, ['question "old/how" (how?)']);
  });

  it("notices an entry that was deleted from the ledger", () => {
    assert.deepEqual(compare([a, ledger("activity:old", ["activity:a", "full"])], [a]).lost, ['activity "old" (its entry in the ledger was deleted)']);
  });

  it("notices it also when the old identifier is defined again", () => {
    assert.deepEqual(compare([a, ledger("activity:old", ["activity:a", "full"])], [a, task("old")]).lost, ['activity "old" (its entry in the ledger was deleted)']);
  });

  it("does not repeat what was inside something that went away", () => {
    assert.deepEqual(compare([library, a], [a]).lost, ['work "book" (Book)']);
    assert.deepEqual(compare([library, a], [a, ledger("work:book")]).retired, ['work "book" (Book)']);
  });
});
