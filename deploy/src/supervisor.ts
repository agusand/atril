import { setTimeout } from "node:timers/promises";
import { readConfig } from "./config.ts";
import { answer, type Status } from "./control.ts";
import { noteError } from "./errors.ts";
import { folderOf, Problem, readReleases, type Home } from "./home.ts";
import { launch, startArguments } from "./service.ts";

export interface Patience {
  /** How long it waits before it starts it again. */
  retryMs: number;
  /** How many falls in a row are too many. */
  limit: number;
  /** After running this long, the falls of before do not count. */
  stableMs: number;
}
const PATIENCE: Patience = { retryMs: 60_000, limit: 5, stableMs: 60 * 60_000 };

/** What the service answers when an option is wrong: trying again does not change it. */
const WRONG_OPTION = 2;

/** Keeps the service of the active release running until it is asked to stop or it falls too many times. Returns its exit code. */
export async function supervise(home: Home, patience: Partial<Patience> = {}): Promise<number> {
  const { retryMs, limit, stableMs } = { ...PATIENCE, ...patience };
  const release = readReleases(home)?.active;
  const config = readConfig(home);
  if (release === undefined || config === undefined) throw new Problem("Atril no está instalado.");
  const folder = folderOf(home, release);
  const stopping = new AbortController();
  let status: Status = { release, since: new Date().toISOString(), failures: 0, problem: null };

  const { promise: finished, resolve: finish } = Promise.withResolvers<number>();
  const control = await answer(home, async (order) => {
    if (order === "stop") {
      stopping.abort();
      await finished;
    }
    return status;
  });
  // Another one is there.
  if (control === undefined) return 0;

  const keepRunning = async (): Promise<number> => {
    while (!stopping.signal.aborted) {
      const started = Date.now();
      status = { ...status, since: new Date(started).toISOString() };
      const service = launch(home, folder, startArguments(home, folder, config));
      const stop = () => void service.stop();
      stopping.signal.addEventListener("abort", stop, { once: true });
      const { code, said } = await service.ended;
      stopping.signal.removeEventListener("abort", stop);
      if (stopping.signal.aborted || code === 0) return 0;

      const problem = said.trim() || `The service ended with code ${code ?? "none"}.`;
      status = { ...status, problem, failures: Date.now() - started >= stableMs ? 1 : status.failures + 1 };
      noteError(home, problem);
      if (code === WRONG_OPTION || status.failures >= limit) return 1;
      await setTimeout(retryMs, undefined, { signal: stopping.signal }).catch(() => undefined);
    }
    return 0;
  };
  // A pipe that stays open would answer that it is running.
  const ended = await keepRunning().finally(() => { control.close(); finish(0); });
  return ended;
}
