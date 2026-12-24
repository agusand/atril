import { setTimeout } from "node:timers/promises";
import { readConfig, urlOf } from "./config.ts";
import { answer, type Status } from "./control.ts";
import { forgetGivenUp, noteError, noteGivenUp } from "./errors.ts";
import { folderOf, Problem, readReleases, type Home } from "./home.ts";
import { keepSending } from "./github/keep-sending.ts";
import { isAnswering, launch, startArguments } from "./service.ts";

export interface Patience {
  /** How long it waits before it starts it again. */
  retryMs: number;
  /** How many falls in a row are too many. */
  limit: number;
  /** After running this long, the falls of before do not count. */
  stableMs: number;
  /** How often it looks whether the service answers. */
  watchMs: number;
  /** How often it looks whether there is a new copy to send to GitHub. */
  copiesEveryMs: number;
}
const PATIENCE: Patience = { retryMs: 60_000, limit: 5, stableMs: 60 * 60_000, watchMs: 60_000, copiesEveryMs: 5 * 60_000 };

/** How many times in a row without an answer mean that it hangs. */
const MISSES = 3;
/** The first answer comes after a copy of the study, which takes longer the larger it is. */
const FIRST_ANSWER_MS = 10 * 60_000;

/** What the service answers when an option is wrong: trying again does not change it. */
const WRONG_OPTION = 2;

/** Keeps the service of the active release running until it is asked to stop or it falls too many times. Returns its exit code. */
export async function supervise(home: Home, patience: Partial<Patience> = {}): Promise<number> {
  const { retryMs, limit, stableMs, watchMs, copiesEveryMs } = { ...PATIENCE, ...patience };
  const release = readReleases(home)?.active;
  if (release === undefined) throw new Problem("Atril no está instalado.");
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
  forgetGivenUp(home);

  const keepRunning = async (): Promise<number> => {
    while (!stopping.signal.aborted) {
      const started = Date.now();
      // Each time, because the person can correct it meanwhile.
      const config = readConfig(home);
      if (config === undefined) throw new Problem("Falta la configuración de Atril.");
      status = { ...status, since: new Date(started).toISOString() };
      const service = launch(home, folder, startArguments(home, folder, config));
      const stop = () => void service.stop();
      stopping.signal.addEventListener("abort", stop, { once: true });
      const watching = new AbortController();
      let isHung = false;
      void untilItHangs(urlOf(config), release, watchMs, watching.signal).then(() => { isHung = true; return service.stop(); }, () => undefined);
      const { code, said } = await service.ended;
      watching.abort();
      stopping.signal.removeEventListener("abort", stop);
      if (stopping.signal.aborted || (code === 0 && !isHung)) return 0;

      const problem = isHung ? "The service stopped answering." : said.trim() || `The service ended with code ${code ?? "none"}.`;
      status = { ...status, problem, failures: Date.now() - started >= stableMs ? 1 : status.failures + 1 };
      noteError(home, problem);
      if (code === WRONG_OPTION || status.failures >= limit) {
        noteGivenUp(home, problem, status.failures);
        return 1;
      }
      await setTimeout(retryMs, undefined, { signal: stopping.signal }).catch(() => undefined);
    }
    return 0;
  };
  // A pipe that stays open would answer that it is running.
  const ended = new AbortController();
  const copies = keepSending(home, copiesEveryMs, ended.signal);
  return await keepRunning().finally(async () => {
    ended.abort();
    await copies;
    control.close();
    finish(0);
  });
}

/** Ends when the service of a release does not answer any more. Fails when it is told to stop looking. */
async function untilItHangs(url: string, release: string, watchMs: number, signal: AbortSignal): Promise<void> {
  const begun = Date.now();
  let hasAnswered = false;
  for (let missed = 0; missed < MISSES;) {
    await setTimeout(hasAnswered ? watchMs : Math.min(watchMs, 1000), undefined, { signal });
    const isThere = await isAnswering(url, release);
    hasAnswered ||= isThere;
    if (isThere) missed = 0;
    else if (hasAnswered || Date.now() - begun > FIRST_ANSWER_MS) missed += 1;
  }
  signal.throwIfAborted();
}
