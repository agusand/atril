import type { Experiment } from "../figures/action/action.ts";
import { addTry, nothingTried, type Tried } from "../figures/action/exploration.ts";
import type { Act } from "./acts.ts";
import type { StudySession } from "./study-session.ts";

/**
 * What the person has done in one activity. For now it lives in the memory of the page; the study service will keep
 * it later. Everything written is kept with the reference of what asked for it, never with its position.
 */
export interface SessionState {
  /** Where the person was, to go back there. Null until something is opened. */
  act: Act | null;
  /** One of `placesOf`: a page of the book or a piece of the text. Null when there is nothing to read. */
  place: string | null;
  recalled: Readonly<Record<string, Recollection>>;
  written: Readonly<Record<string, string>>;
  /** Attempts already made, on the screen or on paper. */
  confirmed: readonly string[];
  /** What was said aloud until the end. */
  spoken: readonly string[];
  figures: Readonly<Record<string, FigureState>>;
  /** At most one for each place, in the order of the reading. */
  doubts: readonly Doubt[];
  /** What the person asked to see: the reference of a prompt or a question, or a fold of the activity. */
  opened: readonly string[];
  judgement: Judgement | null;
  closed: boolean;
}

export type Recollection = "yes" | "no";
export type Judgement = "understood" | "review";
export interface Doubt { place: string; text: string }
/** `measuring` says whether the figure shows the action. It waits for an attempt, or for the person to ask. */
export interface FigureState { experiment: Experiment; tried: Tried; measuring: boolean }

export type SessionEvent =
  | { type: "enter"; act: Act }
  | { type: "recall"; about: string; answer: Recollection | null }
  | { type: "write"; about: string; text: string }
  | { type: "confirm"; about: string; onPaper?: boolean }
  | { type: "revise"; about: string }
  | { type: "spoke"; about: string }
  | { type: "unveil"; about: string }
  | { type: "move-figure"; about: string; experiment: Experiment }
  | { type: "go-to"; place: string }
  | { type: "doubt"; place: string; text: string }
  | { type: "open"; about: string }
  | { type: "judge"; judgement: Judgement }
  | { type: "close" }
  | { type: "reopen" }
  | { type: "start-again" };

export function startSession(session: StudySession): SessionState {
  const withFigure = session.prompts.try.flatMap(({ reference, figure }) =>
    figure === null ? [] : [[reference, { experiment: figure.start, tried: nothingTried, measuring: false }] as const]);
  return {
    act: null, place: placesOf(session)[0] ?? null, recalled: {}, written: {}, confirmed: [], spoken: [],
    figures: Object.fromEntries(withFigure), doubts: [], opened: [], judgement: null, closed: false,
  };
}

/** Each place of the reading of an activity, in order. */
export function placesOf({ reading, prompts }: StudySession): string[] {
  if (reading === null) return [];
  if (reading.kind === "book") return reading.leaves.map(({ id }) => id);
  return [...reading.passages.map(({ name }) => name), ...prompts.guide.map(({ reference }) => reference)];
}

export function advance(session: StudySession, state: SessionState, event: SessionEvent): SessionState {
  switch (event.type) {
    case "enter": return { ...state, act: event.act };
    case "recall": return { ...state, recalled: put(state.recalled, event.about, event.answer) };
    case "write":
      return state.confirmed.includes(event.about) ? state : { ...state, written: put(state.written, event.about, event.text.trim() === "" ? null : event.text) };
    case "confirm": {
      const text = state.written[event.about];
      if (text === undefined && event.onPaper !== true) return state;
      const written = text === undefined ? state.written : put(state.written, event.about, text.trim());
      return measure({ ...state, written, confirmed: add(state.confirmed, event.about) }, event.about);
    }
    case "revise": return { ...state, confirmed: state.confirmed.filter((about) => about !== event.about) };
    case "spoke": return { ...state, spoken: add(state.spoken, event.about) };
    case "unveil": return measure(state, event.about);
    case "move-figure": {
      const figure = state.figures[event.about];
      if (figure === undefined) return state;
      const tried = figure.measuring ? addTry(figure.tried, event.experiment) : figure.tried;
      return { ...state, figures: put(state.figures, event.about, { ...figure, experiment: event.experiment, tried }) };
    }
    case "go-to":
      return event.place === state.place || !placesOf(session).includes(event.place) ? state : { ...state, place: event.place, closed: false };
    case "doubt": {
      const places = placesOf(session);
      if (!places.includes(event.place)) return state;
      const others = state.doubts.filter(({ place }) => place !== event.place);
      const doubts = event.text.trim() === "" ? others : [...others, { place: event.place, text: event.text }];
      return { ...state, doubts: doubts.sort((a, b) => places.indexOf(a.place) - places.indexOf(b.place)) };
    }
    case "open": return { ...state, opened: add(state.opened, event.about) };
    case "judge": return { ...state, judgement: state.judgement === event.judgement ? null : event.judgement };
    case "close": return { ...state, closed: true };
    case "reopen": return { ...state, closed: false };
    case "start-again": return startSession(session);
  }
}

function measure(state: SessionState, about: string): SessionState {
  const figure = state.figures[about];
  if (figure === undefined) return state;
  return { ...state, figures: put(state.figures, about, { ...figure, measuring: true, tried: addTry(figure.tried, figure.experiment) }) };
}

function add(list: readonly string[], item: string): readonly string[] {
  return list.includes(item) ? list : [...list, item];
}

/** The record with one value changed, or without it when there is none. */
function put<Value>(record: Readonly<Record<string, Value>>, key: string, value: Value | null): Readonly<Record<string, Value>> {
  if (value !== null) return { ...record, [key]: value };
  const { [key]: _gone, ...others } = record;
  return others;
}
