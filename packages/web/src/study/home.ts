import { allActs, isDone, questionsOf, wasAnswered, type Act } from "./acts.ts";
import { placesOf, type SessionState } from "./session-state.ts";
import { isOpen, progressOf, sessionOf, type Studies } from "./studies.ts";
import type { Asked, Step } from "./study-session.ts";

/**
 * Where the person is in a program: about to begin it, in the middle of a step, between two, at the end of what is written, or
 * in one where nothing is written yet. `closed` is the step that was just finished, if that is where one comes from.
 */
export type Standing =
  | { kind: "first" | "resume" | "next"; step: Step; closed: Step | null }
  | { kind: "done" | "unwritten"; step: null; closed: Step | null };

/**
 * What to read now is always the first step of the route that is still open, wherever one was last: what one leaves out is marked, and what
 * was begun further on is in `leftOpen`. `last` is the last activity that was open.
 */
export function standingOf(steps: readonly Step[], studies: Studies, last: string | null): Standing {
  const from = steps.find(({ activity }) => activity === last);
  const closed = from !== undefined && progressOf(from, studies) === "closed" ? from : null;
  const step = steps.find((each) => isOpen(each, studies));
  if (step === undefined) return { kind: steps.length === 0 ? "unwritten" : "done", step: null, closed };
  if (progressOf(step, studies) === "started") return { kind: "resume", step, closed };
  return { kind: steps.every((each) => progressOf(each, studies) === "untouched") ? "first" : "next", step, closed };
}

/** What was begun and not finished, apart from the step that is proposed. The last one that was open goes first. */
export function leftOpen(steps: readonly Step[], studies: Studies, last: string | null): Step[] {
  const { step: proposed } = standingOf(steps, studies, last);
  return steps.filter((step) => step !== proposed && progressOf(step, studies) === "started")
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

/** Something that the person wrote. `place` is where the doubt came up, or null when it is not a doubt. */
export interface Thread { step: Step; place: string | null; text: string }

/** What to pick up again in a program: the latest doubt. If nobody doubted, the last text that was written. */
export function threadToPickUp(steps: readonly Step[], studies: Studies): Thread | null {
  const among = (textsOf: (step: Step) => (Omit<Thread, "step"> & { at: number })[]): Thread | null => {
    const latest = steps.flatMap((step) => textsOf(step).map((text) => ({ step, ...text }))).sort((a, b) => b.at - a.at)[0];
    return latest === undefined ? null : { step: latest.step, place: latest.place, text: latest.text };
  };
  return among(({ activity }) => [...studies[activity]?.doubts ?? []]) ?? among(({ activity }) => {
    const { written = {}, writtenAt = {} } = studies[activity] ?? {};
    return Object.entries(written).map(([about, text]) => ({ place: null, text, at: writtenAt[about] ?? 0 }));
  });
}

/** The next two steps that are open, to know where this goes. */
export function comingAfter(steps: readonly Step[], studies: Studies, current: Step): Step[] {
  return steps.slice(steps.indexOf(current) + 1).filter((step) => isOpen(step, studies)).slice(0, 2);
}
