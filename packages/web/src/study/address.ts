import { actsOf, type Act } from "./acts.ts";
import type { Program, StudySession } from "./study-session.ts";

/** The list of steps. `/` is kept for the home. */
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

/** What an address opens. Null for anything that is not a step: there the route is shown. */
export function locate(programs: readonly Program[], path: string): Location | null {
  const [, activity, name] = /^\/estudio\/([^/]+)(?:\/([^/]+))?\/?$/.exec(path) ?? [];
  const session = stepsOf(programs).find((step) => step.activity === activity);
  if (session === undefined) return null;
  return { session, act: actsOf(session).find((act) => act === name) ?? null };
}
