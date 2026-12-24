import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { SendState } from "./connection.ts";

// When to send and when to tell the person. It is apart from the sending because it is asked all the time that Atril runs, and the
// rest needs libraries that take memory.

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const DAYS_TO_WARN = 7;

/** Only to notice that there is another one. Which one to send is decided by what they have. */
export function newestName(dataDirectory: string): string | undefined {
  try {
    return readdirSync(join(dataDirectory, "backups")).filter((name) => /^personal-.*Z\.db$/.test(name)).sort().at(-1);
  } catch {
    return undefined;
  }
}

/** After each new copy, each day although there is none, to notice that it still works, and each hour after a failure. */
export function isDue({ isPublic, lastTry, problem, seen }: SendState, newest: string | undefined, now: Date): boolean {
  if (isPublic) return false;
  if (lastTry === null || (seen ?? undefined) !== newest) return true;
  const passed = now.getTime() - Date.parse(lastTry);
  // A clock that was ahead and is corrected goes back.
  return passed < 0 || passed >= (problem === null ? DAY_MS : HOUR_MS);
}

/** What Windows has to tell the person, once a day while it goes on. Undefined when there is nothing. */
export function whyWarn({ isPublic, lastWell, problem, warnedAt }: SendState, connectedAt: string, now: Date): string | undefined {
  const since = (time: string) => now.getTime() - Date.parse(time);
  if (problem === null || (warnedAt !== null && since(warnedAt) >= 0 && since(warnedAt) < DAY_MS)) return undefined;
  if (isPublic) return problem;
  const days = daysWithout(lastWell, connectedAt, now);
  return days < DAYS_TO_WARN ? undefined : `Hace ${days} días que tus copias no llegan a GitHub. ${problem}`;
}

export function daysWithout(lastWell: string | null, connectedAt: string, now: Date): number {
  return Math.floor((now.getTime() - Date.parse(lastWell ?? connectedAt)) / DAY_MS);
}

export function isLongWithout(state: SendState, connectedAt: string, now: Date): boolean {
  return state.problem !== null && daysWithout(state.lastWell, connectedAt, now) >= DAYS_TO_WARN;
}
