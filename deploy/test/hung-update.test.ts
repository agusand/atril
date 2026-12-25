import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { cpSync, existsSync, readFileSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { text } from "node:stream/consumers";
import { pathToFileURL } from "node:url";
import { readReleases, releasesIn } from "../src/home.ts";
import { activate, isAlive, place, pretend, repository, served, until } from "./fixtures.ts";
import { it } from "./it.ts";

it("ends an update that hangs, with all that it started, says which step it was and leaves Atril as it was", async (t) => {
  const { home, url, start } = await place(t);
  pretend(home, "old");
  const before = activate(home, "old");
  start();
  await until(async () => await served(url) === "old");

  const project = join(home.folder, "..", "proyecto");
  for (const path of ["deploy/src", "packages/server/src", "packages/server/package.json", "package.json", ".gitignore"]) cpSync(join(repository, path), join(project, path), { recursive: true });
  symlinkSync(join(repository, "node_modules"), join(project, "node_modules"), "junction");
  for (const args of [["init", "--quiet"], ["add", "--all"], ["commit", "--quiet", "--message", "x"]]) {
    const { status, stderr } = spawnSync("git", ["-C", project, "-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...args], { encoding: "utf8" });
    assert.equal(status, 0, stderr);
  }
  // The tests of a part, which wait for ever in a process of a process, as those of npm do.
  const pids = join(home.folder, "pids.txt");
  const npm = join(home.folder, "npm.cjs");
  const waits = `require("node:fs").appendFileSync(${JSON.stringify(pids)}, process.pid + "\\n"); setInterval(() => {}, 1000);`;
  writeFileSync(npm, `if (process.argv.includes("test") || process.argv.includes("test:deploy")) {
    require("node:child_process").spawn(process.execPath, ["-e", ${JSON.stringify(waits)}], { stdio: "inherit" }); ${waits} }`);

  const child = spawn(process.execPath, ["--input-type=module", "-e", `
    const { update } = await import(${JSON.stringify(pathToFileURL(join(project, "deploy/src/update.ts")).href)});
    const { homeFrom } = await import(${JSON.stringify(pathToFileURL(join(project, "deploy/src/home.ts")).href)});
    const { readConfig } = await import(${JSON.stringify(pathToFileURL(join(project, "deploy/src/config.ts")).href)});
    const home = homeFrom(process.env);
    await update(home, readConfig(home), { isFirst: false, skipTests: false, pace: { slowMs: 2000, limitMs: 5000 } }).catch((error) => { console.error(error.message); process.exitCode = 1; });
  `], { env: { ...process.env, ATRIL_HOME: home.folder, npm_execpath: npm }, stdio: ["ignore", "pipe", "pipe"] });
  const startedHere = () => existsSync(pids) ? readFileSync(pids, "utf8").trim().split("\n").map(Number) : [];
  // Only if it fails.
  t.signal.addEventListener("abort", () => {
    child.kill();
    for (const pid of startedHere().filter(isAlive)) process.kill(pid);
  });
  const [stdout, stderr] = await Promise.all([text(child.stdout), text(child.stderr), once(child, "exit")]);
  assert.equal(child.exitCode, 1, stderr);
  assert.match(stderr, /tardó más de/, stdout);
  assert.match(stdout, /· Pruebo academic-content… \n {2}Lleva 2 segundos, más que lo de siempre\. Sigo esperando: si a los 5 segundos no terminó, lo corto y te digo qué hacer\.\n/);
  assert.match(stdout, /no salió\.\n$/);
  assert.equal(stderr, '"Pruebo academic-content" tardó más de 5 segundos, así que lo corté, con los programas que había abierto.\n' +
    "Suele pasar cuando la computadora está muy ocupada. Cerrá lo que no uses y probá de nuevo con el mismo comando.\n" +
    "Si se vuelve a cortar en el mismo paso, algo quedó esperando: mostrale este mensaje a quien te ayuda con el programa.\n\nNo cambié nada: Atril sigue como estaba.\n");
  const started = startedHere();
  assert.equal(started.length, 2);
  await until(() => Promise.resolve(!started.some(isAlive)));
  assert.equal(await served(url), "old");
  assert.deepEqual(readReleases(home), before);
  assert.deepEqual(releasesIn(home), ["old"]);
  assert.ok(!existsSync(home.rehearsal));
});
