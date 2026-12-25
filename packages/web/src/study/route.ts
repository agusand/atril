import { isOpen, referenceOf, sessionOf, type Studies } from "./studies.ts";
import { hasWork, type SessionEvent, type SessionState } from "./session-state.ts";
import type { Book, Notebook, Outside, Phase, PhaseNotes, Problem, Program, Stage, Step, Subject } from "./study-session.ts";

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

/** The one that an address or a reference names, also when it is no longer in the route. */
export function stepNamed(programs: readonly Program[], activity: string): Step | null {
  return [...stepsOf(programs), ...programs.flatMap(({ outside }) => outside.steps)].find((step) => step.activity === activity) ?? null;
}

export function problemNamed(programs: readonly Program[], exercise: string): Problem | null {
  return [...problemsOf(programs), ...programs.flatMap(({ outside }) => outside.problems)].find((problem) => problem.exercise === exercise) ?? null;
}

/** What left the route and has something of the person: a mark, or something written. */
export function keptOutside({ outside }: Program, studies: Studies): Outside {
  const isKept = (subject: Subject): boolean => {
    const state = sessionOf(subject, studies);
    return state.begun || state.notes.length + state.earlier.length + state.unplaced.length > 0 || hasWork(state);
  };
  return { steps: outside.steps.filter(isKept), problems: outside.problems.filter(isKept) };
}

export function problemOf(programs: readonly Program[], exercise: string | null): Problem | null {
  return problemsOf(programs).find((problem) => problem.exercise === exercise) ?? null;
}

export function phaseOf({ stages }: Program, step: Step): Phase | null {
  return stages.flatMap(({ phases }) => phases).find(({ steps }) => steps.some(({ activity }) => activity === step.activity)) ?? null;
}

/** The phase of a reading, or the one that a problem closes. Null for a problem of a session. */
export function phaseOfSubject(program: Program, subject: Subject): Phase | null {
  return "exercise" in subject ? closedBy(program, subject)?.phase ?? null : phaseOf(program, subject);
}

/** The place of a phase among those of its stage that have a name, from 1. */
export function numberOfPhase({ stages }: Program, phase: Phase): number {
  return (stages.find(({ phases }) => phases.includes(phase))?.phases.filter(({ id }) => id !== null).indexOf(phase) ?? -1) + 1;
}

/** Everything that is done in a phase, in order: its readings and the problem that closes it. */
export function itemsOfPhase(program: Program, { steps, closing }: Phase): Subject[] {
  const problem = problemOf([program], closing);
  return problem === null ? [...steps] : [...steps, problem];
}

/** The same of the whole program. */
export function itemsOf(program: Program): Subject[] {
  return program.stages.flatMap(({ phases }) => phases.flatMap((phase) => itemsOfPhase(program, phase)));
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

/** The marks that it can get now. */
export function marksFor(step: Step, studies: Studies): Mark[] {
  return isOpen(step, studies) ? ["read", "known"] : ["pending"];
}

/**
 * What a mark does. To begin again takes what is written to what was written before, so a reading that has something is only opened again,
 * with all of it in its place. The session itself can begin again, and asks first.
 */
export function eventOfMark(mark: Mark, step: Step, studies: Studies): SessionEvent {
  return mark === "pending" && hasWork(sessionOf(step, studies)) ? { type: "reopen" } : MARKS[mark];
}

/** Where one is with a problem. How it went is something else. */
export type ProblemStanding = "untouched" | "started" | "postponed" | "done";

export function standingOfProblem({ begun, closed }: SessionState): ProblemStanding {
  return closed === "whole" ? "done" : closed === "halfway" ? "postponed" : begun ? "started" : "untouched";
}

/** Whether one can go on without it: a reading that was read or skipped, a problem that is done or was left for later. */
export function isBehind(subject: Subject, studies: Studies): boolean {
  return "exercise" in subject ? sessionOf(subject, studies).closed !== null : !isOpen(subject, studies);
}

/** What to do now: the first thing of the route that is not behind, wherever one was last. Null when nothing is left. */
export function nowOf(program: Program, studies: Studies): Subject | null {
  return itemsOf(program).find((subject) => !isBehind(subject, studies)) ?? null;
}

/**
 * Whether a phase is closed: what is not optional was read or skipped, and its problem is done. Left for later is not done, and one whose
 * problem is not written yet cannot be closed. It is the rule of the service, which gives the date (`closedPhases` of its summary).
 */
export function isPhaseClosed(program: Program, { steps, closing }: Phase, studies: Studies): boolean {
  const problem = problemOf([program], closing);
  return steps.length > 0 && steps.every((step) => step.optional || !isOpen(step, studies)) && problem !== null && sessionOf(problem, studies).closed === "whole";
}

/** The closed phases of a program, as the study calls them. */
export function closedPhasesOf(program: Program, studies: Studies): string[] {
  return program.stages.flatMap(({ phases }) => phases).filter((phase) => isPhaseClosed(program, phase, studies)).flatMap((phase) => notebookOf(program, phase) ?? []).map(referenceOf);
}

/** A phase as somewhere to write. The only stretch of a stage without phases has no name in the study. */
export function notebookOf(program: Program, { id, title }: Phase): PhaseNotes | null {
  return id === null ? null : { phase: `${program.id}/${id}`, title, prompts: { recall: [], try: [], guide: [], close: [] }, reading: null, evaluations: [] };
}

export function notebooksOf(programs: readonly Program[]): PhaseNotes[] {
  return programs.flatMap((program) => program.stages.flatMap(({ phases }) => phases.flatMap((phase) => notebookOf(program, phase) ?? [])));
}

/** Everything where the person can write something: the readings, the problems and the phases, and what left the route. */
export function everyNotebookOf(programs: readonly Program[]): Notebook[] {
  return [...stepsOf(programs), ...problemsOf(programs), ...notebooksOf(programs), ...programs.flatMap(({ outside }) => [...outside.steps, ...outside.problems])];
}

/** What comes after something in the route: the first thing after it that is not behind or, at the end, the first one that was left out. */
export function followingOf(program: Program, studies: Studies, subject: Subject): Subject | null {
  const items = itemsOf(program);
  return items.slice(items.indexOf(subject) + 1).find((each) => !isBehind(each, studies)) ?? nowOf(program, studies);
}

/** How many of some readings are over. The optional ones go apart: nobody owes them, and no text gives them a number. */
export interface Count { done: number; all: number; optional: { done: number; all: number } }

export function countOf(steps: readonly Step[], isOver: (step: Step) => boolean): Count {
  const count = (some: readonly Step[]): { done: number; all: number } => ({ done: some.filter(isOver).length, all: some.length });
  return { ...count(steps.filter(({ optional }) => !optional)), optional: count(steps.filter(({ optional }) => optional)) };
}

/** How something is, in one word, for its sign. */
export type Status = "read" | "skipped" | "done" | "later" | "now" | "started" | "pending";

export function statusOf(subject: Subject, studies: Studies, now: Subject | null): Status {
  const { closed, begun } = sessionOf(subject, studies);
  const isProblem = "exercise" in subject;
  if (closed === "whole") return isProblem ? "done" : "read";
  if (closed === "skipped") return "skipped";
  if (closed === "halfway" && isProblem) return "later";
  return subject === now ? "now" : begun ? "started" : "pending";
}

/** The problems, still untouched or begun, of the phases whose readings end with these. */
export function problemsEndedBy(program: Program, studies: Studies, read: readonly Step[]): Problem[] {
  return program.problems.filter((problem) => {
    const steps = closedBy(program, problem)?.phase.steps ?? [];
    return steps.some((step) => read.includes(step)) && steps.every((step) => read.includes(step) || !isOpen(step, studies)) && sessionOf(problem, studies).closed === null;
  });
}
