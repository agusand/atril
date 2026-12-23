import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, it } from "node:test";
import { stringify } from "yaml";
import { loadContent, loadContentDirectory } from "../src/index.ts";
import { assertProblem, minimal, reading, reject } from "./fixtures.ts";

function rejectText(text: string) {
  const result = loadContent([{ path: "bad.yaml", text }]);
  assert.ok(!result.ok);
  return result.problems;
}

async function withDirectory(use: (root: string) => Promise<void>): Promise<void> {
  const root = await mkdtemp(join(tmpdir(), "academic-content-"));
  try {
    await use(root);
  } finally {
    await rm(root, { recursive: true });
  }
}

describe("untrusted content", () => {
  for (const tag of ["!!js/function 'function () {}'", "!!python/object/apply:os.system ['x']", "!custom x", "!!binary aGk=", "!!set {a}"]) {
    it(`refuses the YAML tag in ${tag}`, () => {
      const problems = rejectText(`format: 1\nkind: activity\nid: task\ntype: project\ntitle: ${tag}\n`);
      assert.equal(problems[0]?.code, "invalid-yaml");
      assert.match(problems[0]?.message ?? "", /tag/i);
    });
  }

  it("refuses fields that name the prototype and leaves it untouched", () => {
    const problems = rejectText("format: 1\nkind: activity\nid: task\ntype: project\ntitle: T\n__proto__: { polluted: true }\n");
    assert.equal(problems[0]?.path, "__proto__");
    assert.equal("polluted" in {}, false);
    assert.equal(rejectText("format: 1\nkind: constructor\n")[0]?.code, "unknown-kind");
  });

  it("reports nesting too deep to process instead of throwing", () => {
    assert.equal(rejectText(`format: 1\nkind: activity\ntitle: ${"[".repeat(20_000)}${"]".repeat(20_000)}\n`)[0]?.code, "invalid-yaml");
  });

  for (const [name, text] of [
    ["a list", "format: &a [*a]\n"],
    ["nested areas", "format: 1\nkind: program\nid: p\nversion: 0.1.0\ntitle: T\nareas: &a [{ id: x, title: X, areas: *a }]\n"],
  ] as const) {
    it(`reports an alias that contains itself in ${name} instead of throwing`, () => {
      const problems = rejectText(text);
      assert.deepEqual(problems.map(({ code, file }) => [code, file]), [["invalid-yaml", "bad.yaml"]]);
      assert.match(problems[0]?.message ?? "", /alias/i);
      assert.match(problems[0]?.remedy ?? "", /instead of using YAML aliases/);
    });
  }

  for (const edition of ["../secret", "book/../../secret", "C:/secret", "/etc/passwd", "file:///etc/passwd"]) {
    it(`refuses ${edition} as a reference`, () => {
      assertProblem(reject({ ...reading, resources: [{ edition }] }), {
        code: "invalid-shape", path: "resources[0].edition", says: /not valid/, remedy: /<work>\/<edition>/,
      });
    });
  }

  it("does not follow links out of the content directory", async () => {
    await withDirectory(async (base) => {
      const root = join(base, "content");
      const outside = join(base, "outside");
      await mkdir(root);
      await mkdir(outside);
      await writeFile(join(root, "task.yaml"), stringify(minimal.activity));
      await writeFile(join(outside, "secret.yaml"), stringify(minimal.program));
      await symlink(outside, join(root, "link"), "junction");
      const result = await loadContentDirectory(root);
      assert.ok(result.ok);
      assert.equal(result.content.programs.size, 0);
    });
  });
});

describe("failures", () => {
  it("reports an unreadable file with the errors of the others and returns no content", async () => {
    await withDirectory(async (root) => {
      await writeFile(join(root, "a.yaml"), Buffer.from([0x66, 0xff, 0xfe]));
      await writeFile(join(root, "b.yaml"), stringify({ ...minimal.activity, type: "nap" }));
      await writeFile(join(root, "c.yaml"), stringify(minimal.program));
      const result = await loadContentDirectory(root);
      assert.ok(!result.ok);
      assert.equal("content" in result, false);
      assert.deepEqual(result.problems.map(({ file, code }) => [file, code]), [["a.yaml", "unreadable-file"], ["b.yaml", "invalid-shape"]]);
      assert.match(result.problems[0]?.remedy ?? "", /UTF-8/);
    });
  });

  it("does not report broken references that an unreadable file could explain", async () => {
    await withDirectory(async (root) => {
      await writeFile(join(root, "book.yaml"), Buffer.from([0xff]));
      await writeFile(join(root, "read.yaml"), stringify(reading));
      const result = await loadContentDirectory(root);
      assert.ok(!result.ok);
      assert.deepEqual(result.problems.map((problem) => problem.code), ["unreadable-file"]);
    });
  });

  it("reports a very large number of problems", () => {
    const exercises = Array.from({ length: 200_000 }, (_, index) => `e${index}`);
    assert.equal(reject({ ...minimal.activity, exercises }).length, exercises.length);
  });
});
