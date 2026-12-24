import type { Experiment } from "../figures/action/action.ts";
import { addTry, nothingTried, type Tried } from "../figures/action/exploration.ts";
import type { Act } from "./acts.ts";
import type { Notebook } from "./study-session.ts";

/**
 * What the person has done in one activity or in one problem. Everything written is kept with the reference of what asked for it, never
 * with its position.
 */
export interface SessionState {
  /** Where the person was, to go back there. Null until something is opened. */
  act: Act | null;
  /** Whether something was done in it. Looking around is not enough. */
  begun: boolean;
  /** One of `placesOf`: a page of the book or a piece of the text. Null when there is nothing to read. */
  place: string | null;
  recalled: Readonly<Record<string, Recollection>>;
  written: Readonly<Record<string, string>>;
  /** When each of those texts was last changed: UTC, in milliseconds. */
  writtenAt: Readonly<Record<string, number>>;
  /** What their questions said while they were written, if today they say something else. */
  askedBefore: Readonly<Record<string, readonly Wording[]>>;
  /** Attempts already made, on the screen or on paper. */
  confirmed: readonly string[];
  /** What was said aloud until the end. */
  spoken: readonly string[];
  figures: Readonly<Record<string, FigureState>>;
  /** They answer nothing, and stay when it begins again. */
  notes: readonly NoteText[];
  /** At most one for each place, in the order of the reading. */
  doubts: readonly Doubt[];
  /** What the person asked to see: the reference of a prompt or a question, or a fold of the activity. */
  opened: readonly string[];
  /** The questions whose answer was seen since the step was begun, in any device. It does not open them here. */
  seen: readonly string[];
  /** How many hints of a problem were opened. */
  hints: number;
  judgement: Judgement | null;
  /**
   * Whether the session was ended, and if it was at the end of the reading. Halfway, the step stays open, and a problem is left for later.
   * One that is skipped was not read here: the person knew it, or did not want it.
   */
  closed: "whole" | "halfway" | "skipped" | null;
  /** What was written before starting again, the oldest first. */
  earlier: readonly EarlierText[];
  /** Other texts about the same thing, written at the same time in another tab or device. None is thrown away. */
  others: readonly OtherText[];
  /** Texts that the person deleted while this page is open, the last one at the end. They can come back. */
  erased: readonly OtherText[];
  /** Texts about something that this step does not ask any more. */
  unplaced: readonly UnplacedText[];
}

/**
 * `about` is what asked for it, or the place of a doubt. `utcOffset` is how many minutes the clock of the person was ahead of UTC then,
 * or null if it is not known, and `askedAs` what the question said while it was written, if today it says something else.
 */
export interface Written { about: string; text: string; at: number; utcOffset: number | null; askedAs: readonly Wording[] }
/** What a question said since `occurredAt`, for a text: Markdown. `isSure` says whether the person had those words in view. */
export interface Wording { title: string; isSure: boolean; occurredAt: number; utcOffset: number | null }
/** `isDoubt` tells a doubt from an answer, which can be about the same question. A doubt is still open after beginning again. */
export interface EarlierText extends Written { isDoubt: boolean }
export interface OtherText extends EarlierText { id: string }
/** `title` is what it was about, as it was called. `canMove` says whether something took its place, and `canDecide` whether it is known what became of it. */
export interface UnplacedText { id: string; title: string | null; text: string; at: number; utcOffset: number | null; askedAs: readonly Wording[]; canMove: boolean; canDecide: boolean }

/** Markdown with its formulas in TeX, as it was typed. */
export interface NoteText { id: string; text: string; at: number; utcOffset: number | null }

export type Recollection = "yes" | "no";
export type Judgement = "understood" | "review";
export interface Doubt { place: string; text: string; at: number }
/** `measuring` says whether the figure shows the action. It waits for an attempt, or for the person to ask. */
export interface FigureState { experiment: Experiment; tried: Tried; measuring: boolean }

/** How a chapter was before a mark said that it was read. */
export interface ChapterBefore { reference: string; status: "pending" | "in-progress" | "partially-read"; page?: string }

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
  /** Begins a note, changes it or, without text, deletes it. The screen gives the identifier of a new one: a UUID. */
  | { type: "note"; id: string; text: string }
  | { type: "open"; about: string }
  | { type: "judge"; judgement: Judgement }
  | { type: "close" }
  /** Says at once how it is, without going through it. */
  | { type: "mark"; closed: NonNullable<SessionState["closed"]> }
  /** Opens the next hint. */
  | { type: "hint" }
  /**
   * `chapters` are those that a mark said to be read, to leave them as they were. Without them, a light reading takes back all of its own.
   * `place` is where one was, if the mark moved it: nothing is read by going back there.
   */
  | { type: "reopen"; chapters?: readonly ChapterBefore[]; place?: string }
  | { type: "start-again"; chapters?: readonly ChapterBefore[] }
  /** Takes away one of the `others`. */
  | { type: "leave-out"; id: string }
  /** Brings back one of the `erased`. */
  | { type: "restore"; id: string }
  /** What to do with one of the `unplaced`: to what took the place of its question, or out of the step. */
  | { type: "settle"; id: string; answer: "move" | "put-aside" };

export function startSession(session: Notebook): SessionState {
  const withFigure = session.prompts.try.flatMap(({ reference, figure }) =>
    figure === null ? [] : [[reference, { experiment: figure.start, tried: nothingTried, measuring: false }] as const]);
  return {
    act: null, begun: false, place: placesOf(session)[0] ?? null, recalled: {}, written: {}, writtenAt: {}, askedBefore: {}, confirmed: [], spoken: [],
    figures: Object.fromEntries(withFigure), doubts: [], notes: [], opened: [], seen: [], hints: 0, judgement: null, closed: null, earlier: [], others: [], erased: [], unplaced: [],
  };
}

/** Each place of the reading of an activity, in order. */
export function placesOf({ reading, prompts }: Notebook): string[] {
  if (reading === null) return [];
  if (reading.kind === "book") return reading.leaves.map(({ id }) => id);
  return [...reading.passages.map(({ name }) => name), ...prompts.guide.map(({ reference }) => reference)];
}

/** Whether the person left something in it: words, an answer in any way, a hint or an answer that was opened, or how it went. */
export function hasWork({ written, doubts, others, confirmed, spoken, recalled, opened, seen, hints, judgement }: SessionState): boolean {
  return [Object.keys(written), Object.keys(recalled), doubts, others, confirmed, spoken, opened, seen].some((some) => some.length > 0) || hints > 0 || judgement !== null;
}

/** The first one when it is not known. */
export function indexOfPlace(session: Notebook, place: string | null): number {
  return Math.max(0, placesOf(session).indexOf(place ?? ""));
}

/** `at` is when it happened: UTC, in milliseconds. */
export function advance(session: Notebook, state: SessionState, event: SessionEvent, at = Date.now()): SessionState {
  const next = step(session, state, event, at);
  // Looking around does not begin anything, and a note neither: one can write it before reading.
  return next === state || next.begun || event.type === "enter" || event.type === "start-again" || event.type === "note" ? next : { ...next, begun: true };
}

function step(session: Notebook, state: SessionState, event: SessionEvent, at: number): SessionState {
  switch (event.type) {
    case "enter": return { ...state, act: event.act };
    case "recall": return { ...state, recalled: put(state.recalled, event.about, event.answer) };
    case "write": {
      const text = event.text.trim() === "" ? null : event.text;
      if (state.confirmed.includes(event.about) || (text ?? undefined) === state.written[event.about]) return state;
      return { ...state, written: put(state.written, event.about, text), writtenAt: put(state.writtenAt, event.about, text === null ? null : at) };
    }
    case "confirm": {
      const text = state.written[event.about];
      if (text === undefined && event.onPaper !== true) return state;
      const trimmed = text?.trim();
      const written = trimmed === undefined ? state.written : put(state.written, event.about, trimmed);
      const writtenAt = trimmed === text ? state.writtenAt : put(state.writtenAt, event.about, at);
      return measure({ ...state, written, writtenAt, confirmed: add(state.confirmed, event.about) }, event.about);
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
      return event.place === state.place || !placesOf(session).includes(event.place) ? state : { ...state, place: event.place, closed: null };
    case "doubt": {
      const places = placesOf(session);
      if (!places.includes(event.place)) return state;
      const others = state.doubts.filter(({ place }) => place !== event.place);
      if (event.text.trim() === "" && others.length === state.doubts.length) return state;
      const doubts = event.text.trim() === "" ? others : [...others, { place: event.place, text: event.text, at }];
      return { ...state, doubts: doubts.sort((a, b) => places.indexOf(a.place) - places.indexOf(b.place)) };
    }
    case "note": {
      const isKnown = state.notes.some(({ id }) => id === event.id);
      if (event.text.trim() === "") return isKnown ? { ...state, notes: state.notes.filter(({ id }) => id !== event.id) } : state;
      const written = { id: event.id, text: event.text, at, utcOffset: null };
      return { ...state, notes: isKnown ? state.notes.map((note) => (note.id === event.id ? written : note)) : [...state.notes, written] };
    }
    case "open": return { ...state, opened: add(state.opened, event.about) };
    case "judge": return { ...state, judgement: state.judgement === event.judgement ? null : event.judgement };
    case "close": return { ...state, closed: state.place === (placesOf(session).at(-1) ?? null) ? "whole" : "halfway" };
    case "mark": return { ...state, closed: event.closed, place: event.closed === "whole" ? placesOf(session).at(-1) ?? null : state.place };
    case "hint": return "exercise" in session && state.hints < session.hints ? { ...state, hints: state.hints + 1 } : state;
    case "reopen": return { ...state, closed: null, place: event.place ?? state.place };
    case "start-again": return { ...startSession(session), unplaced: state.unplaced, notes: state.notes, earlier: [...state.earlier, ...state.others, ...everyText(state)].map(({ about, text, at: when, utcOffset, askedAs, isDoubt }) => ({ about, text, at: when, utcOffset, askedAs, isDoubt })).sort((a, b) => a.at - b.at) };
    case "settle": return { ...state, unplaced: state.unplaced.filter(({ id }) => id !== event.id) };
    case "leave-out": return { ...state, others: state.others.filter(({ id }) => id !== event.id) };
    case "restore": {
      const back = state.erased.find(({ id }) => id === event.id);
      if (back === undefined) return state;
      const { about, text, isDoubt } = back;
      const next = { ...state, erased: state.erased.filter((each) => each !== back) };
      // What was written since stays where it is, and this is seen next to it.
      if (isDoubt ? state.doubts.some(({ place }) => place === about) : state.written[about] !== undefined) return { ...next, others: [...state.others, { ...back, at }] };
      return isDoubt ? step(session, next, { type: "doubt", place: about, text }, at) : { ...next, written: put(state.written, about, text), writtenAt: put(state.writtenAt, about, at) };
    }
  }
}

/** Everything written now, the oldest first. */
function everyText({ written, writtenAt, askedBefore, doubts }: SessionState): EarlierText[] {
  const texts = Object.entries(written).map(([about, text]) => ({ about, text, at: writtenAt[about] ?? 0, utcOffset: null, askedAs: askedBefore[about] ?? [], isDoubt: false }));
  return [...texts, ...doubts.map(({ place, text, at }) => ({ about: place, text, at, utcOffset: null, askedAs: [], isDoubt: true }))].sort((a, b) => a.at - b.at);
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
