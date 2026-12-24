import { entityReference } from "academic-content";
import { z } from "zod";

// What the learner can state, and the shape of each change. See "What is recorded" in the guide.

type RecordedKind = "activity" | "part" | "edition" | "concept";

function referenceTo(...kinds: readonly RecordedKind[]) {
  return entityReference.regex(new RegExp(`^(?:${kinds.join("|")}):`), `Write a reference that starts with "${kinds.join(':" or "')}:".`);
}

const page = z.string().regex(/^\S(?:.{0,18}\S)?$/, 'Write the page as printed, such as "112" or "xii", with at most 20 characters.');

export const activityValue = z.strictObject({ status: z.enum(["pending", "in-progress", "partially-completed", "completed", "skipped"]) });
export type ActivityValue = z.infer<typeof activityValue>;

/**
 * Only a reading that was started and not finished has a page where it goes on. Skipping is a decision of a program, so it
 * belongs to its activity: a chapter is shared by all of them.
 */
export const readingValue = z.discriminatedUnion("status", [
  z.strictObject({ status: z.enum(["pending", "read"]) }),
  z.strictObject({ status: z.enum(["in-progress", "partially-read"]), page: page.optional() }),
]);
export type ReadingValue = z.infer<typeof readingValue>;

export const understandingValue = z.strictObject({ status: z.enum(["pending", "understood", "needs-review"]) });
export type UnderstandingValue = z.infer<typeof understandingValue>;

/** What the learner decides about an old identifier and one of its successors. */
export const successionValue = z.strictObject({ decision: z.enum(["accepted", "declined"]) });

const activity = { field: z.literal("activity"), reference: referenceTo("activity") };
const reading = { field: z.literal("reading"), reference: referenceTo("part", "edition") };
const understanding = { field: z.literal("understanding"), reference: referenceTo("concept") };
const recordedReference = referenceTo("activity", "part", "edition", "concept");
/** `successor` is null when nothing took the place of the old identifier. */
const succession = { field: z.literal("succession"), reference: recordedReference, successor: recordedReference.nullable() };

/** The current value of an activity, a part, an edition or a concept. */
export const studyState = z.discriminatedUnion("field", [
  z.strictObject({ ...activity, value: activityValue }),
  z.strictObject({ ...reading, value: readingValue }),
  z.strictObject({ ...understanding, value: understandingValue }),
]);
export type StudyState = z.infer<typeof studyState>;

export const decision = z.strictObject({ ...succession, value: successionValue });
export type Decision = z.infer<typeof decision>;

/** A current value with what the journal says about it. */
export interface Recorded<State> {
  state: State;
  /** The `seq` of the change that set the value. */
  source: number;
  /** The old identifiers with something recorded that led here in the content that the learner had in view. */
  settles: readonly string[];
}

/** Made by the client, so that a change can be sent again without a second effect. */
const stamp = {
  changeId: z.uuid().toLowerCase(),
  deviceId: z.uuid().toLowerCase(),
  /** When the learner made it: UTC, in milliseconds since 1970. */
  occurredAt: z.int().min(0).max(8.64e15),
};

/** Summary of the content, as `ContentStore.fingerprint` gives it. */
const fingerprint = z.string().regex(/^[0-9a-f]{64}$/, "Write the fingerprint that the content gives: 64 hexadecimal digits.");
/** The content that the client was showing when the learner made the change. */
const seen = { contentFingerprint: fingerprint.optional() };

export const changeRequest = z.discriminatedUnion("field", [
  z.strictObject({ ...stamp, ...seen, ...activity, value: activityValue }),
  z.strictObject({ ...stamp, ...seen, ...reading, value: readingValue }),
  z.strictObject({ ...stamp, ...seen, ...understanding, value: understandingValue }),
  z.strictObject({ ...stamp, ...seen, ...succession, value: successionValue }),
]);
export type ChangeRequest = z.infer<typeof changeRequest>;

export const undoRequest = z.strictObject({ ...stamp, ...seen, undoes: z.uuid().toLowerCase() });
export type UndoRequest = z.infer<typeof undoRequest>;

const recorded = {
  /** Order in which the server stored it. */
  seq: z.int(),
  ...stamp,
  /** When this service stored it: UTC, in milliseconds since 1970. */
  receivedAt: z.int(),
  /** The content that the client was showing. Null when it did not say. */
  contentFingerprint: fingerprint.nullable(),
  /** The change that this one undoes. */
  undoes: z.uuid().nullable(),
};

function values<Schema extends z.ZodType>(value: Schema) {
  return { oldValue: value.nullable(), newValue: value.nullable() };
}

/** A change as the journal keeps it. A value is null when nothing was recorded. */
export const journalEntry = z.discriminatedUnion("field", [
  z.strictObject({ ...recorded, ...activity, ...values(activityValue) }),
  z.strictObject({ ...recorded, ...reading, ...values(readingValue) }),
  z.strictObject({ ...recorded, ...understanding, ...values(understandingValue) }),
  z.strictObject({ ...recorded, ...succession, ...values(successionValue) }),
]);
export type JournalEntry = z.infer<typeof journalEntry>;
