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
      case "comparar": return piecesOf(session).length > 0;
      case "conversar": return session.evaluations.some(({ later }) => !later);
      case "despues": return session.evaluations.some(({ later }) => later);
      case "terminar": return true;
    }
  });
}

/** What there is to put next to what the person wrote, in the order in which they wrote it. */
export const pieces = ["attempts", "guides", "closing", "debrief"] as const;
export type Piece = (typeof pieces)[number];

export function piecesOf(session: StudySession): Piece[] {
  const { prompts, criteria, debrief } = session;
  const some = (list: readonly Prompt[]): boolean => list.some(({ answer }) => answer !== null);
  const has: Readonly<Record<Piece, boolean>> = {
    attempts: some(prompts.try), guides: some(prompts.guide), closing: some(prompts.close) || criteria.length > 0, debrief: debrief.length > 0,
  };
  return pieces.filter((piece) => has[piece]);
}

/** Whether something of a piece was opened. */
export function wasOpened({ prompts }: StudySession, { opened }: SessionState, piece: Piece): boolean {
  const among = (list: readonly Prompt[]): boolean => list.some(({ reference }) => opened.includes(reference));
  switch (piece) {
    case "attempts": return among(prompts.try);
    case "guides": return among(prompts.guide);
    case "closing": return opened.includes("criteria") || among(prompts.close);
    case "debrief": return opened.includes("debrief");
  }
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
    case "comparar": {
      // What was said before reading and what was rebuilt at the end. The rest is there for whoever wants it.
      const shown = piecesOf(session);
      const main = shown.filter((piece) => piece === "attempts" || piece === "closing");
      return main.length > 0 ? main.every((piece) => wasOpened(session, state, piece)) : shown.some((piece) => wasOpened(session, state, piece));
    }
    case "conversar": return questionsOf(session, false).some(did);
    case "despues": return questionsOf(session, true).some(did);
    case "terminar": return state.closed !== null;
  }
}

/** The questions of its evaluations: those of now, or those for some weeks later. */
export function questionsOf({ evaluations }: Pick<StudySession, "evaluations">, later: boolean): Prompt[] {
  return evaluations.filter((evaluation) => evaluation.later === later).flatMap(({ questions }) => questions);
}
