import type { Experiment } from "../figures/action/action.ts";
import { addTry, nothingTried, type Tried } from "../figures/action/exploration.ts";
import type { StudySession } from "./study-session.ts";

/**
 * What the person has done in a session. For now it lives in the memory of the page. The study server will keep it
 * later: only this module and the place that calls it know that.
 */
export interface SessionState {
  /** One answer for each question to recall. */
  recalled: readonly (Recollection | null)[];
  prediction: { text: string; committed: boolean };
  /** Whether the figure shows the action. It waits for a prediction, or for the person to ask. */
  measuring: boolean;
  experiment: Experiment;
  tried: Tried;
  page: number;
  /** At most one for each page, in the order of the book. */
  notes: readonly Note[];
  explanation: string;
  /** Whether the explanation aloud reached its end. */
  spoken: boolean;
  opened: readonly Fold[];
  judgement: Judgement | null;
  /** Whether the session was closed, with the marker at `page`. */
  closed: boolean;
}

/** A doubt, or anything else, that the person left on a page. */
export interface Note { page: number; text: string }

export const acts = ["retomar", "predecir", "leer", "explicar", "comparar", "terminar"] as const;
export type Act = (typeof acts)[number];
export type Recollection = "yes" | "no";
export type Judgement = "understood" | "review";
/** What the comparison puts side by side, one at a time. */
export const pieces = ["prediction", "questions", "explanation", "notes"] as const;
export type Piece = (typeof pieces)[number];
/** What stays folded until the person asks: each explanation, and each answer by its position. */
export type Fold = "prediction" | "explanation" | `answer-${number}`;

export type SessionEvent =
  | { type: "recall"; question: number; answer: Recollection | null }
  | { type: "write-prediction"; text: string }
  | { type: "commit-prediction" }
  | { type: "revise-prediction" }
  | { type: "measure-anyway" }
  | { type: "experiment"; experiment: Experiment }
  | { type: "turn-to"; page: number }
  | { type: "write-note"; page: number; text: string }
  | { type: "write-explanation"; text: string }
  | { type: "finish-speaking" }
  | { type: "open"; fold: Fold }
  | { type: "judge"; judgement: Judgement }
  | { type: "close" }
  | { type: "reopen" }
  | { type: "start-again" };

export function startSession(session: StudySession): SessionState {
  return {
    recalled: session.recall.questions.map(() => null),
    prediction: { text: "", committed: false },
    measuring: false,
    experiment: { system: "free", duration: 1.6, bends: [0, 0] },
    tried: nothingTried,
    page: readingPages(session).first,
    notes: [],
    explanation: "",
    spoken: false,
    opened: [],
    judgement: null,
    closed: false,
  };
}

export function advance(session: StudySession, state: SessionState, event: SessionEvent): SessionState {
  switch (event.type) {
    case "recall":
      if (state.recalled[event.question] === undefined) return state;
      return { ...state, recalled: state.recalled.with(event.question, event.answer) };
    case "write-prediction":
      return state.prediction.committed ? state : { ...state, prediction: { text: event.text.trim() === "" ? "" : event.text, committed: false } };
    case "commit-prediction": {
      const text = state.prediction.text.trim();
      return text === "" ? state : { ...measure(state), prediction: { text, committed: true } };
    }
    case "revise-prediction":
      return { ...state, prediction: { ...state.prediction, committed: false } };
    case "measure-anyway":
      return measure(state);
    case "experiment":
      return {
        ...state, experiment: event.experiment, tried: state.measuring ? addTry(state.tried, event.experiment) : state.tried,
      };
    case "turn-to": {
      if (!Number.isFinite(event.page)) return state;
      const { first, last } = readingPages(session);
      const page = Math.min(last, Math.max(first, Math.round(event.page)));
      return page === state.page ? state : { ...state, page, closed: false };
    }
    case "write-note": {
      const { first, last } = readingPages(session);
      if (event.page < first || event.page > last) return state;
      const others = state.notes.filter(({ page }) => page !== event.page);
      const notes = event.text.trim() === "" ? others : [...others, { page: event.page, text: event.text }];
      return { ...state, notes: notes.sort((a, b) => a.page - b.page) };
    }
    case "write-explanation":
      return { ...state, explanation: event.text };
    case "finish-speaking":
      return { ...state, spoken: true };
    case "open":
      return state.opened.includes(event.fold) ? state : { ...state, opened: [...state.opened, event.fold] };
    case "judge":
      return { ...state, judgement: state.judgement === event.judgement ? null : event.judgement };
    case "close":
      return { ...state, closed: true };
    case "reopen":
      return { ...state, closed: false };
    case "start-again":
      return startSession(session);
  }
}

function measure(state: SessionState): SessionState {
  return { ...state, measuring: true, tried: addTry(state.tried, state.experiment) };
}

/** Whether an act already gave what it is for. It only guides the eye: nothing waits for it. */
export function isDone(session: StudySession, state: SessionState, act: Act): boolean {
  switch (act) {
    case "retomar": return state.recalled.every((answer) => answer !== null);
    case "predecir": return state.prediction.committed;
    case "leer": return state.page === readingPages(session).last;
    case "explicar": return state.spoken || state.explanation.trim() !== "";
    case "comparar": return state.opened.length > 0;
    case "terminar": return state.closed;
  }
}

export function readingPages({ book }: StudySession): { first: number; last: number } {
  return { first: Math.min(...book.sections.map(({ from }) => from)), last: Math.max(...book.sections.map(({ to }) => to)) };
}

/** Position of the section of a page. Where one ends and another begins, it is the one that begins. */
export function sectionAt({ book }: StudySession, page: number): number {
  return book.sections.findLastIndex(({ from }) => from <= page);
}

export function actPath(activity: string, act: Act): string {
  return `/estudio/${activity}/${act}`;
}

/** The act of an address, or null when it is of nothing in this session. */
export function actAt(activity: string, path: string): Act | null {
  return acts.find((act) => actPath(activity, act) === path.replace(/\/$/, "")) ?? null;
}
