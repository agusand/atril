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

/** What a step still has from the act where the person was. What was left out before is not brought up. */
export function pendingOf(session: StudySession, studies: Studies): Act[] {
  const state = sessionOf(session, studies);
  const from = state.act === null ? 0 : allActs.indexOf(state.act);
  return actsOf(session).filter((act) => act !== "empezar" && act !== "despues" && act !== "terminar" && allActs.indexOf(act) >= from && !isDone(session, state, act));
}

/** Something that the person wrote. `place` is where the doubt came up, or null when it is not a doubt. */
export interface Thread { step: StudySession; place: string | null; text: string }

/**
 * What to pick up again: in this step, or in the nearest one before it, the doubt that is further on in the reading. If
 * nobody doubted, the last question that began to be answered.
 */
export function threadToPickUp(steps: readonly StudySession[], studies: Studies, current: StudySession): Thread | null {
  const before = steps.slice(0, steps.indexOf(current) + 1).reverse();
  for (const step of before) {
    const doubt = studies[step.activity]?.doubts.at(-1);
    if (doubt !== undefined) return { step, ...doubt };
  }
  for (const step of before) {
    const text = Object.values(studies[step.activity]?.written ?? {}).at(-1);
    if (text !== undefined) return { step, place: null, text };
  }
  return null;
}

/** The next two steps, to know where this goes. */
export function comingAfter(steps: readonly StudySession[], current: StudySession): StudySession[] {
  const at = steps.indexOf(current);
  return steps.slice(at + 1, at + 3);
}
