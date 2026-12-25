import { fileURLToPath } from "node:url";
import { alone } from "../control.ts";
import type { Home } from "../home.ts";
import { run } from "../run.ts";
import { readSendState } from "./connection.ts";
import { isDue, newestName } from "./due.ts";
import { dataOf, noteFailure } from "./send.ts";
import { warnIfNeeded } from "./warn.ts";

const CLI = fileURLToPath(new URL("../cli.ts", import.meta.url));

/** For all of a sending. One push of all the copies, with a slow connection, has half an hour. */
const LIMIT_MS = 2 * 60 * 60_000;
const TOO_LONG = "El envío a GitHub tardó más de 2 horas, así que lo corté. Se prueba de nuevo más tarde.";

/**
 * Sends the newest copy when it is due, and tells the person when the copies stopped arriving. Nobody looks at it, so another process
 * sends, and this one ends it at the limit with all that it started: one that waited for ever would stop the copies without a word.
 * Returns whether it went well.
 */
export async function sendApart(
  home: Home, { signal = AbortSignal.timeout(LIMIT_MS), now = () => new Date(), notify }: { signal?: AbortSignal; now?: () => Date; notify?: (text: string) => boolean } = {},
): Promise<boolean> {
  const seen = newestName(dataOf(home));
  let isWell = true;
  if (isDue(readSendState(home), seen, now())) {
    try {
      // It writes down how it went.
      isWell = (await run(process.execPath, [CLI, "enviar"], { signal, env: { ...process.env, ATRIL_HOME: home.folder } })).status === 0;
    } catch (error) {
      if (!signal.aborted) throw error;
      isWell = false;
      await alone(home, () => Promise.resolve(noteFailure(home, { ...readSendState(home), lastTry: now().toISOString(), seen: seen ?? null, problem: TOO_LONG })), "copies");
    }
  }
  await warnIfNeeded(home, now(), notify);
  return isWell;
}
