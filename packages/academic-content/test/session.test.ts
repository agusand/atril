import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { loadContentDirectory, type Activity, type Content } from "../src/index.ts";
import { accept, assertProblem, library, minimal, reading, reject, type Fields } from "./fixtures.ts";

const prompt = { id: "why", role: "guide", text: "Why?" };
const withPrompt = (fields: Fields) => ({ ...minimal.activity, prompts: [{ ...prompt, ...fields }] });
const edition = (fields: Fields) => ({ ...library, editions: [{ ...library.editions[0], ...fields }] });
const inBook = (fields: Fields) => ({ ...reading, resources: [{ edition: "book/first", ...fields }] });

describe("a real activity that opens as a session", () => {
  const directory = fileURLToPath(new URL("fixtures/hamilton-principle", import.meta.url));

  async function load(): Promise<{ content: Content; activity: Activity }> {
    const result = await loadContentDirectory(directory);
    assert.ok(result.ok, result.ok ? "" : JSON.stringify(result.problems, null, 2));
    const activity = result.content.activities.get("variational.hamilton-principle");
    assert.ok(activity);
    return { content: result.content, activity };
  }

  it("says what each moment asks, in order, and keeps every answer apart from its question", async () => {
    const { activity } = await load();
    const moments = (activity.prompts ?? []).map(({ role, id, answer }) => [role, id, answer !== undefined]);
    assert.deepEqual(moments, [
      ["recall", "holonomic", false], ["recall", "dalembert", false], ["recall", "lagrange-equation", false],
      ["try", "free-particle", true], ["try", "any-force", true],
      ["guide", "independent-variations", true], ["guide", "knows-the-end", true], ["guide", "same-equations", true],
      ["close", "say-it", false],
    ]);
  });

  it("says what helps with each question to recall, which figure to use and how long to speak", async () => {
    const { activity } = await load();
    const prompts = new Map(activity.prompts?.map((each) => [each.id, each]));
    const section = (id: string) => `part:goldstein-classical-mechanics/third/${id}`;
    assert.deepEqual(prompts.get("holonomic")?.revisit, ["concept:holonomic-constraint", section("ch01-s3")]);
    assert.deepEqual(prompts.get("dalembert")?.revisit, ["concept:dalembert-principle", section("ch01-s4")]);
    assert.deepEqual(prompts.get("lagrange-equation")?.revisit, ["concept:euler-lagrange-equation", section("ch01-s4")]);
    assert.deepEqual(prompts.get("free-particle")?.figure, { name: "action", values: { system: "free", duration: 1.6 } });
    assert.deepEqual(prompts.get("say-it")?.length, { amount: 2, unit: "minutes" });
  });

  it("places everything on the pages of the book", async () => {
    const { content, activity } = await load();
    const goldstein = content.works.get("goldstein-classical-mechanics")?.editions[0];
    const pagesOf = new Map(goldstein?.contents?.map(({ id, pages }) => [id, pages]));
    const [main] = activity.resources ?? [];

    assert.deepEqual(main?.parts?.map((id) => pagesOf.get(id)), [{ from: 34, to: 36 }, { from: 36, to: 44 }, { from: 44, to: 45 }]);
    assert.deepEqual(
      activity.prompts?.filter(({ pages }) => pages !== undefined).map(({ id, pages }) => [id, pages?.from, pages?.to]),
      [["any-force", 36, 43], ["independent-variations", 44, 44], ["knows-the-end", 34, 35], ["same-equations", 45, 45]],
    );
    assert.deepEqual(main?.attention?.map(({ pages }) => pages), [{ from: 34, to: 35 }, { from: 41, to: 42 }, { from: 45, to: 45 }]);
    assert.deepEqual(main?.skippable?.map(({ pages }) => pages), [{ from: 36, to: 38 }]);
    assert.deepEqual(main?.stops?.map(({ parts }) => pagesOf.get(parts?.[0] ?? "")?.to), [36, 45]);
    assert.deepEqual(goldstein?.errata?.map(({ pages, printings }) => [pages?.from, printings]), [
      [36, undefined], [40, { from: 1, to: 5 }], [43, { from: 1, to: 5 }],
    ]);
  });
});

describe("prompts", () => {
  it("serve activities without a book", () => {
    accept({
      ...minimal.activity, type: "essay",
      prompts: [
        { id: "thesis", role: "try", text: "State your thesis.", length: { amount: 2, unit: "lines" } },
        { id: "against", role: "close", text: "Defend the opposite view.", length: { amount: 300, unit: "words" } },
      ],
    });
  });

  it("have identifiers that are unique in the activity and can be followed in the ledger", () => {
    assertProblem(reject({ ...minimal.activity, prompts: [prompt, prompt] }), {
      code: "duplicate-id", path: "prompts[1].id", says: /prompt "task\/why"/, remedy: /unique/i,
    });
    accept(withPrompt({}), {
      ...minimal.changes,
      changes: [{ from: "prompt:old/why", to: [{ target: "prompt:task/why", equivalence: "full" }], date: "2026-01-31", reason: "R" }],
    });
  });

  it("need the place that their pages belong to", () => {
    assertProblem(reject(withPrompt({ pages: { from: 1, to: 2 } })), {
      code: "invalid-shape", path: "prompts[0]", says: /do not fit together/, remedy: /where/,
    });
  });

  const broken: readonly { fields: Fields; path: string; missing: RegExp }[] = [
    { fields: { where: "part:book/first/ch9" }, path: "where", missing: /ch9/ },
    { fields: { where: "edition:book/tenth" }, path: "where", missing: /tenth/ },
    { fields: { revisit: ["concept:mass"] }, path: "revisit[0]", missing: /mass/ },
  ];
  for (const { fields, path, missing } of broken) {
    it(`report a broken reference in ${path} to ${missing.source}`, () => {
      assertProblem(reject(library, withPrompt(fields)), {
        code: "broken-reference", file: "1.yaml", path: `prompts[0].${path}`, says: missing, remedy: /define|correct/i,
      });
    });
  }

  const closed: readonly { fields: Fields; path: string; offers: RegExp }[] = [
    { fields: { role: "read" }, path: "role", offers: /recall.*try.*guide.*close/ },
    { fields: { length: { amount: 2, unit: "hours" } }, path: "length.unit", offers: /minutes.*lines.*words.*pages/ },
  ];
  for (const { fields, path, offers } of closed) {
    it(`offer the allowed values of ${path}`, () => {
      assertProblem(reject(withPrompt(fields)), { code: "invalid-shape", path: `prompts[0].${path}`, says: /not allowed/, remedy: offers });
    });
  }

  it("give a figure only plain values", () => {
    accept(withPrompt({ figure: { name: "pendulum" } }));
    assertProblem(reject(withPrompt({ figure: { name: "pendulum", values: { bends: [0, 1] } } })), {
      code: "invalid-shape", path: "prompts[0].figure.values.bends", says: /not valid/, remedy: /number.*text.*true/,
    });
  });
});

describe("places in a book", () => {
  const pages = { from: 3, to: 3 };

  it("go on parts, remarks, stops and errata", () => {
    accept(
      edition({
        contents: [{ id: "ch1", type: "chapter", pages: { from: 1, to: 9 } }],
        errata: [{ parts: ["ch1"], pages, printings: { to: 5 }, says: "$x$", correction: "$y$", verification: { status: "unverified" } }],
      }),
      inBook({
        attention: [{ pages, printings: { from: 6 }, note: "N" }], skippable: [{ pages, note: "N" }], stops: [{ parts: ["ch1"], note: "N" }],
      }),
    );
  });

  it("run forwards", () => {
    for (const range of ["pages", "printings"]) {
      assertProblem(reject(edition({ errata: [{ parts: ["ch1"], [range]: { from: 9, to: 1 }, correction: "C" }] })), {
        code: "invalid-shape", path: `editions[0].errata[0].${range}`, says: /do not fit together/, remedy: /"from".*"to"/,
      });
    }
  });

  it("are needed to find an erratum", () => {
    assertProblem(reject(edition({ errata: [{ correction: "C" }] })), {
      code: "invalid-shape", path: "editions[0].errata[0]", says: /do not fit together/, remedy: /parts, pages/,
    });
    assertProblem(reject(edition({ errata: [{ parts: [], correction: "C" }] })), {
      code: "invalid-shape", path: "editions[0].errata[0].parts", says: /too small/i, remedy: /at least 1/,
    });
  });

  it("report parts that do not exist", () => {
    assertProblem(reject(edition({ errata: [{ parts: ["ch9"], correction: "C" }] })), {
      code: "broken-reference", path: "editions[0].errata[0].parts[0]", says: /ch9/, remedy: /define|correct/i,
    });
    assertProblem(reject(library, inBook({ stops: [{ parts: ["ch9"], note: "N" }] })), {
      code: "broken-reference", file: "1.yaml", path: "resources[0].stops[0].parts[0]", says: /ch9/, remedy: /define|correct/i,
    });
  });
});
