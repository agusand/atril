import { formatPath, type Path } from "./problem.ts";
import type { Readings } from "./readings.ts";
import type { Route } from "./route.ts";
import type { Activity } from "./schema/activity.ts";
import type { Exercise } from "./schema/exercise.ts";
import type { Work } from "./schema/work.ts";

/** What each kind of warning is about, and why it matters. The order is that of their importance. */
export const warningKinds = {
  "prerequisite-later": {
    title: "Strict prerequisites that come later in the route",
    why: "Whoever follows the route arrives without something that they need before starting.",
  },
  "prerequisite-uncovered": {
    title: "Strict prerequisites that nothing covers before",
    why: "The route asks for something that it never gives, and nobody is told that they should know it already.",
  },
  "repeated-reading": {
    title: "Chapters read twice in a route",
    why: "Whoever already read it finds it again as something new, with no reason for it.",
  },
  "unused-activity": {
    title: "Activities that no route uses",
    why: "The application opens activities from the route, so nobody will arrive at this one.",
  },
  "unused-problem": {
    title: "Problems that no phase closes with",
    why: "The application shows the problems of phases and activities, so nobody will find this one.",
  },
  "unchecked-reading": {
    title: "Chapters and works that are read and nobody checked",
    why: "Whoever opens the book could find another chapter, or none, because these come from memory or have no source.",
  },
  "incomplete-phase": {
    title: "Phases with something missing",
    why: "Someone who studies it does not know what to read, what they should know at the end, or how to find out whether they do.",
  },
  "unchecked-edition": {
    title: "Planned works that no checked edition backs",
    why: "Nobody has compared this edition with a source, so the person could look for a book or a chapter that is not as written.",
  },
} as const satisfies Record<string, { title: string; why: string }>;

export type WarningCode = keyof typeof warningKinds;

/** Something in valid content that is probably a mistake, or that is still to be written. It never stops anything. */
export interface Warning {
  code: WarningCode;
  file: string;
  /** The one that it is about. Something that no program uses is about none. */
  program: string | undefined;
  /** Place in the file, such as `prerequisites[0].target`. */
  path: string;
  message: string;
  why: string;
  remedy: string;
}

export type Found<Document> = ReadonlyMap<string, { file: string; document: Document }>;

/** What the checks look at. */
export interface Loaded {
  activities: Found<Activity>;
  exercises: Found<Exercise>;
  works: Found<Work>;
  routes: readonly (Route & { file: string; program: string })[];
  readings: Readings;
}

export function warning(code: WarningCode, about: { file: string; program?: string }, path: Path, message: string, remedy: string): Warning {
  return { code, file: about.file, program: about.program, path: formatPath(path), message, why: warningKinds[code].why, remedy };
}

/** Names something in a message by its title and its identifier. */
export function named({ title, id }: { title: string; id: string }): string {
  return `"${title}" (${id})`;
}
