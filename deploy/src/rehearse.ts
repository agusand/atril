import { once } from "node:events";
import { rmSync } from "node:fs";
import { setTimeout } from "node:timers/promises";
import type { Config } from "./config.ts";
import { freePort } from "./free-port.ts";
import { folderOf, Problem, type Home } from "./home.ts";
import { followStart, launch, runCommand, startArguments } from "./service.ts";
import { reasonIn } from "./spanish.ts";

const CANNOT_USE = "La versión nueva no pudo arrancar con el estudio, así que no la pongo en uso.";
const PATIENCE_MS = 120_000;

/**
 * Starts a release with a copy of the study, in another folder and port, while the active one goes on. So a release that does not
 * start, or that cannot bring the study to its tables, is found before it touches anything. Fails with the
 * reason, or with that of the signal, and leaves nothing running.
 */
export async function rehearse(home: Home, config: Config, id: string, copy: string | null, signal: AbortSignal): Promise<void> {
  const folder = folderOf(home, id);
  discardRehearsal(home);
  try {
    if (copy !== null) {
      const { isWell, stderr } = await runCommand(folder, ["restore", copy, "--data", home.rehearsal], { signal });
      if (!isWell) throw new Problem(`${CANNOT_USE} ${reasonIn(stderr)}`);
    }
    await startOnce(home, id, { ...config, dataDirectory: home.rehearsal, second: null }, copy === null, signal);
  } finally {
    discardRehearsal(home);
  }
}

/** The first time. The scheduled task never creates a study, because that would hide the loss of one. */
export async function createStudy(home: Home, config: Config, id: string, signal: AbortSignal): Promise<void> {
  await startOnce(home, id, config, true, signal);
}

/** What an interrupted one left has a copy of the study. */
export function discardRehearsal({ rehearsal }: Home): void {
  rmSync(rehearsal, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}

/** Starts a release in a free port, waits until it answers well and stops it. */
async function startOnce(home: Home, id: string, config: Config, isNew: boolean, signal: AbortSignal): Promise<void> {
  const folder = folderOf(home, id);
  const port = await freePort();
  signal.throwIfAborted();
  const service = launch(home, folder, [...startArguments(home, folder, { ...config, port }), ...(isNew ? ["--create"] : [])]);
  try {
    let fallen: string | undefined;
    void service.ended.then(({ said }) => { fallen = said; });
    const look = followStart(`http://127.0.0.1:${port}/`, id);
    const cut = once(signal, "abort").then(() => { throw signal.reason; });
    // It can also come when nobody waits for it any more.
    cut.catch(() => undefined);
    const begun = Date.now();
    for (;;) {
      if (fallen !== undefined) throw new Problem(`${CANNOT_USE} ${reasonIn(fallen)}`);
      const seen = await Promise.race([look(), cut]);
      if (seen.status === "well") return;
      if (seen.status === "wrong" || Date.now() - begun > PATIENCE_MS) throw new Problem(`${CANNOT_USE} ${seen.why}`);
      await setTimeout(100);
    }
  } finally {
    await service.stop();
  }
}
