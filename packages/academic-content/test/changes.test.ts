import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { accept, assertProblem, library, minimal, reading, reject, type Fields } from "./fixtures.ts";

const prerequisite = (target: string) => ({ ...minimal.activity, prerequisites: [{ target, relation: "strict" }] });
const to = (...targets: readonly string[]) => targets.map((target) => ({ target, equivalence: "full" }));
const ledger = (...entries: readonly Fields[]) => ({
  ...minimal.changes, changes: entries.map((entry) => ({ date: "2026-01-31", reason: "R", ...entry })),
});

describe("changes to identifiers", () => {
  const useOld = { ...minimal.program, route: { stages: [{ id: "s", title: "S", steps: [{ activity: "old" }] }] } };
  const other = { ...minimal.activity, id: "other" };

  it("accepts replacement, split, merge, retirement and chains", () => {
    const content = accept(library, minimal.activity, reading, ledger(
      { from: "activity:first", to: to("activity:second") },
      { from: "activity:second", to: to("activity:task") },
      {
        from: "part:book/first/ch0",
        to: [{ target: "part:book/first/ch1", equivalence: "full" }, { target: "part:book/first/ch2", equivalence: "none" }],
      },
      { from: "activity:a", to: to("activity:read") },
      { from: "activity:b", to: [{ target: "activity:read", equivalence: "partial" }] },
      { from: "work:gone", to: [] },
    ));
    assert.equal(content.changes.length, 6);
  });

  it("asks for the list of successors, even when it is empty", () => {
    assertProblem(reject(ledger({ from: "activity:old" })), { code: "invalid-shape", path: "changes[0].to", says: /missing/i, remedy: /add/i });
  });

  it("refuses to supersede an identifier that is still defined", () => {
    assertProblem(reject(ledger({ from: "activity:task", to: [] }), minimal.activity), {
      code: "superseded-id-in-use", path: "changes[0].from", says: /activity "task".*1\.yaml/, remedy: /never reuse/i,
    });
  });

  it("refuses two outcomes for one identifier, even in different files", () => {
    assertProblem(
      reject(ledger({ from: "activity:old", to: to("activity:task") }), ledger({ from: "activity:old", to: [] }), minimal.activity),
      { code: "invalid-change", file: "1.yaml", path: "changes[0].from", says: /activity "old".*0\.yaml/, remedy: /one entry/i },
    );
  });

  it("refuses a successor repeated inside one entry", () => {
    assertProblem(reject(ledger({ from: "activity:old", to: to("activity:task", "activity:task") }), minimal.activity), {
      code: "invalid-change", path: "changes[0].to[1].target", says: /activity "task".*more than once/, remedy: /once/i,
    });
  });

  it("refuses a change of kind", () => {
    assertProblem(reject(ledger({ from: "activity:old", to: to("exercise:derive") }), minimal.exercise), {
      code: "invalid-change", path: "changes[0].to[0].target", says: /exercise.*activity|activity.*exercise/, remedy: /same kind/i,
    });
  });

  const cycles: readonly { name: string; entries: readonly Fields[]; path: string; says: RegExp }[] = [
    { name: "itself", entries: [{ from: "activity:o", to: to("activity:o") }], path: "changes[0].to", says: /activity:o -> activity:o/ },
    {
      name: "itself through another", path: "changes[1].to", says: /activity:o -> activity:n -> activity:o/,
      entries: [{ from: "activity:o", to: to("activity:n") }, { from: "activity:n", to: to("activity:o") }],
    },
    {
      name: "itself through one branch of a split", path: "changes[1].to", says: /activity:o -> activity:n -> activity:o/,
      entries: [{ from: "activity:o", to: to("activity:task", "activity:n") }, { from: "activity:n", to: to("activity:o") }],
    },
  ];
  for (const { name, entries, path, says } of cycles) {
    it(`refuses an identifier replaced by ${name}`, () => {
      assertProblem(reject(ledger(...entries), minimal.activity), { code: "invalid-change", path, says, remedy: /remove/i });
    });
  }

  it("does not take two paths to the same successor for a cycle", () => {
    accept(minimal.activity, ledger(
      { from: "activity:a", to: to("activity:b", "activity:c") },
      { from: "activity:b", to: to("activity:task") },
      { from: "activity:c", to: to("activity:task") },
    ));
  });

  it("checks a long chain without running out of stack", () => {
    const length = 20_000;
    const entries = Array.from({ length }, (_, index) => ({
      from: `activity:a${index}`, to: to(index + 1 < length ? `activity:a${index + 1}` : "activity:task"),
    }));
    accept(minimal.activity, ledger(...entries));
  });

  it("reports a successor that does not exist", () => {
    assertProblem(reject(ledger({ from: "activity:old", to: to("activity:new") })), {
      code: "broken-reference", path: "changes[0].to[0].target", says: /activity "new"/, remedy: /define|correct/i,
    });
  });

  it("names the current successors of a superseded identifier, following the chain", () => {
    const problems = reject(useOld, minimal.activity, other, ledger(
      { from: "activity:old", to: to("activity:middle", "activity:other") },
      { from: "activity:middle", to: to("activity:task") },
    ));
    assertProblem(problems, {
      code: "broken-reference", path: "route.stages[0].steps[0].activity", says: /replaced.*2026-01-31.*R/,
      remedy: /activity "other".*activity "task"/,
    });
  });

  it("says that a retired identifier has no successor", () => {
    assertProblem(reject(useOld, ledger({ from: "activity:old", to: [] })), {
      code: "broken-reference", path: "route.stages[0].steps[0].activity", says: /retired/, remedy: /remove/i,
    });
  });
});

describe("identifiers inside a replaced owner", () => {
  /** An old identifier that points at `target`: it is accepted only if `target` leads somewhere. */
  const leadsTo = (target: string) => ({ from: "question:gone/why", to: to(target) });
  const second = { ...minimal.evaluation, id: "second" };

  it("follow the only successor that has the same local identifier, through chains", () => {
    accept(minimal.evaluation, ledger(
      { from: "evaluation:old", to: to("evaluation:middle") }, { from: "evaluation:middle", to: to("evaluation:exam") },
      leadsTo("question:old/why"),
    ));
  });

  it("follow two levels, from work to edition to part", () => {
    accept(library, { ...reading, resources: [{ edition: "book/first" }] }, ledger(
      { from: "work:draft", to: to("work:book") }, { from: "part:book/first/ch0", to: to("part:draft/first/ch1") },
    ));
  });

  it("need their own entry when the owner was split or the successor lacks them", () => {
    for (const [owners, question] of [[["evaluation:exam", "evaluation:second"], "why"], [["evaluation:exam"], "how"]] as const) {
      const problems = reject(minimal.evaluation, second, ledger(
        { from: "evaluation:old", to: to(...owners) }, leadsTo(`question:old/${question}`),
      ));
      assertProblem(problems, {
        code: "broken-reference", file: "2.yaml", path: "changes[1].to[0].target", says: /question "old\/.*evaluation "old"/, remedy: /own entry/,
      });
    }
  });

  const retirements: readonly { name: string; entries: readonly Fields[]; child: string; says: RegExp }[] = [
    {
      name: "its owner", entries: [{ from: "edition:book/zero", to: [] }], child: "part:book/zero/ch1",
      says: /part "book\/zero\/ch1" was retired with the edition "book\/zero" on 2026-01-31: R/,
    },
    {
      name: "the owner of its owner", entries: [{ from: "work:gone", to: [] }], child: "part:gone/first/ch1",
      says: /part "gone\/first\/ch1" was retired with the work "gone" on/,
    },
    {
      name: "the later replacement of its owner", child: "part:book/zero/ch1",
      entries: [{ from: "edition:book/zero", to: to("edition:book/half") }, { from: "edition:book/half", to: [] }],
      says: /retired with the edition "book\/half" on/,
    },
    {
      name: "an edition of the work that replaced its own", child: "part:draft/zero/ch1",
      entries: [{ from: "work:draft", to: to("work:book") }, { from: "edition:book/zero", to: [] }],
      says: /retired with the edition "book\/zero" on/,
    },
  ];
  for (const { name, entries, child, says } of retirements) {
    it(`are retired with ${name}, and a reference to them says so`, () => {
      accept(library, ledger(...entries, { from: "part:book/first/ch0", to: to(child) }));
      assertProblem(reject(library, ledger(...entries), prerequisite(child)), {
        code: "broken-reference", file: "2.yaml", path: "prerequisites[0].target", says, remedy: /^Remove the reference: nothing takes its place\.$/,
      });
    });
  }

  it("follow their own entry even when the owner was retired", () => {
    const entries = ledger({ from: "edition:book/zero", to: [] }, { from: "part:book/zero/ch1", to: to("part:book/first/ch2") });
    assertProblem(reject(library, entries, prerequisite("part:book/zero/ch1")), {
      code: "broken-reference", file: "2.yaml", path: "prerequisites[0].target", says: /was replaced on/, remedy: /part "book\/first\/ch2"/,
    });
  });

  it("follow their own entry when they moved elsewhere", () => {
    accept(minimal.evaluation, second, ledger(
      { from: "evaluation:old", to: to("evaluation:exam") }, { from: "question:old/how", to: to("question:second/why") }, leadsTo("question:old/how"),
    ));
  });

  it("are named in the remedy of a reference that used the old owner", () => {
    const problems = reject(library, ledger({ from: "edition:book/zero", to: to("edition:book/first") }), prerequisite("part:book/zero/ch1"));
    assertProblem(problems, {
      code: "broken-reference", file: "2.yaml", path: "prerequisites[0].target", says: /replaced/, remedy: /part "book\/first\/ch1"/,
    });
  });

  it("do not make a cycle through their owner acceptable", () => {
    const problems = reject(minimal.evaluation, ledger(
      { from: "evaluation:a", to: to("evaluation:b") }, { from: "evaluation:b", to: to("evaluation:exam") },
      { from: "question:b/q", to: to("question:a/q") },
    ));
    assertProblem(problems, {
      code: "invalid-change", file: "1.yaml", path: "changes[2].to", says: /question:b\/q -> question:a\/q -> question:b\/q/, remedy: /remove/i,
    });
  });
});
