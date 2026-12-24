import { fieldsOf, readJson, unreadable, writeJson, type Home } from "./home.ts";

/** The last ones are enough: what the service says while it runs is in its own log. */
const KEPT = 30;

export interface Failure {
  /** In UTC. */
  time: string;
  /** As the service said it. */
  said: string;
}

export function noteError(home: Home, said: string): void {
  writeJson(home.errors, [...readErrors(home), { time: new Date().toISOString(), said }].slice(-KEPT));
}

/** The oldest first. */
export function readErrors({ errors }: Home): Failure[] {
  const found = readJson(errors) ?? [];
  if (!Array.isArray(found)) throw unreadable(errors);
  return found.map((one: unknown) => {
    const { time, said } = fieldsOf(one, errors);
    if (typeof time !== "string" || typeof said !== "string") throw unreadable(errors);
    return { time, said };
  });
}
