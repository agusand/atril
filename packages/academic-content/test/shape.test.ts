import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { accept, assertProblem, library, minimal, reading, reject } from "./fixtures.ts";

describe("minimal documents", () => {
  for (const [kind, document] of Object.entries(minimal)) {
    it(`accepts a ${kind} document with only its required fields`, () => {
      accept(document);
    });

    for (const field of Object.keys(document).filter((name) => name !== "format" && name !== "kind")) {
      it(`names the missing required field ${field} of a ${kind} document`, () => {
        const incomplete = Object.fromEntries(Object.entries(document).filter(([name]) => name !== field));
        assertProblem(reject(incomplete), { code: "invalid-shape", path: field, says: /missing/i, remedy: /add/i });
      });
    }
  }

  it("returns the loaded entities by identifier", () => {
    const content = accept(library, reading, minimal.concepts, minimal.changes);
    assert.equal(content.works.get("book")?.editions[0]?.contents?.[0]?.parts?.[0]?.id, "ch1-s1");
    assert.equal(content.activities.get("read")?.title, "Read");
    assert.equal(content.concepts.get("force")?.name, "Force");
    assert.deepEqual(content.changes[0]?.to, []);
  });
});

describe("full reading unit (S1)", () => {
  it("accepts every field together", () => {
    const content = accept(library, minimal.concepts, minimal.exercise, minimal.evaluation, minimal.activity, {
      ...reading,
      summary: "Summary",
      objectives: ["Explain"],
      motivation: "Because",
      instructions: "Read slowly.",
      deliverables: ["A page of notes"],
      difficulty: "advanced",
      resources: [{
        edition: "book/first",
        role: "core",
        parts: ["ch1", "ch2"],
        attention: [{ parts: ["ch1-s1"], note: "The key step" }],
        skippable: [{ parts: ["ch2"], note: "Historical" }],
        verification: { status: "unverified", note: "From memory" },
      }],
      prerequisites: [
        ...["strict", "recommended", "acquired-during", "deepened-later", "review"].map((relation) => ({
          target: "concept:force", relation,
        })),
        {
          target: "part:book/first/ch1", relation: "strict", treatments: ["formal", "proof"],
          neededFor: ["part:book/first/ch2"], note: "Used in the derivation",
          verification: {
            status: "verified", checkedOn: "2026-01-31",
            sources: [{ citation: "Preface", url: "https://example.org/preface", locator: "p. 3" }],
          },
        },
      ],
      concepts: [{ concept: "force", treatments: ["intuitive"], note: "First contact" }],
      connections: {
        earlier: [{ target: "activity:task", note: "Uses its result" }],
        later: [{ target: "concept:force", note: "Generalised later" }],
      },
      understandingCriteria: ["Can derive it"],
      exercises: ["derive"],
      evaluations: ["exam"],
      elaboration: ["designed", "researched"],
      verification: { status: "unverified" },
    });
    assert.equal(content.activities.get("read")?.prerequisites?.length, 6);
  });
});

describe("text for after the attempt", () => {
  const custom = { ...minimal.activity, id: "own", type: "custom", customType: { name: "N", description: "D" } };

  it("is kept apart from the instructions in every type of activity", () => {
    const text = { instructions: "Before reading: why does it fail?", debrief: "It fails because of $n$." };
    const content = accept(library, ...[reading, minimal.activity, custom].map((activity) => ({ ...activity, ...text })));
    for (const { instructions, debrief } of content.activities.values()) assert.deepEqual({ instructions, debrief }, text);
  });

  it("is prose, not an empty text", () => {
    assertProblem(reject({ ...minimal.activity, debrief: " " }), {
      code: "invalid-shape", path: "debrief", says: /not valid/, remedy: /leave the optional field out/,
    });
  });
});

describe("activities other than readings (S3)", () => {
  it("accepts a kind nobody foresaw when it is described", () => {
    accept({ ...minimal.activity, type: "custom", customType: { name: "Fieldwork", description: "Observe on site." } });
  });

  it("asks a custom activity to describe its kind", () => {
    assertProblem(reject({ ...minimal.activity, type: "custom" }), {
      code: "invalid-shape", path: "customType", says: /missing/i, remedy: /add/i,
    });
  });

  it("asks a reading for what is read", () => {
    assertProblem(reject({ ...minimal.activity, type: "reading" }), {
      code: "invalid-shape", path: "resources", says: /missing/i, remedy: /add/i,
    });
  });
});

describe("program", () => {
  it("keeps pedagogy, curriculum, routes and evidence as separate parts and lets an area recur in the route", () => {
    const content = accept(library, reading, minimal.activity, minimal.dimensions, {
      ...minimal.program,
      description: "Description",
      disciplines: ["Physics"],
      visualIdentity: { accentColour: "#1f4e79", symbol: "orbit" },
      pedagogy: {
        motivation: "Why", generalObjectives: ["G"], specificObjectives: ["S"], entryProfile: "Anyone",
        priorKnowledge: ["Algebra"], depth: "Graduate", competencies: ["Modelling"], modality: "Reading",
        studyLanguages: ["es", "en"], emphasis: { theory: "central", practice: "optional" },
        bibliographicPreferences: "Primary", selectionCriteria: "Depth", constraints: ["One book at a time"],
        scope: "Everything", horizon: "Years", tutorInstructions: "Be demanding.",
      },
      evidence: {
        evaluationStrategy: "Oral", progressionRules: "Free",
        dimensions: [{ dimension: "reasoning", expectations: "Justifies" }],
      },
      areas: [{
        id: "physics", title: "Physics", level: "Discipline", description: "D",
        areas: [{ id: "mechanics", title: "Mechanics", activities: ["read", "task"] }],
      }],
      route: {
        stages: [
          { id: "one", title: "One", purpose: "Start", elaboration: ["designed"], steps: [{ activity: "read" }] },
          { id: "two", title: "Two", steps: [{ activity: "task", optional: true, note: "Return" }] },
        ],
      },
      alternativeRoutes: [{ id: "short", title: "Short", useWhen: "In a hurry", stages: [{ id: "only", title: "Only" }] }],
      elaboration: ["designed"],
      verification: { status: "unverified" },
    });
    assert.equal(content.programs.get("program")?.route?.stages.length, 2);
  });
});
