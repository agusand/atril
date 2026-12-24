import { isOpen, sessionOf, type Studies } from "./studies.ts";
import type { SessionEvent, SessionState } from "./session-state.ts";
import type { Book, Phase, Problem, Program, Stage, Step } from "./study-session.ts";

export function stepsOfStage({ phases }: Pick<Stage, "phases">): Step[] {
  return phases.flatMap(({ steps }) => steps);
}

/** Every step of the programs, in the order of their routes. */
export function stepsOf(programs: readonly Program[]): Step[] {
  return programs.flatMap(({ stages }) => stages.flatMap(stepsOfStage));
}

export function problemsOf(programs: readonly Program[]): Problem[] {
  return programs.flatMap(({ problems }) => problems);
}

export function problemOf(programs: readonly Program[], exercise: string | null): Problem | null {
  return problemsOf(programs).find((problem) => problem.exercise === exercise) ?? null;
}

export function phaseOf({ stages }: Program, step: Step): Phase | null {
  return stages.flatMap(({ phases }) => phases).find(({ steps }) => steps.some(({ activity }) => activity === step.activity)) ?? null;
}

/** The stage and the phase that a problem closes, or null when it belongs to a session. */
export function closedBy({ stages }: Program, { exercise }: Problem): { stage: Stage; phase: Phase } | null {
  return stages.flatMap((stage) => stage.phases.map((phase) => ({ stage, phase }))).find(({ phase }) => phase.closing === exercise) ?? null;
}

/** A reading with a book and nothing to answer: one sits down and reads. */
export function isLight({ acts }: Pick<Step, "acts">): boolean {
  return !acts.includes("terminar");
}

/** The book with which a step begins, and whether the person has to take another one for it: one that is new, or one that was left before. */
export interface Reading { step: Step; book: Book | null; change: "new" | "back" | null }

/** The steps in order, with each change of book. One without a book leaves on the desk the one that there was. */
export function booksInOrder(steps: readonly Step[]): Reading[] {
  const opened = new Set<string>();
  let onDesk: string | null = null;
  return steps.map((step) => {
    const books = step.reading?.kind === "book" ? step.reading.books : [];
    const [book = null] = books;
    const change = book === null || book.id === onDesk ? null : opened.has(book.id) ? "back" : "new";
    for (const { id } of books) opened.add(id);
    onDesk = books.at(-1)?.id ?? onDesk;
    return { step, book, change };
  });
}

/** What the person can say of a reading without opening it. */
export type Mark = "read" | "known" | "pending";
/** Known is to skip it: nothing says that its chapters were read. Pending is to begin it again. */
export const MARKS = {
  read: { type: "mark", closed: "whole" }, known: { type: "mark", closed: "skipped" }, pending: { type: "start-again" },
} as const satisfies Record<Mark, SessionEvent>;

/**
 * The marks that it can get now. To begin again a session with something written takes its texts to what was written before, so that is not
 * offered here: the session itself asks first.
 */
export function marksFor(step: Step, studies: Studies): Mark[] {
  if (isOpen(step, studies)) return ["read", "known"];
  const { written, doubts } = sessionOf(step, studies);
  return isLight(step) || Object.keys(written).length + doubts.length === 0 ? ["pending"] : [];
}

/** Where one is with a problem. How it went is something else. */
export type ProblemStanding = "untouched" | "started" | "postponed" | "done";

export function standingOfProblem({ begun, closed }: SessionState): ProblemStanding {
  return closed === "whole" ? "done" : closed === "halfway" ? "postponed" : begun ? "started" : "untouched";
}

/** The first problem that is still to be done in a phase whose readings are over. One left for later is not brought up. */
export function problemToDo(program: Program, studies: Studies): Problem | null {
  const isOver = ({ steps }: Phase): boolean => steps.length > 0 && steps.every((step) => !isOpen(step, studies));
  const closing = program.stages.flatMap(({ phases }) => phases.filter(isOver)).flatMap((phase) => problemOf([program], phase.closing) ?? []);
  return closing.find((problem) => sessionOf(problem, studies).closed === null) ?? null;
}
