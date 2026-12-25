import { z } from "zod";
import {
  activityValue, journalEntry, ownerReference, problemValue, readingValue, recordableReference, sessionState, studyState, suggestionReason, understandingValue, writingKind, writingState,
} from "./study-state.ts";

// What the service and its clients say to each other. A browser can import this module: it uses nothing of Node.

export { changeRequest, undoRequest, utcOffset, type ChangeRequest, type UndoRequest } from "./study-state.ts";

export * from "./tutor-protocol.ts";

/** Raise the number only for a change that an old client could not understand. */
export const API = "/api/1";

const contentFingerprint = z.string().nullable();
const reference = z.string();

export const contentAnswer = z.strictObject({
  /** The content in use, to send it with each change. Null when there is none. */
  contentFingerprint,
  programs: z.array(z.strictObject({ id: z.string(), version: z.string(), title: z.string(), description: z.string().nullable() })),
});

/** What is read of a book: only those parts, or all of it when there are none. */
const resources = z.array(z.strictObject({
  edition: reference, parts: z.array(reference), role: z.enum(["core", "supplementary", "alternative", "reference"]), note: z.string().nullable(),
}));
/** In order. `skipIf` ends a sentence that begins with "you can skip it if". */
const steps = z.array(z.strictObject({ activity: reference, optional: z.boolean(), note: z.string().nullable(), skipIf: z.string().nullable(), resources }));

const stage = z.strictObject({
  id: z.string(), title: z.string(),
  /** Its subjects, what it is for, and why it comes there. */
  summary: z.string().nullable(), purpose: z.string().nullable(), whyHere: z.string().nullable(),
  optional: z.boolean(),
  /** It goes on from the end of the trunk. */
  destination: z.boolean(),
  /** Nothing of it is written yet: only what it will be. */
  isPlanned: z.boolean(),
  /** Its own ones. A stage with phases has them there. */
  steps,
  phases: z.array(z.strictObject({
    id: z.string(), title: z.string(), outcome: z.string().nullable(), isPlanned: z.boolean(), steps,
    /** The `exercise:` that closes it, or null when it is not written yet. */
    closing: reference.nullable(),
  })),
  /** Its main works, in the order in which they are read. In a planned stage they are all that is known of its readings. */
  resources,
});

const area = z.strictObject({
  id: z.string(), title: z.string(), level: z.string().nullable(), activities: z.array(reference),
  get areas() {
    return z.array(area);
  },
});

/** What a program contains. Each list is in the order of the content. */
export const programOutline = z.strictObject({
  id: z.string(), version: z.string(), title: z.string(), description: z.string().nullable(),
  /** The main route. */
  stages: z.array(stage),
  alternativeRoutes: z.array(z.strictObject({ id: z.string(), title: z.string(), useWhen: z.string().nullable(), stages: z.array(stage) })),
  areas: z.array(area),
  /** Its activities, editions, parts, concepts and problems, in order of study. */
  titles: z.array(z.strictObject({ reference, title: z.string() })),
});
export type ProgramOutline = z.infer<typeof programOutline>;
export const programAnswer = z.strictObject({ contentFingerprint, program: programOutline });

function progressIn<Value extends z.ZodType>(value: Value) {
  return z.strictObject({ reference, value: value.nullable(), carriedFrom: z.array(reference) });
}
const activityProgress = progressIn(activityValue);
const parts = z.array(progressIn(readingValue));
const concepts = z.array(progressIn(understandingValue));
const problemProgress = progressIn(problemValue);

export const progressAnswer = z.strictObject({
  contentFingerprint, activities: z.array(activityProgress), parts, concepts, problems: z.array(problemProgress),
});

export const writingsQuery = z.strictObject({ about: ownerReference });
const version = { changeId: z.uuid(), apartFrom: z.uuid().nullable() };
/** When the learner did it: UTC, in milliseconds since 1970, and how many minutes their clock was ahead of it, or null if it is not known. */
const made = { occurredAt: z.int(), utcOffset: z.int().nullable() };
/**
 * All that the question said while the text was written and it does not say now, the oldest first, and since when for this text. It is
 * Markdown, as its author wrote it. Empty when nothing changed. `isSure` is false when nobody knows if the learner had those words in view.
 */
const askedAs = z.array(z.strictObject({ title: z.string(), isSure: z.boolean(), ...made })).readonly();
const writings = z.array(writingState.extend({ shownAt: reference, ...made, ...version, askedAs }));
export const writingsAnswer = z.strictObject({ contentFingerprint, writings });

const DIGITS = "(?:0|[1-9][0-9]{0,15})";
export const textsQuery = z.strictObject({
  /** Only those that the program has. */
  program: z.string().optional(),
  kind: writingKind.optional(),
  /** Only the doubts that are not solved. */
  open: z.literal("true").optional(),
  /** All of them have to be in the text, in any order, also inside other words. Accents and capitals do not count. */
  words: z.string().max(200, "Write at most 200 characters.").optional(),
  /** The `next` of the page before, as it came. */
  before: z.string().regex(new RegExp(`^${DIGITS}-${DIGITS}$`), 'Write the "next" of the page before, as it came.').optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
});
export type TextsQuery = z.infer<typeof textsQuery>;
/** The last changed first, by the clock of the learner. */
export const textsAnswer = z.strictObject({
  contentFingerprint,
  texts: z.array(writingState.extend({
    ...made, ...version,
    /** What it is shown at today, as in `writings`. Empty while it waits for a decision, or when what it was about is gone. */
    shownAt: z.array(reference).readonly(),
    /** The activities, evaluations, problems, phases and programs in which to open it. Empty when nothing has it any more. */
    owners: z.array(reference).readonly(),
    /** What the first of its owners is called or, without any, what the one that it had was called. Null if nothing says it. */
    title: z.string().nullable(),
    /** What it was asked, with the words of when it last changed, in Markdown. Null when it answers nothing. */
    asked: z.string().nullable(),
    /** What the `where` of its place was called: the book and the chapter. */
    placeTitle: z.string().nullable(),
    /** The identifiers of the programs that have it. */
    programs: z.array(z.string()).readonly(),
  })).readonly(),
  /** To ask for the next page, or null when this is the last one. */
  next: z.string().nullable(),
});

const [actState, placeState, outcomeState, recallState, practiceState, answerState, hintState] = sessionState.options;
const shown = { ...made, carriedFrom: z.array(reference) };

const waiting = {
  reason: suggestionReason,
  successors: z.array(z.strictObject({ reference, equivalence: z.enum(["full", "partial", "none"]) })),
};

/** Everything of a program that the application needs to open. */
export const studyAnswer = z.strictObject({
  contentFingerprint,
  /** The last change that is in this answer, or 0. If the history has a later one, ask for all this again. */
  seq: z.int(),
  /** `restartedAt` is when it was begun again for the last time, or null. What was done before belongs to another time. */
  activities: z.array(activityProgress.extend({ restartedAt: z.int().nullable() })),
  parts, concepts,
  /** Those that close its phases and those of its activities. */
  problems: z.array(problemProgress.extend({ restartedAt: z.int().nullable() })),
  /**
   * How each session goes: only the details that have a value. The `occurredAt` of an `answer` is the first time that it was opened since
   * the activity or the problem was begun again or, if it was not opened since then, the first time of all. Each `hint` that was opened
   * comes in the same way, so a problem can have several.
   */
  sessions: z.array(z.discriminatedUnion("detail", [
    actState.extend(shown), placeState.extend(shown), outcomeState.extend(shown), recallState.extend(shown), practiceState.extend(shown),
    answerState.extend(shown), hintState.extend(shown),
  ])),
  /** Those of all its activities, their evaluations and its problems, in the order in which each was first written. */
  writings,
  /** Those about something that is no longer in its activities, until the learner decides about them. */
  unplaced: z.array(writingState.extend({
    ...waiting, ...made, ...version, askedAs,
    /** The activities, evaluations, problems and phases of the program in which to show it, or the program. */
    owners: z.array(reference),
    /** What it was about, as it was called when it was written. Null if nothing says it. */
    title: z.string().nullable(),
  })),
});

export const summaryQuery = z.strictObject({
  /** From when to give what was `done`: UTC, in milliseconds since 1970. */
  since: z.string().regex(/^\d{1,16}$/, "Write the milliseconds since 1970.").transform(Number),
});
/** How many are written, and how many were completed and skipped. What is skipped was not done. */
const readingCount = { written: z.int(), completed: z.int(), skipped: z.int() };
const programSummary = z.strictObject({
  id: z.string(),
  /** Its activities, each one once. */
  readings: z.strictObject(readingCount),
  /** The same of each edition that is the main work of some, in order of study. One that is read with two books is in both. */
  books: z.array(z.strictObject({ edition: reference, ...readingCount })),
  /** Those with everything that is not optional completed or skipped, and their problem done. They are since the last of those. */
  closedPhases: z.array(z.strictObject({ reference, ...made })),
  /** Those with something recorded, in order of study. `outcome` is how it went, since it was begun again, or null if the learner did not say. */
  problems: z.array(z.strictObject({ reference, status: problemValue.shape.status, outcome: outcomeState.shape.value.unwrap().shape.outcome.nullable(), ...made })),
  /** The doubts that are not solved. */
  openDoubts: z.int(),
  /** The activities completed, the chapters read and the problems done that are still so, since that moment, the last one first. */
  done: z.array(z.strictObject({ field: z.enum(["activity", "reading", "problem"]), reference, ...made })),
});
export type ProgramSummary = z.infer<typeof programSummary>;
/** What was done, in counts and dates. Something that two programs share is in both. */
export const summaryAnswer = z.strictObject({ contentFingerprint, seq: z.int(), programs: z.array(programSummary) });

const [activityState, readingState, understandingState, problemState] = studyState.options;
export const suggestionsAnswer = z.strictObject({
  contentFingerprint,
  suggestions: z.array(z.discriminatedUnion("field", [
    activityState.extend(waiting), readingState.extend(waiting), understandingState.extend(waiting), problemState.extend(waiting), writingState.extend(waiting),
    z.discriminatedUnion("detail", [
      actState.extend(waiting), placeState.extend(waiting), outcomeState.extend(waiting), recallState.extend(waiting), practiceState.extend(waiting),
      answerState.extend(waiting), hintState.extend(waiting),
    ]),
  ])),
});

export const historyQuery = z.strictObject({
  reference: recordableReference.optional(),
  /** Only changes with a lower `seq`, to ask for the next page. */
  before: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(500).default(100),
});
/** The newest first. */
export const historyAnswer = z.strictObject({ changes: z.array(journalEntry) });

/** `applied` is false when the same change was already stored. */
export const recordAnswer = z.strictObject({ applied: z.boolean(), change: journalEntry });

const branch = z.string().regex(/^[0-9a-f]{64}$/, "Write the branch as the copy gives it.");
/**
 * A copy with changes that the study does not have. `missing` says how many, and `later` how many the study has and the copy
 * does not. Null when there is none, or the person knows about them all.
 */
export const aheadCopy = z.strictObject({
  file: z.string(), time: z.string(), changes: z.int(), missing: z.int(), later: z.int(), branch,
}).nullable();
/** "I know, I restored an older one", about the `branch` of the copy that is ahead. */
export const keepRequest = z.strictObject({ branch });

/**
 * Those that a newer version of Atril wrote, the last one first. They are not damaged, but this version cannot read them: updating is
 * what lets one use them. They can have what is nowhere else, and are never deleted. `changes` is null when it cannot be known.
 */
export const newerCopies = z.array(z.strictObject({ file: z.string(), time: z.string(), changes: z.int().nullable() })).readonly();

const copies = z.strictObject({
  /** Where they are, in the computer of the service. */
  folder: z.string(),
  /** When the last one was made, in UTC. Null when there is none. */
  last: z.string().nullable(),
  copies: z.int(),
  /** Whether they are on the same volume as the study, so that one failure can take both. */
  sameVolume: z.boolean(),
  /** Code of what went wrong in the last try, or null if it went well. `damaged` speaks of the study itself. */
  failure: z.string().nullable(),
  /** How many old ones could not be deleted in the last try. */
  notDeleted: z.int(),
  /** How many have some change that the study does not have. They are never deleted. */
  apart: z.int(),
  /** If there is one, an older or empty study may have taken the place of the last one. It stays until the person answers or recovers. */
  ahead: aheadCopy,
  newer: newerCopies,
});
/** `second` is null while no second folder is configured: then one failure of the disk loses everything. */
export const backupsAnswer = z.strictObject({
  main: copies, second: copies.nullable(),
  /** When the service last tried, in UTC. */
  lastTry: z.string(),
  /** What to write in a terminal of the computer of the service to put back the last good copy, as it is. */
  recoverCommand: z.string(),
  /**
   * The copy outside of this computer, by what whoever sends it wrote. Null when it is not known: nobody says it, or it cannot be
   * understood. `last` is the last one that is there: when it was made and how many changes it has. `foundAt` is when everything was last
   * found there, and `hasFailed` speaks of the last try. While `isPublic` anybody could read it, and nothing more is sent.
   */
  outside: z.strictObject({
    last: z.strictObject({ time: z.string(), changes: z.int() }).nullable(), foundAt: z.string().nullable(), lastTry: z.string().nullable(),
    hasFailed: z.boolean(), isPublic: z.boolean(),
  }).nullable(),
});
export type BackupsAnswer = z.infer<typeof backupsAnswer>;

/**
 * The copy to speak of when both folders have one ahead: the one that has more of the study and then the one with more changes,
 * as recovering chooses.
 */
export function aheadOf({ main, second }: Pick<BackupsAnswer, "main" | "second">): NonNullable<BackupsAnswer["main"]["ahead"]> | null {
  return [main.ahead, second?.ahead ?? null].filter((copy) => copy !== null)
    .sort((one, other) => (one.later - other.later) || (other.missing - one.missing))[0] ?? null;
}

export const errorAnswer = z.strictObject({ error: z.strictObject({ code: z.string(), message: z.string() }) });
