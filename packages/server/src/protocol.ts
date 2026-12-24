import { z } from "zod";
import {
  activityValue, journalEntry, ownerReference, readingValue, recordableReference, sessionState, studyState, suggestionReason, understandingValue, writingState,
} from "./study-state.ts";

// What the service and its clients say to each other. A browser can import this module: it uses nothing of Node.

export { changeRequest, undoRequest, utcOffset, type ChangeRequest, type UndoRequest } from "./study-state.ts";

/** Raise the number only for a change that an old client could not understand. */
export const API = "/api/1";

const contentFingerprint = z.string().nullable();
const reference = z.string();

export const contentAnswer = z.strictObject({
  /** The content in use, to send it with each change. Null when there is none. */
  contentFingerprint,
  programs: z.array(z.strictObject({ id: z.string(), version: z.string(), title: z.string(), description: z.string().nullable() })),
});

const stage = z.strictObject({
  id: z.string(), title: z.string(), purpose: z.string().nullable(), optional: z.boolean(),
  /** Empty in a stage that is planned but not written. */
  steps: z.array(z.strictObject({ activity: reference, optional: z.boolean(), note: z.string().nullable() })),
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
  /** Its activities, editions, parts and concepts, in order of study. */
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

export const progressAnswer = z.strictObject({ contentFingerprint, activities: z.array(activityProgress), parts, concepts });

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

const [actState, placeState, outcomeState, recallState, practiceState, answerState] = sessionState.options;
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
  /**
   * How each session goes: only the details that have a value. The `occurredAt` of an `answer` is the first time that it was opened since
   * the activity was begun again or, if it was not opened since then, the first time of all.
   */
  sessions: z.array(z.discriminatedUnion("detail", [
    actState.extend(shown), placeState.extend(shown), outcomeState.extend(shown), recallState.extend(shown), practiceState.extend(shown),
    answerState.extend(shown),
  ])),
  /** Those of all its activities and their evaluations, in the order in which each was first written. */
  writings,
  /** Those about something that is no longer in its activities, until the learner decides about them. */
  unplaced: z.array(writingState.extend({
    ...waiting, ...made, ...version, askedAs,
    /** The activities and evaluations of the program in which to show it. */
    owners: z.array(reference),
    /** What it was about, as it was called when it was written. Null if nothing says it. */
    title: z.string().nullable(),
  })),
});

const [activityState, readingState, understandingState] = studyState.options;
export const suggestionsAnswer = z.strictObject({
  contentFingerprint,
  suggestions: z.array(z.discriminatedUnion("field", [
    activityState.extend(waiting), readingState.extend(waiting), understandingState.extend(waiting), writingState.extend(waiting),
    z.discriminatedUnion("detail", [
      actState.extend(waiting), placeState.extend(waiting), outcomeState.extend(waiting), recallState.extend(waiting), practiceState.extend(waiting),
      answerState.extend(waiting),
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
