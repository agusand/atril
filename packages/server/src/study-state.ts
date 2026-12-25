import contract from "academic-content/schemas/changes.schema.json" with { type: "json" };
import { z } from "zod";

// What the learner can state, and the shape of each change. See "What is recorded" in the guide.

type ReferencedKind = "activity" | "part" | "edition" | "concept" | "prompt" | "question" | "evaluation" | "exercise" | "phase" | "program";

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

/** Where one is with a problem on paper. Done is not well done: how it went is an `outcome`, and only the learner says it. */
export const problemValue = z.strictObject({ status: z.enum(["pending", "in-progress", "postponed", "done"]) });
export type ProblemValue = z.infer<typeof problemValue>;

export const understandingValue = z.strictObject({ status: z.enum(["pending", "understood", "needs-review"]) });
export type UnderstandingValue = z.infer<typeof understandingValue>;

/** The title of a piece of a text of ours, as its author wrote it. Nothing checks that the text has it, as with a page. */
const passage = z.string().regex(/^\S(?:.{0,298}\S)?$/, "Write the title of the passage in one line, with at most 300 characters.");

/**
 * Where in the material: a page of a book, a passage of the text of an activity, or something that it asks. Without a page or a
 * passage it is the beginning. It is not translated when identifiers change: a page is always of the edition that it names.
 */
export const placeValue = z.strictObject({ where: referenceTo("part", "edition", "activity", "prompt"), page: page.optional(), passage: passage.optional() })
  .refine(({ where, page: at }) => at === undefined || /^(?:part|edition):/.test(where), { path: ["page"], error: 'Only a "part:" or an "edition:" has pages.' })
  .refine(({ where, passage: at }) => at === undefined || where.startsWith("activity:"), { path: ["passage"], error: 'Only an "activity:" has passages.' });
export type PlaceValue = z.infer<typeof placeValue>;
const place = placeValue.optional();
const text = z.string().max(20_000, "Write at most 20000 characters.").regex(/\S/, "Write something.");

/** Something that the learner wrote. Only a doubt can be resolved, and opened again. */
export const writingValue = z.discriminatedUnion("kind", [
  z.strictObject({ kind: z.enum(["prediction", "explanation", "answer", "note"]), text, place }),
  z.strictObject({ kind: z.literal("doubt"), text, resolved: z.boolean(), place }),
]);
export type WritingValue = z.infer<typeof writingValue>;
export const writingKind = z.enum([...writingValue.options[0].shape.kind.options, "doubt"]);

/**
 * What each kind of text can be about. An explanation or a doubt fits an activity that asks nothing. What came out of a problem is an answer.
 * A note answers nothing, so it can also be about a phase or a whole program.
 */
const subjects: Readonly<Record<WritingValue["kind"], readonly ReferencedKind[]>> = {
  prediction: ["prompt"], answer: ["prompt", "question", "exercise"], explanation: ["prompt", "activity"], doubt: ["activity", "exercise"],
  note: ["activity", "exercise", "phase", "program"],
};

function hasRightSubject({ reference, value }: { reference: string; value: WritingValue | null }): boolean {
  return value === null || subjects[value.kind].some((kind) => reference.startsWith(`${kind}:`));
}

// How one goes through a session, a detail at a time, so that two devices do not write over each other and each one can be undone.
// A new detail needs a schema here, its place in the two lists of protocol.ts and its words in the export, and no change in the tables.

/** In which moment of the session one is, whatever the screens call it. */
export const actValue = z.strictObject({ act: z.enum(["begin", "recall", "try", "read", "rebuild", "compare", "discuss", "later", "finish"]) });
/** How it went, in the judgement of the learner. It says nothing about the status of the activity or about its concepts. */
export const outcomeValue = z.strictObject({ outcome: z.enum(["understood", "needs-review"]) });
/** Whether it came back from memory. */
export const recallValue = z.strictObject({ remembered: z.boolean() });
/** How something was answered without writing it here. */
export const practiceValue = z.strictObject({ way: z.enum(["aloud", "on-paper"]) });
/** That the answer of what is asked, or the solution of a problem, was opened. What counts is the first time since it was begun again. */
export const answerValue = z.strictObject({ seen: z.literal(true) });
/** Which hint of a problem was opened, from 1. Each one counts since its first time, as an answer does. */
export const hintValue = z.strictObject({ hint: z.int().min(1).max(100) });

const ofActivity = { field: z.literal("session"), reference: referenceTo("activity") };
const ofPrompt = { field: z.literal("session"), reference: referenceTo("prompt") };
const act = { ...ofActivity, detail: z.literal("act") };
const sessionPlace = { ...ofActivity, detail: z.literal("place") };
const outcome = { field: z.literal("session"), reference: referenceTo("activity", "exercise"), detail: z.literal("outcome") };
const recall = { ...ofPrompt, detail: z.literal("recall") };
const practice = { ...ofPrompt, detail: z.literal("practice") };
const answer = { field: z.literal("session"), reference: referenceTo("prompt", "question", "exercise"), detail: z.literal("answer") };
const hint = { field: z.literal("session"), reference: referenceTo("exercise"), detail: z.literal("hint") };

/** The current value of a detail. Null when the learner took it away, which also hides one that comes from an old identifier. */
export const sessionState = z.discriminatedUnion("detail", [
  z.strictObject({ ...act, value: actValue.nullable() }),
  z.strictObject({ ...sessionPlace, value: placeValue.nullable() }),
  z.strictObject({ ...outcome, value: outcomeValue.nullable() }),
  z.strictObject({ ...recall, value: recallValue.nullable() }),
  z.strictObject({ ...practice, value: practiceValue.nullable() }),
  z.strictObject({ ...answer, value: answerValue.nullable() }),
  z.strictObject({ ...hint, value: hintValue.nullable() }),
]);
export type SessionState = z.infer<typeof sessionState>;
export type SessionDetail = SessionState["detail"];
/** Those with one value, which the learner may have to judge when identifiers change. That an answer or a hint was opened is only a fact. */
export const judgedDetails: readonly SessionDetail[] = sessionState.options.map(({ shape }) => shape.detail.value).filter((detail) => detail !== "answer" && detail !== "hint");

/** What the learner decides about an old identifier and one of its successors. */
export const successionValue = z.strictObject({ decision: z.enum(["accepted", "declined"]) });

const activity = { field: z.literal("activity"), reference: referenceTo("activity") };
const reading = { field: z.literal("reading"), reference: referenceTo("part", "edition") };
const problem = { field: z.literal("problem"), reference: referenceTo("exercise") };
const understanding = { field: z.literal("understanding"), reference: referenceTo("concept") };
/** `writing` is an identifier made by the client, because there can be many texts about the same thing. */
const writing = { field: z.literal("writing"), reference: referenceTo("activity", "prompt", "question", "exercise", "phase", "program"), writing: z.uuid().toLowerCase() };
/** What something can be recorded about. */
export const recordableReference = referenceTo("activity", "part", "edition", "concept", "prompt", "question", "exercise", "phase", "program");
/** `successor` is null when nothing took the place of the old identifier. */
const succession = { field: z.literal("succession"), reference: recordableReference, successor: recordableReference.nullable() };
/** What has texts: what asks something, a phase or a program. */
export const ownerReference = referenceTo("activity", "evaluation", "exercise", "phase", "program");

/** The current value of an activity, a part, an edition, a concept or a problem. */
export const studyState = z.discriminatedUnion("field", [
  z.strictObject({ ...activity, value: activityValue }),
  z.strictObject({ ...reading, value: readingValue }),
  z.strictObject({ ...understanding, value: understandingValue }),
  z.strictObject({ ...problem, value: problemValue }),
]);
export type StudyState = z.infer<typeof studyState>;

export const writingState = z.strictObject({ ...writing, value: writingValue });
export type WritingState = z.infer<typeof writingState>;

export const decision = z.strictObject({ ...succession, value: successionValue });
export type Decision = z.infer<typeof decision>;

/** What a conversation with the tutor can be about: a reading, a problem, a phase or a whole program. */
export const conversationPlace = referenceTo("activity", "exercise", "phase", "program");
/** `conversation` is an identifier made by the client. */
const conversation = { field: z.literal("conversation"), reference: conversationPlace, conversation: z.uuid().toLowerCase() };

/** What is said in a conversation. Each message is a change of its own, and is never edited. */
export const messageValue = z.discriminatedUnion("by", [
  z.strictObject({ by: z.literal("person"), text: z.string() }),
  z.strictObject({
    by: z.literal("tutor"),
    /** What it said until it ended, which can be nothing. */
    text: z.string(),
    /** The question that it answers. */
    answers: z.uuid(),
    /** With anything but `complete`, it was cut: by the person, or by what failed. */
    ending: z.enum([
      "complete", "cancelled", "empty-question", "long-question", "busy", "closed", "not-installed", "could-not-start", "signed-out", "no-quota", "engine-failed",
      "too-slow", "long-answer", "unsafe",
    ]),
    /** What something asked of the tutor that it cannot do. None of it was done. */
    attempts: z.array(z.string()).readonly(),
    model: z.string(),
  }),
]);
export type MessageValue = z.infer<typeof messageValue>;
/** Deleting a whole conversation is one change, which can be undone. Its messages stay in the journal as they were. */
const deletedConversation = z.strictObject({ deleted: z.literal(true) });
const conversationValue = z.union([messageValue, deletedConversation]);
/** A message or, without one, that the conversation was deleted. */
export const conversationState = z.strictObject({ ...conversation, message: z.uuid().nullable(), value: conversationValue });
export type ConversationState = z.infer<typeof conversationState>;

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

export interface Title {
  reference: string;
  title: string;
}

/** What a question said when a text was written or changed. */
export interface Wording {
  title: string;
  /** Whether the learner had those words in view, and not only the service when the change arrived. */
  isSure: boolean;
  /** Since when, for this text. */
  occurredAt: number;
  utcOffset: number | null;
}

/** A current value with what the journal says about it. */
export interface Recorded<State> {
  state: State;
  /** The `seq` of the change that set the value. */
  source: number;
  /** When the learner made that change. */
  occurredAt: number;
  utcOffset: number | null;
  /** What the things that it speaks of were called then. */
  titles: readonly Title[];
  /** The old identifiers with something recorded that led here in the content that the learner had in view. */
  settles: readonly string[];
}

/** A text. An edit gives it another `source`, but it is still the same one since `firstSource`, the change that began it. */
export type RecordedWriting = Recorded<WritingState> & VersionOfText & { firstSource: number };

/** What tells apart the versions of a text that was changed in two places at once. */
export interface VersionOfText {
  /** The change that left it as it is. The next change of the text says that it is `basedOn` this one. */
  changeId: string;
  /** The text of which this one is another version, kept apart because that one had already changed. */
  apartFrom: string | null;
}

/** Made by the client, so that a change can be sent again without a second effect. */
export const stamp = {
  changeId: z.uuid().toLowerCase(),
  deviceId: z.uuid().toLowerCase(),
  /** When the learner made it: UTC, in milliseconds since 1970. */
  occurredAt: z.int().min(0).max(8.64e15),
};

/** Summary of the content, as `ContentStore.fingerprint` gives it. */
const fingerprint = z.string().regex(/^[0-9a-f]{64}$/, "Write the fingerprint that the content gives: 64 hexadecimal digits.");
/**
 * How many minutes the clock of the learner was ahead of UTC: -180 in Buenos Aires and 345 in Kathmandu. In a browser,
 * `-new Date(occurredAt).getTimezoneOffset()`.
 */
export const utcOffset = z.int().min(-12 * 60).max(14 * 60).multipleOf(15, "Write whole quarters of an hour, in minutes.")
  // JSON can say -0.
  .overwrite((minutes) => minutes + 0);
/** What the client was showing when the learner made the change, and its clock. */
export const seen = { contentFingerprint: fingerprint.optional(), utcOffset: utcOffset.optional() };

export const changeRequest = z.discriminatedUnion("field", [
  z.strictObject({ ...stamp, ...seen, ...activity, value: activityValue }),
  z.strictObject({ ...stamp, ...seen, ...reading, value: readingValue }),
  z.strictObject({ ...stamp, ...seen, ...understanding, value: understandingValue }),
  z.strictObject({ ...stamp, ...seen, ...problem, value: problemValue }),
  z.strictObject({ ...stamp, ...seen, ...succession, value: successionValue }),
  z.discriminatedUnion("detail", [
    z.strictObject({ ...stamp, ...seen, ...act, value: actValue.nullable() }),
    z.strictObject({ ...stamp, ...seen, ...sessionPlace, value: placeValue.nullable() }),
    z.strictObject({ ...stamp, ...seen, ...outcome, value: outcomeValue.nullable() }),
    z.strictObject({ ...stamp, ...seen, ...recall, value: recallValue.nullable() }),
    z.strictObject({ ...stamp, ...seen, ...practice, value: practiceValue.nullable() }),
    z.strictObject({ ...stamp, ...seen, ...answer, value: answerValue.nullable() }),
    z.strictObject({ ...stamp, ...seen, ...hint, value: hintValue.nullable() }),
  ]),
  // Null deletes it. The journal keeps what it said. `basedOn` is the change that left the text as the learner had it in view, or null
  // when it is a new one.
  z.strictObject({ ...stamp, ...seen, ...writing, basedOn: z.uuid().toLowerCase().nullable(), value: writingValue.nullable() }).refine(hasRightSubject, {
    path: ["reference"],
    error: 'A prediction is about a "prompt:", an answer about a "prompt:", a "question:" or an "exercise:", an explanation about a "prompt:" or an "activity:", a doubt about an "activity:" or an "exercise:", and a note about an "activity:", an "exercise:", a "phase:" or a "program:".',
  }),
  // It only deletes: the messages are written by the service. `reference` is where it began, and `basedOn` the last message in view.
  z.strictObject({ ...stamp, ...seen, ...conversation, basedOn: z.uuid().toLowerCase(), value: deletedConversation }),
]);
export type ChangeRequest = z.infer<typeof changeRequest>;
/** A message to add. Its `changeId` is its identifier. */
export type MessageRequest = Omit<Extract<ChangeRequest, { field: "conversation" }>, "basedOn" | "value"> & { value: MessageValue };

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
  /** Null when the client did not say it. */
  utcOffset: utcOffset.nullable(),
  /** What it is about, as it was called then. A question is "<its activity or evaluation>: <all that it asks>". Null if nothing says it. */
  title: z.string().nullable(),
  /** Whether that is what the learner had in view, and not only what the service had when the change arrived. */
  isTitleSure: z.boolean(),
  /** The change that this one undoes. */
  undoes: z.uuid().nullable(),
};

function values<Schema extends z.ZodType>(value: Schema) {
  return { oldValue: value.nullable(), newValue: value.nullable() };
}

/** A change as the journal keeps it. A value is null when nothing was recorded, or it was deleted or taken away. */
export const journalEntry = z.discriminatedUnion("field", [
  z.strictObject({ ...recorded, ...activity, ...values(activityValue) }),
  z.strictObject({ ...recorded, ...reading, ...values(readingValue) }),
  z.strictObject({ ...recorded, ...understanding, ...values(understandingValue) }),
  z.strictObject({ ...recorded, ...problem, ...values(problemValue) }),
  z.strictObject({ ...recorded, ...succession, ...values(successionValue) }),
  z.strictObject({
    ...recorded, ...writing, ...values(writingValue),
    basedOn: z.uuid().nullable(),
    /** The text that the client named, when this change was kept in `writing`, another version of it. */
    apartFrom: z.uuid().nullable(),
  }),
  z.strictObject({
    ...recorded, ...conversation, ...values(conversationValue),
    /** Null when it is about the whole conversation, which was deleted. Then `basedOn` is its last message in view. */
    message: z.uuid().nullable(), basedOn: z.uuid().nullable(),
  }),
  z.discriminatedUnion("detail", [
    z.strictObject({ ...recorded, ...act, ...values(actValue) }),
    z.strictObject({ ...recorded, ...sessionPlace, ...values(placeValue) }),
    z.strictObject({ ...recorded, ...outcome, ...values(outcomeValue) }),
    z.strictObject({ ...recorded, ...recall, ...values(recallValue) }),
    z.strictObject({ ...recorded, ...practice, ...values(practiceValue) }),
    z.strictObject({ ...recorded, ...answer, ...values(answerValue) }),
    z.strictObject({ ...recorded, ...hint, ...values(hintValue) }),
  ]),
]);
export type JournalEntry = z.infer<typeof journalEntry>;
