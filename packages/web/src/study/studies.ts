import { advance, startSession, type SessionEvent, type SessionState } from "./session-state.ts";
import type { StudySession } from "./study-session.ts";

/** What the person has done in each activity, by its identifier. It is kept while the page is open. */
export type Studies = Readonly<Record<string, SessionState>>;
export type Progress = "untouched" | "started" | "closed";

export function sessionOf(session: StudySession, studies: Studies): SessionState {
  return studies[session.activity] ?? startSession(session);
}

export function advanceStudies(session: StudySession, studies: Studies, event: SessionEvent): Studies {
  return { ...studies, [session.activity]: advance(session, sessionOf(session, studies), event) };
}

/** Looking around does not start a step: something has to be done in it. */
export function progressOf(session: StudySession, studies: Studies): Progress {
  const state = studies[session.activity];
  if (state === undefined) return "untouched";
  if (state.closed) return "closed";
  const { act: _act, ...done } = state;
  const { act: _none, ...fresh } = startSession(session);
  return JSON.stringify(done) === JSON.stringify(fresh) ? "untouched" : "started";
}

/** Where to go on: the last step opened, or the one after it when it was closed. Null when nothing is left. */
export function nextStep(steps: readonly StudySession[], studies: Studies, last: string | null): { step: StudySession; started: boolean } | null {
  const at = steps.findIndex(({ activity }) => activity === last);
  const step = steps[at];
  if (step !== undefined && progressOf(step, studies) !== "closed") return { step, started: true };
  const next = steps[at + 1];
  return next === undefined ? null : { step: next, started: progressOf(next, studies) !== "untouched" };
}
