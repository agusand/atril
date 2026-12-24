import { actsOf, allActs, isDone, type Act } from "./acts.ts";
import { nextStep, progressOf, sessionOf, type Studies } from "./studies.ts";
import type { StudySession } from "./study-session.ts";

/**
 * Where the person is in a program: about to begin it, in the middle of a step, between two, or at the end of what is
 * written. `closed` is the step that was just finished, if that is where one comes from.
 */
export type Standing =
  | { kind: "first" | "resume" | "next"; step: StudySession; closed: StudySession | null }
  | { kind: "done"; step: null; closed: StudySession | null };

/** `last` is the last activity that was open. */
export function standingOf(steps: readonly StudySession[], studies: Studies, last: string | null): Standing {
  const from = steps.find(({ activity }) => activity === last);
  const closed = from !== undefined && progressOf(from, studies) === "closed" ? from : null;
  const going = nextStep(steps, studies, last);
  if (going === null) return { kind: "done", step: null, closed };
  return { kind: going.started ? "resume" : closed === null ? "first" : "next", step: going.step, closed };
}

/** Where a step opens. After stopping halfway it is the reading: the session was ended, and what is left is to go on. */
export function actToResume(session: StudySession, studies: Studies): Act {
  const { act, closed } = sessionOf(session, studies);
  return act === "terminar" && closed === "halfway" ? "leer" : act ?? actsOf(session)[0] ?? "terminar";
}

/** What a step still has from the act where the person was. What was left out before is not brought up. */
export function pendingOf(session: StudySession, studies: Studies): Act[] {
  const state = sessionOf(session, studies);
  const from = state.act === null ? 0 : allActs.indexOf(actToResume(session, studies));
  return actsOf(session).filter((act) => act !== "empezar" && act !== "despues" && act !== "terminar" && allActs.indexOf(act) >= from && !isDone(session, state, act));
}

/** Something that the person wrote. `place` is where the doubt came up, or null when it is not a doubt. */
export interface Thread { step: StudySession; place: string | null; text: string }

/** What to pick up again in a program: the latest doubt. If nobody doubted, the last text that was written. */
export function threadToPickUp(steps: readonly StudySession[], studies: Studies): Thread | null {
  const among = (textsOf: (step: StudySession) => (Omit<Thread, "step"> & { at: number })[]): Thread | null => {
    const latest = steps.flatMap((step) => textsOf(step).map((text) => ({ step, ...text }))).sort((a, b) => b.at - a.at)[0];
    return latest === undefined ? null : { step: latest.step, place: latest.place, text: latest.text };
  };
  return among(({ activity }) => [...studies[activity]?.doubts ?? []]) ?? among(({ activity }) => {
    const { written = {}, writtenAt = {} } = studies[activity] ?? {};
    return Object.entries(written).map(([about, text]) => ({ place: null, text, at: writtenAt[about] ?? 0 }));
  });
}

/** The next two steps that are not closed, to know where this goes. */
export function comingAfter(steps: readonly StudySession[], studies: Studies, current: StudySession): StudySession[] {
  return steps.slice(steps.indexOf(current) + 1).filter((step) => progressOf(step, studies) !== "closed").slice(0, 2);
}
