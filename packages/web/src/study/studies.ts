import { advance, startSession, type SessionEvent, type SessionState } from "./session-state.ts";
import type { Step, Subject } from "./study-session.ts";

/** What the person has done in each activity and in each problem, by its key. */
export type Studies = Readonly<Record<string, SessionState>>;
export type Progress = "untouched" | "started" | "closed" | "skipped";

/** What identifies something in the study: the identifier of an activity, or the reference of a problem, which can have the same one. */
export function keyOf(subject: Subject): string {
  return "exercise" in subject ? referenceOf(subject) : subject.activity;
}

/** What it is called in what is recorded. */
export function referenceOf(subject: Subject): string {
  return "exercise" in subject ? `exercise:${subject.exercise}` : `activity:${subject.activity}`;
}

export function sessionOf(subject: Subject, studies: Studies): SessionState {
  return studies[keyOf(subject)] ?? startSession(subject);
}

export function advanceStudies(subject: Subject, studies: Studies, event: SessionEvent, at = Date.now()): Studies {
  return { ...studies, [keyOf(subject)]: advance(subject, sessionOf(subject, studies), event, at) };
}

/** Looking around does not start a step: something has to be done in it. Stopping halfway does not close it. */
export function progressOf(subject: Subject, studies: Studies): Progress {
  const state = studies[keyOf(subject)];
  if (state === undefined) return "untouched";
  if (state.closed === "whole") return "closed";
  if (state.closed === "skipped") return "skipped";
  return state.begun ? "started" : "untouched";
}

/** Whether something is still to be done: neither closed nor skipped. */
export function isOpen(step: Step, studies: Studies): boolean {
  const progress = progressOf(step, studies);
  return progress === "untouched" || progress === "started";
}

/**
 * What follows a step that one is in: that one while it is open, or the first one after it that is open. At the end, the first one that was
 * left out. Null when nothing is left.
 */
export function nextStep(steps: readonly Step[], studies: Studies, last: string | null): { step: Step; started: boolean } | null {
  const at = steps.findIndex(({ activity }) => activity === last);
  const step = steps[at];
  if (step !== undefined && isOpen(step, studies)) return { step, started: true };
  const next = steps.slice(at + 1).find((each) => isOpen(each, studies)) ?? steps.find((each) => isOpen(each, studies));
  return next === undefined ? null : { step: next, started: progressOf(next, studies) !== "untouched" };
}
