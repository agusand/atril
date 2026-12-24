import { advance, startSession, type SessionEvent, type SessionState } from "./session-state.ts";
import type { Notebook, Step } from "./study-session.ts";

/** What the person has done in each activity and in each problem, by its key. */
export type Studies = Readonly<Record<string, SessionState>>;
export type Progress = "untouched" | "started" | "closed" | "skipped";

/** What identifies something in the study: the identifier of an activity, or the reference of anything else, which can have the same one. */
export function keyOf(subject: Notebook): string {
  return "activity" in subject ? subject.activity : referenceOf(subject);
}

/** What it is called in what is recorded. */
export function referenceOf(subject: Notebook): string {
  if ("exercise" in subject) return `exercise:${subject.exercise}`;
  return "phase" in subject ? `phase:${subject.phase}` : `activity:${subject.activity}`;
}

export function sessionOf(subject: Notebook, studies: Studies): SessionState {
  return studies[keyOf(subject)] ?? startSession(subject);
}

export function advanceStudies(subject: Notebook, studies: Studies, event: SessionEvent, at = Date.now()): Studies {
  return { ...studies, [keyOf(subject)]: advance(subject, sessionOf(subject, studies), event, at) };
}

/** Looking around does not start a step: something has to be done in it. Stopping halfway does not close it. */
export function progressOf(subject: Notebook, studies: Studies): Progress {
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
