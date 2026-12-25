import assert from "node:assert/strict";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { stringify } from "yaml";
import { buildJsonSchemas, Ledger, loadContent, loadContentDirectory, type Change, type Resolution } from "../src/index.ts";
import { minimal } from "./fixtures.ts";

const packageRoot = fileURLToPath(new URL("..", import.meta.url));

describe("examples (S6)", () => {
  it("load without problems and include a reading unit and a unit not centred on books", async () => {
    const result = await loadContentDirectory(join(packageRoot, "examples"));
    assert.ok(result.ok, result.ok ? "" : JSON.stringify(result.problems, null, 2));
    const types = [...result.content.activities.values()].map((activity) => activity.type);
    assert.ok(types.includes("reading"));
    assert.ok(types.includes("code-analysis"));
    assert.equal(result.content.programs.size, 2);
  });
});

describe("authoring guide", () => {
  it("shows a minimal example that is valid as written", async () => {
    const guide = await readFile(join(packageRoot, "README.md"), "utf8");
    const section = guide.split("## Minimal example")[1]?.split("\n## ")[0] ?? "";
    const files = [...section.matchAll(/```yaml\r?\n(# (\S+)[^]*?)```/g)].map(([, text = "", path = ""]) => ({ path, text }));
    assert.equal(files.length, 3);
    // Whoever copies it to begin has to be able to do it next to any content.
    const ids = files.flatMap(({ text }) => /^id: (.+)$/m.exec(text)?.[1] ?? []);
    assert.deepEqual(ids.map((id) => id.startsWith("my-")), [true, true, true], ids.join(", "));
    const result = loadContent(files);
    assert.ok(result.ok, result.ok ? "" : JSON.stringify(result.problems, null, 2));
  });
});

describe("complete files shown in the guide", () => {
  it("have the right shape", async () => {
    const guide = await readFile(join(packageRoot, "README.md"), "utf8");
    const files = [...guide.matchAll(/```yaml\r?\n(format: 1[^]*?)```/g)].map(([, text = ""], index) => ({ path: `${index}`, text }));
    assert.ok(files.length >= 3);
    for (const file of files) {
      const result = loadContent([file]);
      // They refer to content that the guide does not show in full.
      assert.deepEqual(result.ok ? [] : result.problems.filter((problem) => problem.code !== "broken-reference"), []);
    }
  });
});

describe("loading a directory", () => {
  it("does not skip files whose extension is in capitals", async () => {
    const root = await mkdtemp(join(tmpdir(), "academic-content-"));
    try {
      await writeFile(join(root, "ok.yaml"), stringify(minimal.activity));
      await writeFile(join(root, "BAD.YAML"), "kind: [");
      const result = await loadContentDirectory(root);
      assert.ok(!result.ok);
      assert.deepEqual([...new Set(result.problems.map((problem) => problem.file))], ["BAD.YAML"]);
    } finally {
      await rm(root, { recursive: true });
    }
  });

  it("rejects with the system error when the directory does not exist", async () => {
    await assert.rejects(loadContentDirectory(join(packageRoot, "no-such-directory")), { code: "ENOENT" });
  });

  it("reads YAML files at any depth, ignores other files and names files relative to the root", async () => {
    const root = await mkdtemp(join(tmpdir(), "academic-content-"));
    try {
      await mkdir(join(root, "a", "b"), { recursive: true });
      await writeFile(join(root, "a", "b", "task.yaml"), stringify(minimal.activity));
      await writeFile(join(root, "a", "README.md"), "# Not content");
      assert.ok((await loadContentDirectory(root)).ok);

      await writeFile(join(root, "a", "b", "copy.yml"), stringify(minimal.activity));
      const result = await loadContentDirectory(root);
      assert.ok(!result.ok);
      assert.deepEqual(result.problems.map((problem) => problem.file), ["a/b/task.yaml"]);
    } finally {
      await rm(root, { recursive: true });
    }
  });

  it("reports a directory without content instead of accepting it", () => {
    const result = loadContent([]);
    assert.ok(!result.ok);
    assert.equal(result.problems[0]?.code, "no-content");
  });
});

describe("resolving an old identifier with the ledger", () => {
  /** Each entry is `from: [successor, equivalence]...`. */
  function resolve(entries: Record<string, [string, "full" | "partial" | "none"][]>, defined: readonly string[], reference: string) {
    const changes = Object.entries(entries).map(([from, to]): Change => ({
      from, to: to.map(([target, equivalence]) => ({ target, equivalence })), date: "2026-01-31", reason: "Test.",
    }));
    const ledger = new Ledger([{ file: "changes.yaml", document: { format: 1, kind: "changes", changes } }], (id) => defined.includes(id));
    return ledger.resolve(reference);
  }
  const cases: { name: string; result: Resolution | undefined; expected: Resolution | undefined }[] = [
    {
      name: "an identifier in use is itself",
      result: resolve({}, ["activity:a"], "activity:a"),
      expected: { split: false, successors: [{ reference: "activity:a", equivalence: "full" }] },
    },
    {
      name: "a chain is worth as much as its weakest step",
      result: resolve({ "activity:a": [["activity:b", "partial"]], "activity:b": [["activity:c", "full"]] }, ["activity:c"], "activity:a"),
      expected: { split: false, successors: [{ reference: "activity:c", equivalence: "partial" }] },
    },
    {
      name: "a split is remembered even if one branch was retired later",
      result: resolve(
        { "activity:a": [["activity:b", "full"], ["activity:c", "none"]], "activity:c": [] }, ["activity:b"], "activity:a",
      ),
      expected: { split: true, successors: [{ reference: "activity:b", equivalence: "full" }] },
    },
    {
      name: "the best of several paths to the same successor counts, whatever their order",
      result: resolve({
        "activity:a": [["activity:b", "partial"], ["activity:c", "full"]],
        "activity:b": [["activity:d", "full"]], "activity:c": [["activity:e", "full"]], "activity:e": [["activity:d", "full"]],
        "activity:d": [["activity:f", "full"]],
      }, ["activity:f"], "activity:a"),
      expected: { split: true, successors: [{ reference: "activity:f", equivalence: "full" }] },
    },
    {
      name: "a retired identifier has no successors",
      result: resolve({ "work:book": [] }, [], "part:book/first/ch1"),
      expected: { split: false, successors: [] },
    },
    {
      name: "a chapter keeps the weakest equivalence of the owners it followed, even through one that lacks it",
      result: resolve(
        { "work:a": [["work:b", "partial"]], "work:b": [["work:c", "full"]] }, ["edition:c/first", "part:c/first/ch1"], "part:a/first/ch1",
      ),
      expected: { split: false, successors: [{ reference: "part:c/first/ch1", equivalence: "partial" }] },
    },
    { name: "nothing is said about an identifier that the ledger does not know", result: resolve({}, [], "activity:a"), expected: undefined },
  ];
  for (const { name, result, expected } of cases) it(name, () => assert.deepEqual(result, expected));
});

describe("JSON Schemas", () => {
  it("restrict addresses to http and https, as the loader does", async () => {
    const schema: unknown = JSON.parse(await readFile(join(packageRoot, "schemas", "exercise.schema.json"), "utf8"));
    assert.ok(typeof schema === "object" && schema !== null && "$defs" in schema);
    const { $defs: definitions } = schema;
    assert.ok(typeof definitions === "object" && definitions !== null && "WebUrl" in definitions);
    const { WebUrl: webUrl } = definitions;
    assert.ok(typeof webUrl === "object" && webUrl !== null && "pattern" in webUrl && typeof webUrl.pattern === "string");
    const published = new RegExp(webUrl.pattern);

    for (const [url, valid] of [["https://example.org/a", true], ["ftp://example.org/a", false], ["https:example.org", false]] as const) {
      assert.equal(published.test(url), valid, `schema: ${url}`);
      const text = stringify({ ...minimal.exercise, source: { citation: "C", url } });
      assert.equal(loadContent([{ path: "a.yaml", text }]).ok, valid, `loader: ${url}`);
    }
  });

  it("committed files match their source", async () => {
    const directory = join(packageRoot, "schemas");
    const expected = buildJsonSchemas();
    assert.deepEqual((await readdir(directory)).sort(), Object.keys(expected).map((kind) => `${kind}.schema.json`).sort());
    assert.deepEqual(Object.keys(expected).sort(), Object.keys(minimal).sort());
    for (const [kind, schema] of Object.entries(expected)) {
      const committed: unknown = JSON.parse(await readFile(join(directory, `${kind}.schema.json`), "utf8"));
      assert.deepEqual(committed, schema, `run "npm run schemas" to update ${kind}.schema.json`);
    }
  });
});
