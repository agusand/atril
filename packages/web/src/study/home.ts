import { actsOf, allActs, isDone, questionsOf, wasAnswered, type Act } from "./acts.ts";
import { placesOf, type SessionState } from "./session-state.ts";
import { nextStep, progressOf, sessionOf, type Studies } from "./studies.ts";
import type { Prompt, StudySession } from "./study-session.ts";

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

/** Whether the reading was opened, or a place of it was chosen. */
export function hasRead(session: StudySession, { act, place }: SessionState): boolean {
  return place !== null && (place !== placesOf(session)[0] || (act !== null && allActs.indexOf(act) >= allActs.indexOf("leer")));
}

/** Whether a reading was begun and is not at its last place. */
export function isReadingLeft(session: StudySession, state: SessionState): boolean {
  return hasRead(session, state) && state.place !== placesOf(session).at(-1);
}

/** Where a step opens. If a reading was left before its end and one only looked at a later act, it is the reading. */
export function actToResume(session: StudySession, studies: Studies): Act {
  const state = sessionOf(session, studies);
  const act = state.act ?? actsOf(session)[0] ?? "terminar";
  const isLater = allActs.indexOf(act) > allActs.indexOf("leer");
  return isLater && isReadingLeft(session, state) && !didSomethingIn(session, state, act) ? "leer" : act;
}

/** Whether one wrote, spoke, worked on paper or opened an answer in an act that comes after the reading. Ending the session is not to go on from it. */
function didSomethingIn({ prompts, evaluations, reading }: StudySession, state: SessionState, act: Act): boolean {
  const saw = ({ reference }: Prompt): boolean => state.opened.includes(reference) || state.seen.includes(reference);
  const did = (prompt: Prompt): boolean => wasAnswered(state, prompt) || saw(prompt);
  switch (act) {
    case "reconstruir": return prompts.close.some((prompt) => wasAnswered(state, prompt));
    case "comparar": {
      // The answers of the other questions can also be opened where they are asked, unless that is a book.
      const asked = reading?.kind === "book" ? reading.asked.map(({ prompt }) => prompt) : [];
      return prompts.close.some(saw) || ["criteria", "debrief"].some((fold) => state.opened.includes(fold)) ||
        [...prompts.try, ...prompts.guide].some((prompt) => asked.includes(prompt.reference) && saw(prompt));
    }
    case "conversar": return questionsOf({ evaluations }, false).some(did);
    case "despues": return questionsOf({ evaluations }, true).some(did);
    default: return false;
  }
}

/** What a step still has from the act where the person was, and its reading if it was left before the end. The rest that was left out before is not brought up. */
export function pendingOf(session: StudySession, studies: Studies): Act[] {
  const state = sessionOf(session, studies);
  const from = state.act === null ? 0 : allActs.indexOf(actToResume(session, studies));
  const isLeft = (act: Act): boolean => allActs.indexOf(act) >= from || (act === "leer" && isReadingLeft(session, state));
  return actsOf(session).filter((act) => act !== "empezar" && act !== "despues" && act !== "terminar" && isLeft(act) && !isDone(session, state, act));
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
