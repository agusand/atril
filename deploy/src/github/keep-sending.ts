import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { existsSync } from "node:fs";
import { setTimeout } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { readConfig } from "../config.ts";
import type { Home } from "../home.ts";
import { filesOf, readConnection, readSendState } from "./connection.ts";
import { isDue, newestName, whyWarn } from "./due.ts";

const CLI = fileURLToPath(new URL("../cli.ts", import.meta.url));

/**
 * Looks now and then whether there is something to send, and leaves it to another process, which the study never waits for. It never
 * fails: what goes wrong there is in what that process writes down.
 */
export async function keepSending(home: Home, everyMs: number, signal: AbortSignal): Promise<void> {
  while (!signal.aborted) {
    if (hasSomethingToDo(home)) await runApart(home, signal);
    await setTimeout(everyMs, undefined, { signal }).catch(() => undefined);
  }
}

function hasSomethingToDo(home: Home): boolean {
  try {
    const connection = readConnection(home);
    const config = readConfig(home);
    if (connection === undefined || config === undefined) return false;
    const [state, now] = [readSendState(home), new Date()];
    return isDue(state, newestName(config.dataDirectory), now) || whyWarn(state, connection.connectedAt, now) !== undefined;
  } catch {
    // For example, with a configuration that cannot be read. `estado` says it.
    return false;
  }
}

/**
 * When Atril stops, it leaves the last copy to a process that goes on by itself, so nobody waits for the network. If the computer
 * turns off meanwhile, the next start sends it.
 */
export function sendWithoutWaiting(home: Home): boolean {
  if (!existsSync(filesOf(home).connection) || readSendState(home).isPublic) return false;
  start(home, true).unref();
  return true;
}

function start(home: Home, detached: boolean): ChildProcess {
  return spawn(process.execPath, [CLI, "send-copies"], { cwd: home.folder, env: { ...process.env, ATRIL_HOME: home.folder }, stdio: "ignore", windowsHide: true, detached });
}

/** Ending it in the middle is safe: GitHub changes the branch at once or not at all. */
async function runApart(home: Home, signal: AbortSignal): Promise<void> {
  const child = start(home, false);
  const end = () => { child.kill("SIGKILL"); };
  signal.addEventListener("abort", end, { once: true });
  await once(child, "exit").catch(() => undefined);
  signal.removeEventListener("abort", end);
}
