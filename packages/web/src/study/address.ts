import type { Act } from "./acts.ts";
import { problemOf, stepsOf } from "./route.ts";
import type { LibraryBook, Problem, Program, Step } from "./study-session.ts";

export const HOME = "/";
/** What to do now in the program that is open. A reading and one of its moments can follow. */
export const STUDY = "/estudio";
/** The whole career. A program can follow, and then one of its stages or of its phases. */
export const ROUTE = "/programa";
/** The same, ready to say what was read before Atril. */
export const MARKING = "/programa/marcar";
export const PROBLEMS = "/problemas";
export const NOTES = "/notas";
/** The books of all the programs. One of them can follow. */
export const LIBRARY = "/biblioteca";

/** `act` is null when the address does not name one that this step has. */
export interface Location { step: Step; act: Act | null }

export function addressOf({ activity }: Pick<Step, "activity">, act: Act): string {
  return `${STUDY}/${activity}/${act}`;
}

/** `program`, `part` and `book` are null when the address does not name one that exists. `part` is a stage or a phase. */
export type Place = { screen: "home" | "study" | "marking" | "problems" | "notes" }
  | { screen: "route"; program: Program | null; part: string | null } | { screen: "library"; book: string | null }
  | { screen: "problem"; problem: Problem } | ({ screen: "step" } & Location);

export const addressOfProgram = (program: string): string => `${ROUTE}/${program}`;
export const addressOfPart = (program: string, part: string): string => `${addressOfProgram(program)}/${part}`;
export const addressOfBook = (book: string): string => `${LIBRARY}/${book}`;
export const addressOfProblem = (exercise: string): string => `/problema/${exercise}`;

/** Where the route was before, and the list of steps before it. */
const OLD_ROUTES: readonly string[] = ["/recorrido", "/pasos"];
/** The screens that have nothing after their name. */
const plain: Readonly<Record<string, Place>> = { [STUDY]: { screen: "study" }, [PROBLEMS]: { screen: "problems" }, [NOTES]: { screen: "notes" }, [MARKING]: { screen: "marking" } };

/** The screen of an address. What is nowhere opens the home. */
export function placeOf(programs: readonly Program[], library: readonly Pick<LibraryBook, "id">[], path: string): Place {
  const location = locate(programs, path);
  if (location !== null) return { screen: "step", ...location };
  const same = plain[path.replace(/\/$/, "")];
  if (same !== undefined) return same;
  const [, name = "", first, second] = /^(\/[^/]+)(?:\/([^/]+))?(?:\/([^/]+))?\/?$/.exec(path) ?? [];
  if (name === ROUTE || OLD_ROUTES.includes(name)) {
    const program = programs.find(({ id }) => id === first) ?? null;
    const parts = program?.stages.flatMap(({ id, phases }) => [id, ...phases.map((phase) => phase.id)]) ?? [];
    return { screen: "route", program, part: parts.find((id) => id === second) ?? null };
  }
  if (name === LIBRARY) return { screen: "library", book: library.find(({ id }) => id === first)?.id ?? null };
  const problem = name === "/problema" && second === undefined ? problemOf(programs, first ?? null) : null;
  return problem === null ? { screen: "home" } : { screen: "problem", problem };
}

/** The step that an address opens, if it is that of one. */
export function locate(programs: readonly Program[], path: string): Location | null {
  const [, activity, name] = /^\/estudio\/([^/]+)(?:\/([^/]+))?\/?$/.exec(path) ?? [];
  const step = stepsOf(programs).find((each) => each.activity === activity);
  if (step === undefined) return null;
  return { step, act: step.acts.find((act) => act === name) ?? null };
}
