import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { accept, assertProblem, library, minimal, reject } from "./fixtures.ts";

describe("exercises and evaluations as content (S6)", () => {
  it("accepts a full exercise with hints, reasoned solution, mistakes, source and licence", () => {
    accept(minimal.concepts, {
      ...minimal.exercise, origin: "reproduced", motivation: "M", objective: "O",
      concepts: [{ concept: "force" }], prerequisites: [{ target: "concept:force", relation: "strict" }],
      difficulty: "challenging", hints: ["First", "Second"],
      solution: { answer: "42", reasoning: "Because", verification: { status: "unverified" } },
      frequentMistakes: ["Sign"], source: { citation: "Book, problem 1" },
      licence: { terms: "CC BY 4.0", url: "https://creativecommons.org/licenses/by/4.0/" },
    });
  });

  it("asks a reproduced exercise for its source and licence", () => {
    const problems = reject({ ...minimal.exercise, origin: "reproduced" });
    assert.deepEqual(problems.map((problem) => problem.path).sort(), ["licence", "source"]);
  });

  it("accepts a protected exercise by reference and refuses its text", () => {
    const referenced = {
      format: 1, kind: "exercise", id: "book-1", title: "Problem 1", origin: "referenced",
      source: { citation: "Book", locator: "problem 1" },
    };
    accept(referenced);
    assertProblem(reject({ ...referenced, statement: "Copied text" }), {
      code: "invalid-shape", path: "statement", says: /not allowed/i, remedy: /protected/i,
    });
  });

  it("points the source of an exercise at an edition and part of the catalogue", () => {
    const referenced = { format: 1, kind: "exercise", id: "book-1", title: "Problem 1", origin: "referenced" };
    accept(library, { ...referenced, source: { edition: "book/first", part: "ch1" } });
    accept(library, { ...referenced, source: { edition: "book/first", locator: "problem 1.3" } });
    accept(library, { ...minimal.exercise, source: { edition: "book/first" } });
  });

  for (const source of [{ citation: "Book" }, { edition: "book/first" }]) {
    it(`asks a referenced exercise for a precise place: ${Object.keys(source).join()}`, () => {
      const { statement: _, ...exercise } = minimal.exercise;
      assertProblem(reject(library, { ...exercise, origin: "referenced", source }), {
        code: "invalid-shape", file: "1.yaml", path: "source", says: /do not fit together/, remedy: /part, locator/,
      });
    });
  }

  it("asks a source for what it is and a part for its edition", () => {
    assertProblem(reject({ ...minimal.exercise, source: { locator: "p. 3" } }), {
      code: "invalid-shape", path: "source", says: /do not fit together/, remedy: /citation, edition/,
    });
    assertProblem(reject({ ...minimal.exercise, source: { citation: "Book", part: "ch1" } }), {
      code: "invalid-shape", path: "source", says: /do not fit together/, remedy: /edition.*part/,
    });
  });

  it("accepts questions, multiple choice, answer criteria and an oral exam guide", () => {
    accept(minimal.concepts, minimal.dimensions, {
      ...minimal.evaluation, purpose: "diagnostic", description: "D", concepts: ["force"],
      questions: [
        {
          id: "why", type: "own-words", prompt: "Why?", concepts: ["force"], difficulty: "moderate",
          answer: {
            expected: "E", criteria: [{ description: "C", dimension: "reasoning" }],
            frequentMistakes: ["F"], followUps: ["And then?"],
          },
          verification: { status: "unverified" },
        },
        {
          id: "which", type: "multiple-choice", prompt: "Which?", correctOptions: ["A"],
          distractors: [{ text: "B", explanation: "Confuses force and energy" }],
        },
      ],
      oralGuide: { conduct: "One question at a time.", probes: [{ listenFor: "Vague", ask: "Be precise" }], closing: "Sum up" },
      verification: { status: "unverified" },
    });
  });

  it("asks a multiple choice question for its options", () => {
    const problems = reject({ ...minimal.evaluation, questions: [{ id: "q", type: "multiple-choice", prompt: "?" }] });
    assert.deepEqual(problems.map((problem) => problem.path).sort(), ["questions[0].correctOptions", "questions[0].distractors"]);
  });
});

describe("verification", () => {
  it("does not accept a verified claim without its source and date", () => {
    const problems = reject({ ...minimal.work, verification: { status: "verified" } });
    assert.deepEqual(problems.map((problem) => problem.path).sort(), ["verification.checkedOn", "verification.sources"]);
  });

  it("accepts the state at a single chapter", () => {
    accept({
      ...minimal.work,
      editions: [{
        id: "first", verification: { status: "verified", checkedOn: "2026-01-31", sources: [{ citation: "Title page" }] },
        contentsVerification: { status: "unverified" },
        contents: [{ id: "ch1", type: "chapter", title: "One", verification: { status: "unverified", note: "Number not checked" } }],
      }],
    });
  });

  it("accepts every elaboration state of the brief", () => {
    accept({
      ...minimal.activity,
      elaboration: [
        "designed", "researched", "bibliography-selected", "bibliography-verified", "chapters-verified",
        "prerequisites-reviewed", "exercises-included", "solutions-verified", "evaluations-included",
      ],
    });
  });
});

describe("review record", () => {
  const reviews = [{ reviewer: "Ada", reviewedOn: "2026-01-31", note: "Only the derivations" }];
  for (const document of [minimal.program, minimal.activity, minimal.exercise, minimal.evaluation]) {
    it(`says who reviewed a ${document.kind} and when`, () => {
      accept({ ...document, reviews });
      const problems = reject({ ...document, reviews: [{}] });
      assert.deepEqual(problems.map((problem) => problem.path).sort(), ["reviews[0].reviewedOn", "reviews[0].reviewer"]);
    });
  }

  it("no longer accepts a review without its author as a state", () => {
    assert.equal(reject({ ...minimal.activity, elaboration: ["academic-review-completed"] })[0]?.path, "elaboration[0]");
  });
});

describe("solutions-verified", () => {
  const elaboration = ["solutions-verified"];
  const verified = { status: "verified", checkedOn: "2026-01-31", sources: [{ citation: "Second derivation" }] };
  const unchecked = [{ answer: "42" }, { answer: "42", verification: { status: "unverified" } }];

  for (const solution of unchecked) {
    it(`is rejected on an exercise whose solution has ${"verification" in solution ? "an unverified" : "no"} state`, () => {
      assertProblem(reject({ ...minimal.exercise, elaboration, solution }), {
        code: "unsupported-claim", path: "elaboration[0]", says: /solution.*"derive"/, remedy: /verif.*remove/i,
      });
    });

    it(`is rejected on an activity that lists such an exercise (${"verification" in solution ? "unverified" : "no state"})`, () => {
      assertProblem(reject({ ...minimal.activity, elaboration, exercises: ["derive"] }, { ...minimal.exercise, solution }), {
        code: "unsupported-claim", path: "elaboration[0]", says: /solution.*"derive"/, remedy: /verif.*remove/i,
      });
    });
  }

  it("is accepted next to a verified solution", () => {
    accept(
      { ...minimal.activity, elaboration, exercises: ["derive"] },
      { ...minimal.exercise, elaboration, solution: { answer: "42", verification: verified } },
    );
  });
});

describe("epistemic status", () => {
  it("is independent of verification and may carry a note and a date", () => {
    accept({
      ...minimal.concepts,
      concepts: [
        ...["established", "effective-model", "mathematical-framework", "hypothesis"].map((status) => ({
          id: status, name: status, epistemicStatus: { status },
        })),
        {
          id: "speculative", name: "S", epistemicStatus: { status: "speculative", asOf: "2026-01-31", note: "No evidence yet" },
          verification: { status: "verified", checkedOn: "2026-01-31", sources: [{ citation: "Review article" }] },
        },
      ],
    });
  });
});
