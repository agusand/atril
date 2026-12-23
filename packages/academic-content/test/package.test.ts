import assert from "node:assert/strict";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { stringify } from "yaml";
import { buildJsonSchemas, loadContent, loadContentDirectory } from "../src/index.ts";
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
