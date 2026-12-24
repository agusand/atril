import type { Act } from "./acts.ts";
import { problemOf, stepsOf } from "./route.ts";
import type { LibraryBook, Problem, Program, Step } from "./study-session.ts";

export const HOME = "/";
/** The whole career. A program and one of its stages can follow. */
export const ROUTE = "/recorrido";
/** The books of all the programs. One of them can follow. */
export const LIBRARY = "/biblioteca";

/** `act` is null when the address does not name one that this session has. */
export interface Location { step: Step; act: Act | null }

export function addressOf({ activity }: Pick<Step, "activity">, act: Act): string {
  return `/estudio/${activity}/${act}`;
}

/** `program`, `stage` and `book` are null when the address does not name one that exists. */
export type Place = { screen: "home" } | { screen: "route"; program: Program | null; stage: string | null } | { screen: "library"; book: string | null }
  | { screen: "problem"; problem: Problem } | ({ screen: "step" } & Location);

export const addressOfStage = (program: string, stage: string): string => `${ROUTE}/${program}/${stage}`;
export const addressOfBook = (book: string): string => `${LIBRARY}/${book}`;
export const addressOfProblem = (exercise: string): string => `/problema/${exercise}`;

/** The screen of an address. What is nowhere opens the home. */
export function placeOf(programs: readonly Program[], library: readonly Pick<LibraryBook, "id">[], path: string): Place {
  const location = locate(programs, path);
  if (location !== null) return { screen: "step", ...location };
  const [, name, first, second] = /^\/([^/]+)(?:\/([^/]+))?(?:\/([^/]+))?\/?$/.exec(path) ?? [];
  // The list of steps was there before the route.
  if (name === "recorrido" || name === "pasos") {
    const program = programs.find(({ id }) => id === first) ?? null;
    return { screen: "route", program, stage: program?.stages.find(({ id }) => id === second)?.id ?? null };
  }
  if (name === "biblioteca") return { screen: "library", book: library.find(({ id }) => id === first)?.id ?? null };
  const problem = name === "problema" && second === undefined ? problemOf(programs, first ?? null) : null;
  return problem === null ? { screen: "home" } : { screen: "problem", problem };
}

/** The step that an address opens, if it is that of one. */
export function locate(programs: readonly Program[], path: string): Location | null {
  const [, activity, name] = /^\/estudio\/([^/]+)(?:\/([^/]+))?\/?$/.exec(path) ?? [];
  const step = stepsOf(programs).find((each) => each.activity === activity);
  if (step === undefined) return null;
  return { step, act: step.acts.find((act) => act === name) ?? null };
}
