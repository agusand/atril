import { advance, startSession, type SessionEvent, type SessionState } from "./session-state.ts";
import type { StudySession } from "./study-session.ts";

/** What the person has done in each activity, by its identifier. */
export type Studies = Readonly<Record<string, SessionState>>;
export type Progress = "untouched" | "started" | "closed";

export function sessionOf(session: StudySession, studies: Studies): SessionState {
  return studies[session.activity] ?? startSession(session);
}

export function advanceStudies(session: StudySession, studies: Studies, event: SessionEvent, at = Date.now()): Studies {
  return { ...studies, [session.activity]: advance(session, sessionOf(session, studies), event, at) };
}

/** Looking around does not start a step: something has to be done in it. Stopping halfway does not close it. */
export function progressOf(session: StudySession, studies: Studies): Progress {
  const state = studies[session.activity];
  if (state === undefined) return "untouched";
  if (state.closed === "whole") return "closed";
  return state.begun ? "started" : "untouched";
}

/**
 * Where to go on: the last step opened, or the first one after it that is not closed. At the end, the first one that was
 * skipped. Null when every step is closed.
 */
export function nextStep(steps: readonly StudySession[], studies: Studies, last: string | null): { step: StudySession; started: boolean } | null {
  const isOpen = (each: StudySession): boolean => progressOf(each, studies) !== "closed";
  const at = steps.findIndex(({ activity }) => activity === last);
  const step = steps[at];
  if (step !== undefined && isOpen(step)) return { step, started: true };
  const next = steps.slice(at + 1).find(isOpen) ?? steps.find(isOpen);
  return next === undefined ? null : { step: next, started: progressOf(next, studies) !== "untouched" };
}
