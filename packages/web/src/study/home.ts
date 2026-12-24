import { allActs, isDone, questionsOf, wasAnswered, type Act } from "./acts.ts";
import { placesOf, type SessionState } from "./session-state.ts";
import { progressOf, sessionOf, type Studies } from "./studies.ts";
import type { Asked, Step, Subject } from "./study-session.ts";

/** What was begun and not finished, apart from what is proposed now. The last one that was open goes first. */
export function leftOpen(steps: readonly Step[], studies: Studies, now: Subject | null, last: string | null): Step[] {
  return steps.filter((step) => step !== now && progressOf(step, studies) === "started")
    .sort((a, b) => Number(b.activity === last) - Number(a.activity === last));
}

/** Whether the reading was opened, or a place of it was chosen. */
export function hasRead(session: Step, { act, place }: SessionState): boolean {
  return place !== null && (place !== placesOf(session)[0] || (act !== null && allActs.indexOf(act) >= allActs.indexOf("leer")));
}

/** Whether a reading was begun and is not at its last place. */
export function isReadingLeft(session: Step, state: SessionState): boolean {
  return hasRead(session, state) && state.place !== placesOf(session).at(-1);
}

/** Where a step opens. If a reading was left before its end and one only looked at a later act, it is the reading. */
export function actToResume(session: Step, studies: Studies): Act {
  const state = sessionOf(session, studies);
  const act = state.act ?? session.acts[0] ?? "terminar";
  const isLater = allActs.indexOf(act) > allActs.indexOf("leer");
  return isLater && isReadingLeft(session, state) && !didSomethingIn(session, state, act) ? "leer" : act;
}

/** Whether one wrote, spoke, worked on paper or opened an answer in an act that comes after the reading. Ending the session is not to go on from it. */
function didSomethingIn({ prompts, evaluations, reading }: Step, state: SessionState, act: Act): boolean {
  const saw = ({ reference }: Asked): boolean => state.opened.includes(reference) || state.seen.includes(reference);
  const did = (prompt: Asked): boolean => wasAnswered(state, prompt) || saw(prompt);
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
export function pendingOf(session: Step, studies: Studies): Act[] {
  const state = sessionOf(session, studies);
  const from = state.act === null ? 0 : allActs.indexOf(actToResume(session, studies));
  const isLeft = (act: Act): boolean => allActs.indexOf(act) >= from || (act === "leer" && isReadingLeft(session, state));
  return session.acts.filter((act) => act !== "empezar" && act !== "despues" && act !== "terminar" && isLeft(act) && !isDone(session, state, act));
}

