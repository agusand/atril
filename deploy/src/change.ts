import { rmSync } from "node:fs";
import { setTimeout } from "node:timers/promises";
import { readConfig, urlOf, type Config } from "./config.ts";
import { ask } from "./control.ts";
import { readErrors } from "./errors.ts";
import { checkPortIsFree } from "./free-port.ts";
import { folderOf, Problem, readRelease, readReleases, writeJson, type Home, type Releases } from "./home.ts";
import { within } from "./run.ts";
import { copyStudy, followStart, isOlderThanStudy, runCommand, whyNotServing } from "./service.ts";
import { explain, reasonIn, remedyFor } from "./spanish.ts";

export interface Change {
  /** The release that takes the place of the active one. */
  to: string;
  /** Asks for a process that supervises the active release. It does not wait. */
  start: () => void;
  /** A copy of the study to put back before, because this release cannot read the present one. */
  restore?: string;
  /** How long the release has to answer. It makes a copy of the study first, which takes seconds. */
  patienceMs?: number;
  /** How long the new release has to stop, if it has to go. */
  stopMs?: number;
}

export type Changed =
  | { status: "changed" }
  /**
   * `not-returned`: the previous one did not answer either. `not-stopped`: the new one did not work and could not be stopped, so the
   * former one was not started. `newer-study`: it does not know the tables of the study any more.
   * `unreadable`: something was recorded that it does not know. In both, the new one stays, because it can read the study.
   */
  | { status: "returned" | "not-returned" | "not-stopped" | "newer-study" | "unreadable" | "nothing-before"; problem: string };

const PATIENCE_MS = 120_000;
/** How long the system can take to start the process that supervises. */
const APPEAR_MS = 20_000;

/**
 * Stops the active release, copies the study, and starts another one. If that one does not answer well, the active one comes
 * back, unless the study may have become newer than what it can read.
 *
 * The new release is written down as the active one before it starts. If the computer turns off in between, Windows starts the
 * new one, which can read the study both before and after a migration. The old one could not.
 */
export async function changeRelease(home: Home, change: Change): Promise<Changed> {
  const config = readConfig(home);
  if (config === undefined) throw new Problem("Atril no está configurado.");
  const wasRunning = await ask(home, "status") !== undefined;
  const changed = await replace(home, config, change);
  // It had to start to be checked. Whoever starts it by hand, and had it stopped, finds it stopped.
  if (!wasRunning && config.startsWithWindows !== true) {
    const stopping = stop(home, change.stopMs);
    // Why the change failed matters more than that it could not be stopped.
    await (changed.status === "changed" ? stopping : stopping.catch(() => undefined));
  }
  return changed;
}

async function replace(home: Home, config: Config, { to, start, restore, patienceMs = PATIENCE_MS, stopMs }: Change): Promise<Changed> {
  const before = readReleases(home);
  const wasRunning = await stop(home);
  let copyBefore: string | null = null;
  try {
    // Without an active release, whoever asks already made one.
    copyBefore = before === undefined ? null : await copyStudy(home, before.active, config);
    if (restore !== undefined) await putBack(home, to, config, restore);
    writeJson(home.state, { active: to, previous: before?.active ?? null, copyBefore } satisfies Releases);
  } catch (error) {
    // The reason that matters is the first one.
    if (wasRunning && before !== undefined) await startAndWait(home, config, { id: before.active, start, patienceMs });
    throw error;
  }
  const problem = await startAndWait(home, config, { id: to, start, patienceMs });
  if (problem === undefined) return { status: "changed" };

  if (before !== undefined && versionOf(home, to) > versionOf(home, before.active)) return { status: "newer-study", problem };
  const whyNotStopped = await stop(home, stopMs).then(() => undefined, explain);
  if (before === undefined) {
    rmSync(home.state);
    return { status: "nothing-before", problem: whyNotStopped === undefined ? problem : `${problem} ${whyNotStopped}` };
  }
  if (whyNotStopped !== undefined) {
    // It still has the port and the study, so nothing else can start now. The next start is of the former one, if the study is still for it.
    if (restore === undefined) writeJson(home.state, before);
    return { status: "not-stopped", problem: `${problem} ${whyNotStopped}` };
  }
  writeJson(home.state, before);
  // The study goes back too, and after: if the computer turns off in between, the newer release is active and can read either one.
  if (restore !== undefined && copyBefore !== null) await putBack(home, before.active, config, copyBefore);
  const again = await startAndWait(home, config, { id: before.active, start, patienceMs });
  if (again === undefined) return { status: "returned", problem };
  if (!isOlderThanStudy(again)) return { status: "not-returned", problem };
  writeJson(home.state, { active: to, previous: before.active, copyBefore } satisfies Releases);
  await stop(home);
  await startAndWait(home, config, { id: to, start, patienceMs });
  return { status: "unreadable", problem };
}

/** Whether there was something to stop. When it returns, nobody uses the study or the port. */
export async function stop(home: Home, limitMs?: number): Promise<boolean> {
  return await ask(home, "stop", limitMs) !== undefined;
}

/** Why the release did not start well. Undefined when it answers. */
export async function startAndWait(
  home: Home, config: Config, { id, start, patienceMs = PATIENCE_MS }: { id: string; start: () => void; patienceMs?: number },
): Promise<string | undefined> {
  const begun = Date.now();
  try {
    start();
  } catch (error) {
    // Whoever asked can still go back.
    return explain(error);
  }
  const look = followStart(urlOf(config), id);
  let problem = "Windows no arrancó la tarea.";
  while (Date.now() - begun < patienceMs) {
    // Without an answer, whoever asked can still go back.
    const status = await ask(home, "status").catch((error: unknown) => { problem = explain(error); return undefined; });
    // It may have fallen and gone between two looks.
    const failure = status?.problem ?? readErrors(home).find(({ time }) => Date.parse(time) >= begun)?.said;
    if (failure !== undefined && failure !== null) return `${reasonIn(failure)}${remedyFor(home, failure)}`;
    if (status !== undefined) {
      const seen = await within(PATIENCE_MS, look(), () => new Problem(problem)).catch(() => undefined);
      if (seen === undefined) return problem;
      if (seen.status === "well") return undefined;
      problem = seen.why;
      if (seen.status === "wrong") return problem;
    } else if (Date.now() - begun > APPEAR_MS) return problem;
    await setTimeout(200);
  }
  return problem;
}

/**
 * Leaves the active release answering. A process that supervises is not enough: it can be waiting after a fall, or have a service
 * that does not answer. Then it starts everything again, with the configuration of now.
 */
export async function ensureRunning(home: Home, start: () => void): Promise<"already" | "started"> {
  const { config, active } = whatIsInstalled(home);
  if (await ask(home, "status") !== undefined) {
    if (await whyNotServing(urlOf(config), active) === undefined) return "already";
    await stop(home);
  }
  await checkPortIsFree(config.port);
  const problem = await startAndWait(home, config, { id: active, start });
  if (problem !== undefined) throw new Problem(`Atril no arrancó bien. ${problem}`);
  return "started";
}

function whatIsInstalled(home: Home): { config: Config; active: string } {
  const config = readConfig(home);
  const active = readReleases(home)?.active;
  if (config === undefined || active === undefined) throw new Problem("Atril no está instalado.");
  return { config, active };
}

export function versionOf(home: Home, id: string): number {
  return readRelease(folderOf(home, id))?.databaseVersion ?? 0;
}

async function putBack(home: Home, id: string, { dataDirectory }: Config, copy: string): Promise<void> {
  const { isWell, stderr } = await runCommand(folderOf(home, id), ["restore", copy, "--data", dataDirectory, "--replace"]);
  if (!isWell) throw new Problem(`No pude poner la copia del estudio. ${reasonIn(stderr)}`);
}
