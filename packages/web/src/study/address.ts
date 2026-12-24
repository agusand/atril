import { actsOf, type Act } from "./acts.ts";
import type { Program, StudySession } from "./study-session.ts";

export const HOME = "/";
/** The list of steps. */
export const ROUTE = "/pasos";

/** `act` is null when the address does not name one that this session has. */
export interface Location { session: StudySession; act: Act | null }

export function addressOf({ activity }: StudySession, act: Act): string {
  return `/estudio/${activity}/${act}`;
}

/** Every step of the programs, in the order of their routes. */
export function stepsOf(programs: readonly Program[]): StudySession[] {
  return programs.flatMap(({ stages }) => stages.flatMap(({ steps }) => steps));
}

/** The screen of an address. What is nowhere opens the home. */
export function placeOf(programs: readonly Program[], path: string): Location | "home" | "steps" {
  return locate(programs, path) ?? (/^\/pasos\/?$/.test(path) ? "steps" : "home");
}

/** The step that an address opens, if it is that of one. */
export function locate(programs: readonly Program[], path: string): Location | null {
  const [, activity, name] = /^\/estudio\/([^/]+)(?:\/([^/]+))?\/?$/.exec(path) ?? [];
  const session = stepsOf(programs).find((step) => step.activity === activity);
  if (session === undefined) return null;
  return { session, act: actsOf(session).find((act) => act === name) ?? null };
}
