import { fork, spawnSync } from "node:child_process";
import { once } from "node:events";
import { join } from "node:path";
import { howTo } from "./command.ts";
import type { Config } from "./config.ts";
import { fieldsOf, folderOf, Problem, type Home } from "./home.ts";
import { reasonIn } from "./spanish.ts";

// How the study service of a release is used: only through its own commands and its address.

/** The end of what the service says when it falls is what explains it. */
const LONGEST_SAID = 4000;
/** It answers what it was answering and ends a copy that it was making. Ending it is safe too. */
const STOP_MS = 10_000;

export interface Running {
  ended: Promise<{ code: number | null; said: string }>;
  stop: () => Promise<void>;
}

export interface CommandResult {
  isWell: boolean;
  stdout: string;
  stderr: string;
}

function cliOf(folder: string): string {
  return join(folder, "packages", "server", "src", "cli.ts");
}

export function startArguments(home: Home, folder: string, { dataDirectory, port, publicAddress, second }: Config): string[] {
  return [
    "start", "--unattended", "--data", dataDirectory, "--content", join(folder, "content"), "--web", join(folder, "web"), "--port", String(port),
    "--recover-command", howTo(home, "recuperar"),
    ...(publicAddress === null ? [] : ["--public", publicAddress]), ...(second === null ? [] : ["--second", second]),
  ];
}

/** Starts the service of a release. It stops when this process ends, in whatever way. */
export function launch(home: Home, folder: string, args: readonly string[]): Running {
  const child = fork(cliOf(folder), [...args], {
    cwd: home.folder, execArgv: ["--import", new URL("leash.ts", import.meta.url).href], silent: true, windowsHide: true,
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

/** Runs one of its commands until it ends. */
export function runCommand(folder: string, args: readonly string[], input = ""): CommandResult {
  const { status, stdout, stderr, error } = spawnSync(process.execPath, [cliOf(folder), ...args], { encoding: "utf8", input, windowsHide: true });
  if (error !== undefined) throw error;
  return { isWell: status === 0, stdout, stderr };
}

/**
 * Copies the study to its own folder of copies, with the service running or not. Null when nothing is recorded yet. The second
 * folder is for the service, which does it when it starts: a disk that is not connected should not stop an update.
 */
export function copyStudy(home: Home, id: string, { dataDirectory }: Config): string | null {
  const { isWell, stdout, stderr } = runCommand(folderOf(home, id), ["backup", "--data", dataDirectory]);
  if (!isWell) throw new Problem(`No pude hacer una copia del estudio. ${reasonIn(stderr)}`);
  // Only the line of this copy: a warning after it can name another one.
  const [, name] = /^Copy: (personal-\S+?\.db),/.exec(stdout) ?? [];
  if (name !== undefined) return join(dataDirectory, "backups", name);
  if (stdout.includes("nothing is recorded yet")) return null;
  throw new Problem(`La copia del estudio terminó, pero no entiendo cómo se llama: ${stdout.trim()}`);
}

/** Why a release is not answering well at an address. Undefined when it is. */
export async function whyNotServing(url: string, id: string): Promise<string | undefined> {
  const get = (path: string) => fetch(new URL(path, url), { headers: { accept: "*/*" }, signal: AbortSignal.timeout(5000) });
  try {
    const own = await get("release.json");
    const served = own.ok ? fieldsOf(await own.json(), "release.json")["id"] : undefined;
    if (served !== id) return "Contesta otra cosa, y no la versión que tenía que contestar.";
    const page = await (await get("")).text();
    const pieces = [...page.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].flatMap(([, path]) => path ?? []);
    if (pieces.length === 0) return "La página de Atril llegó vacía.";
    for (const path of pieces) if (!(await get(path)).ok) return `A la página de Atril le falta ${path}.`;
    const content = await get("api/1/content");
    if (!content.ok || typeof fieldsOf(await content.json(), "content")["contentFingerprint"] !== "string") return "El servicio contesta, pero sin los programas de estudio.";
    return undefined;
  } catch {
    return "No contesta.";
  }
}
