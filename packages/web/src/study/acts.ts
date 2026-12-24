import type { Help, Html, Prompt, StudySession } from "./study-session.ts";
import { placesOf, type SessionState } from "./session-state.ts";

/** Everything that a session can have, in order. */
export const allActs = ["empezar", "retomar", "intentar", "leer", "reconstruir", "comparar", "conversar", "despues", "terminar"] as const;
export type Act = (typeof allActs)[number];

/** The acts of a session: those for which its activity has something. */
export function actsOf(session: StudySession): Act[] {
  return allActs.filter((act) => {
    switch (act) {
      case "retomar": return session.prompts.recall.length > 0;
      case "empezar": return session.prompts.recall.length === 0;
      case "intentar": return session.prompts.try.length > 0;
      case "leer": return session.reading !== null;
      case "reconstruir": return session.prompts.close.length > 0 || session.deliverables.length > 0;
      case "comparar": return session.debrief.length > 0 || session.criteria.length > 0 || answered(session).length > 0;
      case "conversar": return session.evaluations.some(({ later }) => !later);
      case "despues": return session.evaluations.some(({ later }) => later);
      case "terminar": return true;
    }
  });
}

/** The prompts of an activity that have an answer to put next to what the person wrote. */
export function answered({ prompts }: StudySession): Prompt[] {
  return [...prompts.try, ...prompts.guide, ...prompts.close].filter(({ answer }) => answer !== null);
}

/** What helps with a question to recall that did not come out: its answer, and what to go back to. */
export function reminderOf({ answer, help }: Prompt): (Help & { answer: Html | null }) | null {
  return answer === null && help === null ? null : { answer, concepts: help?.concepts ?? [], places: help?.places ?? [] };
}

/** Whether the person answered a question: on the screen, aloud or on paper. */
export function wasAnswered(state: SessionState, { reference }: Prompt): boolean {
  return state.confirmed.includes(reference) || state.spoken.includes(reference) || state.written[reference] !== undefined;
}

/** Whether an act already gave what it is for. It only guides the eye: nothing waits for it. */
export function isDone(session: StudySession, state: SessionState, act: Act): boolean {
  const did = (prompt: Prompt): boolean => wasAnswered(state, prompt);
  const { recall, close } = session.prompts;
  switch (act) {
    case "empezar": return true;
    case "retomar": return recall.every(({ reference }) => state.recalled[reference] !== undefined);
    case "intentar": return session.prompts.try.every(({ reference }) => state.confirmed.includes(reference));
    case "leer": {
      // With a single place, the first one is also the last: then it counts from the moment it is opened.
      const places = placesOf(session);
      const reached = state.act !== null && allActs.indexOf(state.act) >= allActs.indexOf("leer");
      return state.place === places.at(-1) && (places.length > 1 || reached);
    }
    case "reconstruir": return close.length > 0 && close.every(did);
    case "comparar": return state.opened.some((about) => about === "debrief" || about === "criteria" || [...session.prompts.try, ...session.prompts.guide, ...close].some(({ reference }) => reference === about));
    case "conversar": return questionsOf(session, false).some(did);
    case "despues": return questionsOf(session, true).some(did);
    case "terminar": return state.closed;
  }
}

/** The questions of its evaluations: those of now, or those for some weeks later. */
export function questionsOf({ evaluations }: StudySession, later: boolean): Prompt[] {
  return evaluations.filter((evaluation) => evaluation.later === later).flatMap(({ questions }) => questions);
}
