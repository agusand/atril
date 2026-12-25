import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, describe, it } from "node:test";
import { fileURLToPath } from "node:url";
import { stringify } from "yaml";
import { library, minimal, reading, type Fields } from "./fixtures.ts";

const cli = fileURLToPath(new URL("../src/cli.ts", import.meta.url));
const examples = fileURLToPath(new URL("../examples", import.meta.url));
const root = mkdtempSync(join(tmpdir(), "academic-content-cli-"));
after(() => rmSync(root, { recursive: true }));

function execute(program: string, args: readonly string[]): { status: number | null; stdout: string; stderr: string } {
  const { status, stdout, stderr } = spawnSync(program, args, { cwd: root, encoding: "utf8", timeout: 60_000, windowsHide: true });
  return { status, stdout, stderr };
}
const run = (...args: readonly string[]) => execute(process.execPath, [cli, ...args]);
function git(...args: readonly string[]): void {
  const { status, stderr } = execute("git", ["-c", "user.name=T", "-c", "user.email=t@example.org", "-c", "commit.gpgsign=false", "-c", "core.autocrlf=false", ...args]);
  assert.equal(status, 0, stderr);
}
function write(folder: string, files: Readonly<Record<string, Fields>>): string {
  for (const [name, fields] of Object.entries(files)) {
    const path = join(root, folder, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, stringify(fields));
  }
  return folder;
}
const route = (...steps: readonly string[]) => ({ ...minimal.program, route: { stages: [{ id: "s", title: "Start", steps: steps.map((activity) => ({ activity })) }] } });

describe("check", () => {
  it("says that a folder is valid, and shows a warning with its file, place, reason and remedy without failing", () => {
    const folder = write("warned", { "task.yaml": minimal.activity });
    const { status, stdout, stderr } = run("check", folder);
    assert.deepEqual([status, stderr], [0, ""]);
    assert.match(stdout, /^warned: valid, 1 warning\n/);
    assert.match(stdout, /Activities that no route uses \(1\)\n {2}Why it matters: .+\n\n {2}task\.yaml, at id\n {4}.*\(task\).*\n {4}What to do: .+\n/);
  });

  it("fails with the errors of every folder, and still checks the others", () => {
    const folder = write("broken", { "task.yaml": { ...minimal.activity, prerequisites: [{ target: "activity:task", relation: "strict" }] } });
    const { status, stdout, stderr } = run("check", folder, examples);
    assert.deepEqual([status, stderr], [1, ""]);
    assert.match(stdout, /^broken: 1 error\n\n {2}task\.yaml, at prerequisites\[0\]\.target\n {4}The activity "task" requires itself\.\n {4}What to do: .+\n/);
    assert.match(stdout, /examples: valid/);
  });

  it("says what is missing when the folder or the command is wrong", () => {
    const missing = run("check", "nowhere");
    assert.deepEqual([missing.status, missing.stdout], [2, ""]);
    assert.match(missing.stderr, /nowhere/);
    for (const args of [[], ["chek"], ["check"], ["check", "x", "--sincee"], ["check", "x", "--since", "HEAD"], ["compare", "x"], ["coverage"], ["coverage", "x", "--program", "p"], ["compare", "x", "y", "--program", "p"]]) {
      const { status, stdout, stderr } = run(...args);
      assert.deepEqual([status, stdout], [2, ""], args.join(" "));
      assert.match(stderr, /check <folder>.*--program <program>/);
      assert.match(stderr, /compare <folder> --since <revision>/);
    }
  });
});

describe("the warnings of one program", () => {
  const program = (id: string) => ({ ...route("read"), id, route: { stages: [
    { id: "s", title: "Start", steps: [{ activity: "read" }] }, { id: "t", title: "Later", resources: [{ edition: "book/first" }, { edition: "other/first" }] },
  ] } });
  const files = { "work.yaml": library, "other.yaml": { ...minimal.work, id: "other" }, "read.yaml": reading, "mine.yaml": program("mine"), "old.yaml": program("old") };

  it("counts by program the works that are only planned, and says how to see them", () => {
    const { status, stdout, stderr } = run("check", write("two-programs", files));
    assert.deepEqual([status, stderr], [0, ""]);
    assert.match(stdout, /^two-programs: valid, 6 warnings\n/);
    assert.match(stdout, /Planned works that no checked edition backs \(4\)\n {2}Why it matters: .+\n\n {2}mine: 2\. To see them, add --program mine\n {2}old: 2\. To see them, add --program old\n$/);
  });

  it("shows only those of the program that is asked for, whole, and those of no program", () => {
    const folder = write("one-program", { ...files, "task.yaml": minimal.activity });
    const { status, stdout, stderr } = run("check", folder, "--program", "mine");
    assert.deepEqual([status, stderr], [0, ""]);
    assert.match(stdout, /^one-program: valid, 4 warnings in the program "mine" or in none\n/);
    assert.match(stdout, /mine\.yaml, at route\.stages\[1\]\.resources\[1\]\.edition\n/);
    assert.match(stdout, /task\.yaml, at id\n/);
    assert.doesNotMatch(stdout, /old/);
  });

  it("looks for the program in every folder, and says which ones there are if none has it", () => {
    const folder = write("found", files);
    const found = run("check", folder, examples, "--program", "mine");
    assert.deepEqual([found.status, found.stderr], [0, ""]);
    assert.match(found.stdout, /examples: valid, without the program "mine"\n$/);
    const missing = run("check", folder, "--program", "mina");
    assert.deepEqual([missing.status, missing.stdout], [2, 'found: valid, without the program "mina"\n']);
    assert.match(missing.stderr, /^There is no program "mina"\. There are: mine, old\.\n$/);
  });

  it("still shows every error, because the files are valid only together", () => {
    const folder = write("one-wrong", { ...files, "task.yaml": { ...minimal.activity, prerequisites: [{ target: "activity:task", relation: "strict" }] } });
    const { status, stdout } = run("check", folder, "--program", "mine");
    assert.equal(status, 1);
    assert.match(stdout, /^one-wrong: 1 error\n\n {2}task\.yaml/);
  });
});

describe("compare", () => {
  const read = { ...reading, title: "Kepler" };

  it("tells what two folders have different and what it means for who studied it, and fails only if something is unaccounted for", () => {
    const before = write("one", { "work.yaml": library, "read.yaml": read, "program.yaml": route("read") });
    const same = run("compare", before, before);
    assert.deepEqual(same, { status: 0, stdout: "Nothing changed.\n", stderr: "" });

    const renamed = write("two", { "work.yaml": library, "read.yaml": { ...read, title: "Newton" }, "program.yaml": route("read") });
    const fine = run("compare", before, renamed);
    assert.deepEqual([fine.status, fine.stderr], [0, ""]);
    assert.match(fine.stdout, /^Renamed or in other words \(1\)\n {2}What was studied: .+\n {4}activity "read": from "Kepler" to "Newton"\n$/);

    const lost = run("compare", before, write("three", { "work.yaml": library, "program.yaml": route() }));
    assert.deepEqual([lost.status, lost.stderr], [1, ""]);
    assert.match(lost.stdout, /^Taken away without an entry in the ledger \(1\)\n {2}What was studied: .+\n {4}activity "read" \(Kepler\)\n/);
  });

  it("says of a split that no part appears as done, and how to keep what was marked", () => {
    const [before, after] = [{ "a.yaml": { ...minimal.activity, id: "a" } }, { "b.yaml": { ...minimal.activity, id: "b" }, "c.yaml": { ...minimal.activity, id: "c" } }];
    const to = ["activity:b", "activity:c"].map((target) => ({ target, equivalence: "full" }));
    const changes = { ...minimal.changes, changes: [{ ...minimal.changes.changes[0], from: "activity:a", to }] };
    const { status, stdout, stderr } = run("compare", write("whole", before), write("split", { ...after, "changes.yaml": changes }));
    assert.deepEqual([status, stderr], [0, ""]);
    assert.match(stdout, /^Split \(1\)\n {2}What was studied: the mark goes to none of the parts, not even with full.+leave the old identifier in one of the parts\.\n {4}activity "a" .+\n$/);
  });

  it("compares the working tree with a revision, also from a folder inside the repository", () => {
    git("init", "--quiet");
    write("repo/content", { "work.yaml": library, "leídas/read.yaml": { ...read, title: "Órbitas" }, "program.yaml": route("read") });
    git("add", "repo");
    git("commit", "--quiet", "-m", "First");
    assert.equal(run("compare", "repo/content", "--since", "HEAD").stdout, "Nothing changed.\n");
    write("repo/content", { "leídas/read.yaml": { ...read, title: "Newton" } });
    assert.match(run("compare", "repo/content", "--since", "HEAD").stdout, /from "Órbitas" to "Newton"/);

    const unknown = run("compare", "repo/content", "--since", "no-such");
    assert.deepEqual([unknown.status, unknown.stdout], [2, ""]);
    assert.match(unknown.stderr, /no-such/);
    const empty = run("compare", write("repo/new", { "task.yaml": minimal.activity }), "--since", "HEAD");
    assert.deepEqual([empty.status, empty.stdout], [2, ""]);
    assert.match(empty.stderr, /no .*yaml files.*HEAD/i);
  });

  it("accepts an older version that today's rules between files would refuse, and not a new one", () => {
    const wrong = write("loop", { "task.yaml": { ...minimal.activity, prerequisites: [{ target: "activity:task", relation: "strict" }] } });
    const right = write("no-loop", { "task.yaml": minimal.activity });
    assert.deepEqual(run("compare", wrong, right), { status: 0, stdout: "Nothing changed.\n", stderr: "" });
    const refused = run("compare", right, wrong);
    assert.equal(refused.status, 1);
    assert.match(refused.stdout, /^loop: 1 error\n/);
  });
});

describe("coverage", () => {
  it("shows a program in one table, with what is only planned", () => {
    const phase = { objectives: ["Say why."], steps: [{ activity: "read" }], closing: "derive" };
    const stages = [
      { id: "one", title: "First", phases: [{ id: "p", title: "P", ...phase }, { id: "q", title: "Q" }] },
      { id: "essay", title: "Essay", steps: [{ activity: "task" }] },
      { id: "two", title: "Second", resources: [{ edition: "book/first", parts: ["ch1"] }, { edition: "book/first", parts: ["ch2"] }] },
    ];
    const folder = write("covered", { "catalogue/works/work.yaml": library, "read.yaml": { ...reading, objectives: ["Say how."] }, "derive.yaml": minimal.exercise, "task.yaml": minimal.activity, "program.yaml": { ...minimal.program, route: { stages } } });
    const { status, stdout, stderr } = run("coverage", folder);
    assert.deepEqual([status, stderr], [0, ""]);
    assert.equal(stdout, [
      "Program (program 0.1.0)", "",
      "| Stage     | Phases | Readings | Other activities | Problems | Objectives | Only planned             |",
      "| --------- | ------ | -------- | ---------------- | -------- | ---------- | ------------------------ |",
      "| 1. First  | 2      | 1        | 0                | 1        | 2 of 3     | 1 phase without readings |",
      "| 2. Essay  | 0      | 0        | 1                | 0        | 0 of 1     |                          |",
      "| 3. Second | 0      | 0        | 0                | 0        | -          | The whole stage: 1 work  |",
      "| Total     | 2      | 1        | 1                | 1        | 2 of 4     | 1 stage                  |", "",
      "The catalogue has 1 work, in covered/catalogue/works. Any program can use it.", "",
    ].join("\n"));
  });

  it("says so when a program has no route", () => {
    assert.equal(run("coverage", write("bare", { "program.yaml": minimal.program })).stdout, "Program (program 0.1.0)\n\nIt has no route.\n");
  });
});
