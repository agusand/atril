import { fork } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import { get, type IncomingMessage } from "node:http";
import { join } from "node:path";
import { json } from "node:stream/consumers";
import { howTo } from "./command.ts";
import type { Config } from "./config.ts";
import { filesOf } from "./github/connection.ts";
import { fieldsOf, folderOf, Problem, type Home } from "./home.ts";
import { run, type Ended } from "./run.ts";
import { OF_A_NEWER_VERSION, reasonIn } from "./spanish.ts";

// How the study service of a release is used: only through its own commands and its address.

/** The end of what the service says when it falls is what explains it. */
const LONGEST_SAID = 4000;
/** It answers what it was answering and ends a copy that it was making. Ending it is safe too. */
const STOP_MS = 10_000;
const ANSWER_MS = 5000;
/** For a command of the service. Copying the study or putting it back takes seconds. */
const COMMAND_MS = 10 * 60_000;
/** How long an answer that is not right has to go on, to be sure of it. */
const SURE_MS = 2000;
const NO_ANSWER = "No contesta.";
/** Services from before the check of the start say it only when they are asked for the study. */
const CANNOT_READ = "El servicio contesta, pero no puede leer tu estudio. No quiere decir que esté dañado: puede tener algo de otra versión de Atril.";

export interface Running {
  ended: Promise<{ code: number | null; said: string }>;
  stop: () => Promise<void>;
}

export interface CommandResult {
  isWell: boolean;
  stdout: string;
  stderr: string;
}

/** What lives for a moment has less room, so it is cleaned more often. For one person that is not noticed, and it takes 15 to 40 MB less. */
const LESS_MEMORY = ["--max-semi-space-size=1"];

/** What Node compiles stays with the release, for the next start: see `launcher.mjs`. The repository is left as it is. */
function environmentFor(folder: string): NodeJS.ProcessEnv {
  return existsSync(join(folder, "release.json")) ? { ...process.env, NODE_COMPILE_CACHE: join(folder, "cache") } : process.env;
}

function cliOf(folder: string): string {
  return join(folder, "packages", "server", "src", "cli.ts");
}

/** For a release that has this same code: each one starts its own service, and an older one may not know all of these options. */
export function startArguments(home: Home, folder: string, { dataDirectory, port, publicAddress, second }: Config): string[] {
  return [
    "start", "--unattended", "--data", dataDirectory, "--content", join(folder, "content"), "--web", join(folder, "web"), "--port", String(port),
    "--recover-command", howTo(home, "recuperar"),
    // Also without a connection, because there can be one later. Nobody sends the copies of a rehearsal, or asks its tutor.
    ...(dataDirectory === home.rehearsal ? [] : ["--outside-copies", filesOf(home).state, "--tutor", home.tutor]),
    ...(publicAddress === null ? [] : ["--public", publicAddress]), ...(second === null ? [] : ["--second", second]),
  ];
}

/** Starts the service of a release. It stops when this process ends, in whatever way. */
export function launch(home: Home, folder: string, args: readonly string[]): Running {
  const child = fork(cliOf(folder), [...args], {
    cwd: home.folder, execArgv: ["--import", new URL("leash.ts", import.meta.url).href, ...LESS_MEMORY], env: environmentFor(folder), silent: true, windowsHide: true,
  });
  let said = "";
  child.stdout?.resume();
  child.stderr?.setEncoding("utf8").on("data", (text: string) => { said = (said + text).slice(-LONGEST_SAID); });
  // Not `close`: it never comes after closing the channel from here.
  const ended = Promise.all([once(child, "exit"), child.stderr === null ? undefined : once(child.stderr, "close")]).then(() => ({ code: child.exitCode, said }));
  const stop = async () => {
    if (child.connected) child.disconnect();
    const impatience = setTimeout(() => child.kill("SIGKILL"), STOP_MS);
    await ended;
    clearTimeout(impatience);
  };
  return { ended, stop };
}

/** Runs one of its commands until it ends, or until the signal ends it. That is as safe as a power cut, which the service is made for. */
export async function runCommand(folder: string, args: readonly string[], { input = "", signal = AbortSignal.timeout(COMMAND_MS) }: { input?: string; signal?: AbortSignal } = {}): Promise<CommandResult> {
  let ended: Ended;
  try {
    ended = await run(process.execPath, [cliOf(folder), ...args], { signal, input, env: environmentFor(folder) });
  } catch (error) {
    if (!(error instanceof DOMException && error.name === "TimeoutError")) throw error;
    throw new Problem("Lo que había que hacer con el estudio tardó demasiado, así que lo corté. No se borró nada. La computadora puede estar muy ocupada: probá de nuevo en un rato.", { cause: error });
  }
  const { status, stdout, stderr } = ended;
  return { isWell: status === 0, stdout, stderr };
}

/**
 * Copies the study to its own folder of copies, with the service running or not. Null when nothing is recorded yet. The second
 * folder is for the service, which does it when it starts: a disk that is not connected should not stop an update.
 */
export async function copyStudy(home: Home, id: string, { dataDirectory }: Config, signal?: AbortSignal): Promise<string | null> {
  const { isWell, stdout, stderr } = await runCommand(folderOf(home, id), ["backup", "--data", dataDirectory], signal === undefined ? {} : { signal });
  if (!isWell) throw new Problem(`No pude hacer una copia del estudio. ${reasonIn(stderr)}`);
  // Only the line of this copy: a warning after it can name another one.
  const [, name] = /^Copy: (personal-\S+?\.db),/.exec(stdout) ?? [];
  if (name !== undefined) return join(dataDirectory, "backups", name);
  if (stdout.includes("nothing is recorded yet")) return null;
  throw new Problem(`La copia del estudio terminó, pero no entiendo cómo se llama: ${stdout.trim()}`);
}

/** Whether the service of a release is there. It asks for the smallest thing, and nothing of the study. */
export async function isAnswering(url: string, id: string): Promise<boolean> {
  try {
    // Not `fetch`, which takes more memory: this runs all the time that Atril does.
    const answer = await new Promise<IncomingMessage>((resolve, reject) => {
      get(new URL("release.json", url), { agent: false, signal: AbortSignal.timeout(ANSWER_MS) }, resolve).on("error", reject);
    });
    return answer.statusCode === 200 && fieldsOf(await json(answer), "release.json")["id"] === id;
  } catch {
    return false;
  }
}

/** Whether the reason that a release does not work is that the study has something of a newer one. */
export function isOlderThanStudy(problem: string): boolean {
  return problem.includes(OF_A_NEWER_VERSION) || problem.includes(CANNOT_READ);
}

/** Why a release is not answering well at an address. Undefined when it is. */
export async function whyNotServing(url: string, id: string): Promise<string | undefined> {
  const get = (path: string) => fetch(new URL(path, url), { headers: { accept: "*/*" }, signal: AbortSignal.timeout(ANSWER_MS) });
  try {
    const own = await get("release.json");
    const served = own.ok ? fieldsOf(await own.json(), "release.json")["id"] : undefined;
    if (served !== id) return "Contesta otra cosa, y no la versión que tenía que contestar.";
    const page = await (await get("")).text();
    const pieces = [...page.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].flatMap(([, path]) => path ?? []);
    if (pieces.length === 0) return "La página de Atril llegó vacía.";
    for (const path of pieces) {
      const piece = await get(path);
      // Only whether it is there. One that is not read stays open until the limit, and the command waits for it.
      await piece.body?.cancel();
      if (!piece.ok) return `A la página de Atril le falta ${path}.`;
    }
    const content = await get("api/1/content");
    const { contentFingerprint, programs } = content.ok ? fieldsOf(await content.json(), "content") : {};
    if (typeof contentFingerprint !== "string" || !Array.isArray(programs)) return "El servicio contesta, pero sin los programas de estudio.";
    // What is recorded is read only when it is asked for, and another version may have recorded something that this one does not know.
    for (const program of programs) {
      const { id: name } = fieldsOf(program, "content");
      const study = await get(`api/1/programs/${encodeURIComponent(String(name))}/study`);
      await study.arrayBuffer();
      if (!study.ok) return CANNOT_READ;
    }
    return undefined;
  } catch {
    return NO_ANSWER;
  }
}

/**
 * Follows a release that was just started. While nothing answers, it can still be starting. When something answers and it is not
 * right, it is given a moment and no more: waiting longer would only leave the person without Atril.
 */
export function followStart(url: string, id: string): () => Promise<{ status: "well" } | { status: "waiting" | "wrong"; why: string }> {
  let wrongSince: number | undefined;
  return async () => {
    const why = await whyNotServing(url, id);
    if (why === undefined) return { status: "well" };
    wrongSince = why === NO_ANSWER ? undefined : wrongSince ?? Date.now();
    return { status: wrongSince !== undefined && Date.now() - wrongSince >= SURE_MS ? "wrong" : "waiting", why };
  };
}
