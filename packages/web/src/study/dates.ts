import { problemsOf, stepsOf } from "./route.ts";
import { progressOf, referenceOf, type Studies } from "./studies.ts";
import type { Program, Subject } from "./study-session.ts";

/** Something that was finished, and when it was recorded. A chapter is not here: it goes with the reading that says it. */
export interface Finished { reference: string; occurredAt: number }

/** Nobody finishes two readings in the same second: that is somebody saying at once what they had read before. */
const AT_ONCE_MS = 1000;

/**
 * What was finished one by one, and how many were marked at once. The date of those is when it was said and not when it was read, so it
 * would look like the work of that day. A single one that was marked so cannot be told apart.
 */
export function apart(done: readonly { field: string; reference: string; occurredAt: number }[]): { single: Finished[]; atOnce: number } {
  const readings = done.filter(({ field }) => field === "activity").sort((a, b) => b.occurredAt - a.occurredAt);
  const isWithOthers = (i: number): boolean => [readings[i - 1], readings[i + 1]].some((other) => other !== undefined && Math.abs(other.occurredAt - (readings[i]?.occurredAt ?? 0)) < AT_ONCE_MS);
  const single = [...readings.filter((_, i) => !isWithOthers(i)), ...done.filter(({ field }) => field === "problem")].sort((a, b) => b.occurredAt - a.occurredAt);
  return { single, atOnce: readings.filter((_, i) => isWithOthers(i)).length };
}

/** What was finished in each week, the last one first. `monday` is when it begins, in the clock of the person. */
export interface Week { monday: number; subjects: Subject[] }

/** Only what the programs still have, and is still so on the screen. */
export function weeksOf(programs: readonly Program[], studies: Studies, finished: readonly Finished[]): Week[] {
  const subjects = new Map([...stepsOf(programs), ...problemsOf(programs)].map((subject): [string, Subject] => [referenceOf(subject), subject]));
  const known = finished.flatMap(({ reference, occurredAt }) => {
    const subject = subjects.get(reference);
    return subject === undefined || progressOf(subject, studies) !== "closed" ? [] : [{ subject, occurredAt }];
  });
  return [...Map.groupBy(known, ({ occurredAt }) => mondayOf(occurredAt))].map(([monday, own]) => ({ monday, subjects: own.map(({ subject }) => subject) }));
}

export function mondayOf(at: number): number {
  const day = new Date(at);
  day.setHours(0, 0, 0, 0);
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  return day.getTime();
}
