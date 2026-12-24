import { rmSync } from "node:fs";
import { fieldsOf, readJson, unreadable, writeJson, type Home } from "./home.ts";

// What went wrong while nobody was looking. It is only to tell the person, so nothing here ever fails: a list that cannot be read
// counts as empty, and what cannot be written is lost. The process that keeps Atril running must not end because of it.

/** The last ones are enough: what the service says while it runs is in its own log. */
const KEPT = 30;

export interface Failure {
  /** In UTC. */
  time: string;
  /** As the service said it. */
  said: string;
}

export function noteError(home: Home, said: string): void {
  tryTo(() => writeJson(home.errors, [...readErrors(home), { time: new Date().toISOString(), said }].slice(-KEPT)));
}

/** The oldest first. */
export function readErrors({ errors }: Home): Failure[] {
  return tryTo(() => {
    const found = readJson(errors) ?? [];
    if (!Array.isArray(found)) throw unreadable(errors);
    return found.map((one: unknown) => failureFrom(one, errors));
  }) ?? [];
}

export interface GivenUp extends Failure {
  /** How many times in a row it fell. */
  falls: number;
}

/** After too many falls, or one that would always be the same, nothing starts it again until the person or the next session of Windows do. */
export function noteGivenUp(home: Home, said: string, falls: number): void {
  tryTo(() => writeJson(home.gaveUp, { time: new Date().toISOString(), said, falls } satisfies GivenUp));
}

export function readGivenUp({ gaveUp }: Home): GivenUp | undefined {
  return tryTo(() => {
    const found = readJson(gaveUp);
    if (found === undefined) return undefined;
    const { falls } = fieldsOf(found, gaveUp);
    // One that was written before it counted them did it after several.
    return { ...failureFrom(found, gaveUp), falls: typeof falls === "number" ? falls : Infinity };
  });
}

export function forgetGivenUp({ gaveUp }: Home): void {
  tryTo(() => rmSync(gaveUp, { force: true }));
}

function failureFrom(value: unknown, file: string): Failure {
  const { time, said } = fieldsOf(value, file);
  if (typeof time !== "string" || typeof said !== "string") throw unreadable(file);
  return { time, said };
}

function tryTo<T>(work: () => T): T | undefined {
  try {
    return work();
  } catch {
    return undefined;
  }
}
