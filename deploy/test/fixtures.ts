import { spawn } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import { ask } from "../src/control.ts";
import { freePort } from "../src/free-port.ts";
import { folderOf, homeFrom, readReleases, writeJson, type Home, type Release, type Releases } from "../src/home.ts";

// The person uses Atril in this computer. The commands of a test that does not say where take these folders, and never theirs.
const nowhere = mkdtempSync(join(tmpdir(), "atril-nowhere-"));
for (const [name, folder] of [["LOCALAPPDATA", "local"], ["APPDATA", "roaming"], ["ATRIL_HOME", "program"], ["GH_CONFIG_DIR", "gh"]] as const) {
  process.env[name] = join(nowhere, folder);
  mkdirSync(join(nowhere, folder));
}
// Nor their account of GitHub.
for (const name of ["GH_TOKEN", "GITHUB_TOKEN"]) delete process.env[name];
process.once("exit", () => { rmSync(nowhere, { recursive: true, force: true }); });

export const repository = fileURLToPath(new URL("../..", import.meta.url));

export interface Place {
  home: Home;
  data: string;
  url: string;
  /** What Windows does: starts the launcher in a process of its own. */
  start: () => void;
}

/** An installation of its own, in the temporary directory, and in a free port. */
export async function place(t: TestContext): Promise<Place> {
  const root = mkdtempSync(join(tmpdir(), "atril con espacio-"));
  const home = homeFrom({ ATRIL_HOME: join(root, "programa") });
  const data = join(root, "estudio");
  const port = await freePort();
  writeJson(home.config, { dataDirectory: data, port, publicAddress: null, second: null, startsWithWindows: true });
  copyFileSync(new URL("../src/launcher.mjs", import.meta.url), home.launcher);
  t.after(async () => {
    await ask(home, "stop");
    // What sends the copies ends by itself, and Windows does not delete the folder in which it works. In a busy computer that takes a while.
    rmSync(root, { recursive: true, force: true, maxRetries: 25, retryDelay: 200 });
  });
  const start = () => { spawn(process.execPath, [home.launcher, "supervise"], { cwd: home.folder, detached: true, stdio: "ignore", windowsHide: true }).unref(); };
  return { home, data, url: `http://127.0.0.1:${port}/`, start };
}

/** How the service of a pretended release behaves. */
export interface Pretended {
  /** What it says before it ends with `code` when it is started. */
  falls?: { code: number; says: string };
  /** The release that it says to be, if it is not itself. */
  serves?: string;
  backupFails?: boolean;
  /** What it says of the copy that it makes. */
  backupSays?: string;
  /** What it says when it cannot recover the study. */
  cannotRecover?: string;
  /** It offers a copy to recover, and then cannot put it back, for this reason. */
  cannotPutBack?: string;
  /** It answers, except about the study of its program: something there is of another version. */
  cannotRead?: boolean;
  databaseVersion?: number;
}

/** A release with a service that answers like the real one in what the deployment looks at, and writes down how it is called. */
export function pretend(home: Home, id: string, {
  falls, serves = id, backupFails = false, backupSays = "Copy: personal-2027-01-15T08-01-40-000Z.db, with 3 changes.", cannotRecover, cannotPutBack, cannotRead = false, databaseVersion = 1,
}: Pretended = {}): void {
  const folder = folderOf(home, id);
  const [server, deploy] = [join(folder, "packages/server/src"), join(folder, "deploy/src")];
  for (const path of [server, deploy]) mkdirSync(path, { recursive: true });
  for (const entry of ["cli.ts", "keep-running.ts"]) writeFileSync(join(deploy, entry), `await import(${JSON.stringify(new URL(`../src/${entry}`, import.meta.url).href)});`);
  writeFileSync(join(server, "cli.ts"), `
    import { appendFileSync } from "node:fs";
    import { createServer } from "node:http";
    const [command, ...args] = process.argv.slice(2);
    const option = (name) => args[args.indexOf("--" + name) + 1];
    appendFileSync(${JSON.stringify(join(home.folder, "calls.txt"))}, ${JSON.stringify(id)} + " " + [command, ...args].join(" ") + "\\n");
    const falls = ${JSON.stringify(falls ?? null)};
    if (command === "backup") {
      if (${backupFails}) { console.error("personal.db is damaged: row 1."); process.exit(1); }
      console.log(${JSON.stringify(backupSays)});
    } else if (command === "recover") {
      const answer = ${JSON.stringify(cannotPutBack ?? null)} && await new Promise((resolve) => { process.stdin.once("data", (text) => resolve(String(text))); process.stdin.once("end", () => resolve("")); });
      if (answer !== null) console.log("The copy to put back is of January 15, 2027 and has 3 changes: C:\\\\x.db.");
      if (answer === "") console.log("Write yes to put this copy back: Nothing was changed.");
      else { console.error(answer === null ? ${JSON.stringify(cannotRecover ?? "")} : ${JSON.stringify(cannotPutBack ?? "")}); process.exitCode = 1; }
    }
    else if (command === "restore") console.log("Restored 3 changes in x.");
    else if (falls) { console.error(falls.says); process.exitCode = falls.code; }
    else {
      const answers = {
        "/release.json": ${JSON.stringify(JSON.stringify({ id: serves }))}, "/": '<script src="/assets/a.js"></script>', "/assets/a.js": "1",
        "/api/1/content": '{"contentFingerprint":"f","programs":[{"id":"physics"}]}',
        ${cannotRead ? "" : `"/api/1/programs/physics/study": "{}",`}
      };
      let isHung = false;
      const server = createServer((request, response) => {
        if (isHung) return;
        if (request.url === "/hang") isHung = true;
        if (request.url === "/fall") process.exit(1);
        const found = answers[request.url];
        response.statusCode = found === undefined ? 404 : 200;
        response.end(found);
      }).listen(Number(option("port")), "127.0.0.1");
      process.once("SIGTERM", () => { server.close(); server.closeAllConnections(); });
    }`);
  const release: Release = { id, builtAt: "2027-01-15T08:00:00.000Z", commit: "abc1234", hasUncommitted: false, databaseVersion, sources: {}, tested: {} };
  writeJson(join(folder, "release.json"), release);
}

export function activate(home: Home, active: string, previous: string | null = null): Releases | undefined {
  writeJson(home.state, { active, previous, copyBefore: null });
  return readReleases(home);
}

/** Which release answers, or undefined when nothing does. */
export async function served(url: string): Promise<string | undefined> {
  try {
    const answer: unknown = await (await fetch(`${url}release.json`, { signal: AbortSignal.timeout(2000) })).json();
    return typeof answer === "object" && answer !== null && "id" in answer && typeof answer.id === "string" ? answer.id : undefined;
  } catch {
    return undefined;
  }
}

/** Whether a process is there, by its number. */
export function isAlive(pid: number): boolean {
  try {
    return process.kill(pid, 0);
  } catch {
    return false;
  }
}

/** Waits for something that has to happen. The limit is only for when it does not. */
export async function until(isSo: () => Promise<boolean>): Promise<void> {
  const limit = Date.now() + 60_000;
  while (!await isSo()) {
    if (Date.now() > limit) throw new Error("It did not happen.");
    await new Promise((resolve) => { setTimeout(resolve, 20); });
  }
}
