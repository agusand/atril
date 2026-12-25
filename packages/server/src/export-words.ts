import { nameIn } from "./journal-rows.ts";
import type { Title } from "./study-state.ts";

// How the files of the export say names, dates and what somebody wrote.

export function titleOf(titles: readonly Title[], reference: string): string {
  return inOneLine(nameIn(titles, reference) ?? reference);
}

/** A question can have several lines. */
export const inOneLine = (text: string): string => text.replace(/\s+/g, " ");

/** In the clock of the learner, or in UTC when it is not known. */
export function isoTime(time: number, utcOffset: number | null): string {
  const local = new Date(time + (utcOffset ?? 0) * 60_000).toISOString();
  return utcOffset === null ? local : local.replace("Z", sayOffset(utcOffset));
}

function sayOffset(minutes: number): string {
  const [hours, rest] = [Math.floor(Math.abs(minutes) / 60), Math.abs(minutes) % 60].map((part) => String(part).padStart(2, "0"));
  return `${minutes < 0 ? "-" : "+"}${hours}:${rest}`;
}

/** `2026-12-24 22:30 -03:00` */
export function timeOf({ occurredAt, utcOffset }: { occurredAt: number; utcOffset: number | null }): string {
  const [day = "", time = ""] = isoTime(occurredAt, utcOffset).split("T");
  return `${day} ${time.slice(0, "22:30".length)} ${utcOffset === null ? "UTC" : sayOffset(utcOffset)}`;
}

/** As a quotation, so that a heading in the text of the learner is not taken for one of the file. */
export function quoted(text: string): string {
  return text.split(/\r?\n/).map((line) => (line === "" ? ">" : `> ${line}`)).join("\n");
}
