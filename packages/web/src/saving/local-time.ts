import { utcOffset } from "server/protocol";

/** How many minutes the clock of the person was ahead of UTC at a time, or null if it is not one that the study takes. */
export function utcOffsetAt(time: number): number | null {
  return utcOffset.safeParse(-new Date(time).getTimezoneOffset()).data ?? null;
}
