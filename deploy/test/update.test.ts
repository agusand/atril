import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, cpSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { RELEASED, uncommittedIn } from "../src/assemble.ts";
import { releasesIn } from "../src/home.ts";
import { activate, place, pretend, repository } from "./fixtures.ts";
import { it } from "./it.ts";

it("tests what was deployed without tests in the next update that does not skip them", async (t) => {
  const { home } = await place(t);
  const project = join(home.folder, "..", "proyecto");
  for (const path of ["deploy/src", "packages/server/src", "packages/server/package.json", "packages/tutor/src", "package.json", ".gitignore"]) {
    cpSync(join(repository, path), join(project, path), { recursive: true });
  }
  for (const path of ["content", "packages/web/dist"]) mkdirSync(join(project, path), { recursive: true });
  symlinkSync(join(repository, "node_modules"), join(project, "node_modules"), "junction");
  // An npm that finds everything well, and writes down what it was asked.
  const asked = join(project, "..", "asked.txt");
  const npm = join(project, "..", "npm.cjs");
  writeFileSync(npm, `require("node:fs").appendFileSync(${JSON.stringify(asked)}, process.argv.slice(4).join(" ") + "\\n");`);
  const git = (...args: string[]) => {
    const { status, stderr } = spawnSync("git", ["-C", project, "-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...args], { encoding: "utf8" });
    assert.equal(status, 0, stderr);
  };
  /** Updates until it needs the study, which does not exist, so nothing is installed. Then uses the release as if it had been. */
  const update = (...options: string[]): string[] => {
    writeFileSync(asked, "");
    git("add", "--all");
    // The names of the releases have the commit, so there is one for each.
    git("commit", "--quiet", "--allow-empty", "--message", "Change");
    const { status, stderr } = spawnSync(process.execPath, [join(project, "deploy/src/cli.ts"), "actualizar", ...options], {
      encoding: "utf8", env: { ...process.env, ATRIL_HOME: home.folder, npm_execpath: npm },
    });
    assert.equal(status, 1);
    assert.match(stderr, /No pude hacer una copia del estudio[^]*npm run deploy --prefix .*proyecto.* -- --primera-vez/);
    assert.match(stderr, /No cambié nada/);
    const made = releasesIn(home).find((id) => !known.has(id));
    assert.ok(made, stderr);
    known.add(made);
    activate(home, made);
    return readFileSync(asked, "utf8").split("\n").filter((line) => line.startsWith("run test"));
  };
  const known = new Set(["0"]);
  git("init", "--quiet");
  pretend(home, "0", { backupFails: true });
  activate(home, "0");

  const [content, tutor, server, web, deploy] = ["run test --workspace academic-content", "run test --workspace tutor", "run test --workspace server", "run test --workspace web", "run test:deploy"];
  assert.deepEqual(update(), [content, tutor, server, web, deploy]);
  assert.deepEqual(update(), []);
  appendFileSync(join(project, "packages/tutor/src/tutor.ts"), "\n// Changed.\n");
  assert.deepEqual(update(), [tutor, server, web, deploy]);
  appendFileSync(join(project, "packages/server/src/cli.ts"), "\n// Changed.\n");
  assert.deepEqual(update("--sin-pruebas"), []);
  assert.deepEqual(update("--sin-pruebas"), []);
  assert.deepEqual(update(), [server, web, deploy]);
  assert.deepEqual(update(), []);

  // What does not go into the release says nothing of it.
  mkdirSync(join(project, "odd"));
  writeFileSync(join(project, "odd", "nota.md"), "x");
  mkdirSync(join(project, "packages/server/test"), { recursive: true });
  writeFileSync(join(project, "packages/server/test/nota.test.ts"), "// x\n");
  assert.deepEqual(uncommittedIn(project, RELEASED), []);
  appendFileSync(join(project, "deploy/src/cli.ts"), "\n// Changed.\n");
  // It says how the application is built.
  appendFileSync(join(project, "package.json"), "\n");
  assert.deepEqual(uncommittedIn(project, RELEASED), ["deploy/src/cli.ts", "package.json"]);

  // What an answer said when it was seen has to be in Git.
  writeFileSync(asked, "");
  const releases = releasesIn(home);
  writeFileSync(join(project, "content", "física nueva.yaml"), "x: 1\n");
  const { status, stderr } = spawnSync(process.execPath, [join(project, "deploy/src/cli.ts"), "actualizar"], { encoding: "utf8", env: { ...process.env, ATRIL_HOME: home.folder, npm_execpath: npm } });
  assert.equal(status, 1);
  assert.match(stderr, /content\/física nueva\.yaml[^]*Atril sigue como estaba/);
  assert.equal(readFileSync(asked, "utf8"), "");
  assert.deepEqual(releasesIn(home), releases);
});
