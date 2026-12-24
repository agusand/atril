import contract from "academic-content/schemas/changes.schema.json" with { type: "json" };
import { z } from "zod";

// What the learner can state, and the shape of each change. See "What is recorded" in the guide.

type ReferencedKind = "activity" | "part" | "edition" | "concept" | "prompt" | "question" | "evaluation";

/** From the published schema, because the code of academic-content reads files and a browser cannot import it. */
const entityReference = z.string().regex(new RegExp(contract.$defs.EntityReference.pattern), "Write a complete reference, such as \"part:book/first/ch1\".");

function referenceTo(...kinds: readonly ReferencedKind[]) {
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

/** Where in the material. It stays a page of that edition, whatever takes its place. */
const place = z.strictObject({ where: referenceTo("part", "edition"), page: page.optional() }).optional();
const text = z.string().max(20_000, "Write at most 20000 characters.").regex(/\S/, "Write something.");

/** Something that the learner wrote. Only a doubt can be resolved. */
export const writingValue = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.enum(["prediction", "explanation", "answer"]), text, place }),
  z.strictObject({ kind: z.literal("doubt"), text, resolved: z.boolean(), place }),
]);
export type WritingValue = z.infer<typeof writingValue>;

/** What each kind of text can be about. An explanation or a doubt fits an activity that asks nothing. */
const subjects: Readonly<Record<WritingValue["kind"], readonly ReferencedKind[]>> = {
  prediction: ["prompt"], answer: ["prompt", "question"], explanation: ["prompt", "activity"], doubt: ["activity"],
};

function hasRightSubject({ reference, value }: { reference: string; value: WritingValue | null }): boolean {
  return value === null || subjects[value.kind].some((kind) => reference.startsWith(`${kind}:`));
}

/** What the learner decides about an old identifier and one of its successors. */
export const successionValue = z.strictObject({ decision: z.enum(["accepted", "declined"]) });

const activity = { field: z.literal("activity"), reference: referenceTo("activity") };
const reading = { field: z.literal("reading"), reference: referenceTo("part", "edition") };
const understanding = { field: z.literal("understanding"), reference: referenceTo("concept") };
/** `writing` is an identifier made by the client, because there can be many texts about the same thing. */
const writing = { field: z.literal("writing"), reference: referenceTo("activity", "prompt", "question"), writing: z.uuid().toLowerCase() };
/** What something can be recorded about. */
export const recordableReference = referenceTo("activity", "part", "edition", "concept", "prompt", "question");
/** `successor` is null when nothing took the place of the old identifier. */
const succession = { field: z.literal("succession"), reference: recordableReference, successor: recordableReference.nullable() };
/** What asks something, and has the texts about it. */
export const ownerReference = referenceTo("activity", "evaluation");

/** The current value of an activity, a part, an edition or a concept. */
export const studyState = z.discriminatedUnion("field", [
  z.strictObject({ ...activity, value: activityValue }),
  z.strictObject({ ...reading, value: readingValue }),
  z.strictObject({ ...understanding, value: understandingValue }),
]);
export type StudyState = z.infer<typeof studyState>;

export const writingState = z.strictObject({ ...writing, value: writingValue });
export type WritingState = z.infer<typeof writingState>;

export const decision = z.strictObject({ ...succession, value: successionValue });
export type Decision = z.infer<typeof decision>;

/** Why something recorded for an old identifier waits for the learner. */
export const suggestionReason = z.enum([
  "not-equivalent",
  "split",
  /** Several old identifiers became one and say different things. */
  "merged-values-differ",
  /** Several old identifiers became one, and some have nothing recorded or are not decided yet. */
  "merged-partly-recorded",
  /** The successor has a value from before this one led to it. That value is shown. */
  "already-recorded",
  "retired",
  /** Neither the content nor its ledger know it. The files may be incomplete, so there is nothing to decide yet. */
  "unknown",
]);

/** A current value with what the journal says about it. */
export interface Recorded<State> {
  state: State;
  /** The `seq` of the change that set the value. */
  source: number;
  /** When the learner made that change. */
  occurredAt: number;
  /** The old identifiers with something recorded that led here in the content that the learner had in view. */
  settles: readonly string[];
}

/** A text. An edit gives it another `source`, but it is still the same one since `firstSource`, the change that began it. */
export type RecordedWriting = Recorded<WritingState> & { firstSource: number };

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
  // Null deletes it. The journal keeps what it said.
  z.strictObject({ ...stamp, ...seen, ...writing, value: writingValue.nullable() }).refine(hasRightSubject, {
    path: ["reference"],
    error: 'A prediction is about a "prompt:", an answer about a "prompt:" or a "question:", an explanation about a "prompt:" or an "activity:", and a doubt about an "activity:".',
  }),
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

/** A change as the journal keeps it. A value is null when nothing was recorded, or it was deleted. */
export const journalEntry = z.discriminatedUnion("field", [
  z.strictObject({ ...recorded, ...activity, ...values(activityValue) }),
  z.strictObject({ ...recorded, ...reading, ...values(readingValue) }),
  z.strictObject({ ...recorded, ...understanding, ...values(understandingValue) }),
  z.strictObject({ ...recorded, ...succession, ...values(successionValue) }),
  z.strictObject({ ...recorded, ...writing, ...values(writingValue) }),
]);
export type JournalEntry = z.infer<typeof journalEntry>;
