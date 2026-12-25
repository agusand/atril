import { z } from "zod";
import { conversationPlace, messageValue, stamp, seen } from "./study-state.ts";

// What the service and its clients say to each other about the tutor and its conversations. It is part of protocol.ts.

const reference = z.string();
const conversation = z.uuid().toLowerCase();
const [personSays, tutorSays] = messageValue.options;

/**
 * A question. Where one is and what is asked: the service writes by itself what the tutor is told about that place. The client makes the
 * identifier of a new conversation, so that it can read it if the connection is lost.
 */
export const askRequest = z.strictObject({
  conversation, program: z.string(),
  /** What is open: a reading, a problem, a phase or the programme. */
  about: conversationPlace,
  text: z.string(),
  deviceId: stamp.deviceId, ...seen,
});
export type AskRequest = z.infer<typeof askRequest>;

/** The conversation whose answer has to stop. */
export const cancelRequest = z.strictObject({ conversation });
/** False when nothing was being answered in it. */
export const cancelAnswer = z.strictObject({ cancelled: z.boolean() });

const written = {
  /** The change that has it. */
  message: z.uuid(),
  /** What was open, and what it was called. */
  about: reference, title: z.string().nullable(),
  /** UTC, in milliseconds since 1970, and the minutes that the clock of the person was ahead of it, or null if it is not known. */
  occurredAt: z.int(), utcOffset: z.int().nullable(),
};
export const conversationMessage = z.discriminatedUnion("by", [personSays.extend(written), tutorSays.extend(written)]);
export type ConversationMessage = z.infer<typeof conversationMessage>;

const problem = z.strictObject({
  code: z.string(),
  /** For the person, in Spanish. */
  message: z.string(),
});
export type TutorTrouble = z.infer<typeof problem>;

/**
 * An answer comes as lines of JSON, one for each event: `sent`, then `starting` if the engine was closed, `thinking`, any number of `text`
 * and `attempt`, and `ended`. An empty line only says that the connection is alive.
 */
export const answerEvent = z.discriminatedUnion("kind", [
  /** What goes with the question. Ask before showing something private: the person did not open it. */
  z.strictObject({
    kind: z.literal("sent"), parts: z.array(z.strictObject({ name: z.string(), text: z.string(), isPrivate: z.boolean(), isCut: z.boolean() })).readonly(),
    /** What Atril does not put there, in words for the person. */
    addedByClaude: z.string(),
  }),
  z.strictObject({ kind: z.literal("starting") }),
  z.strictObject({ kind: z.literal("thinking") }),
  /** The next piece of the answer. */
  z.strictObject({ kind: z.literal("text"), text: z.string() }),
  /** Something asked of the tutor what it cannot do, and it was not done. */
  z.strictObject({ kind: z.literal("attempt"), what: z.string() }),
  /** The answer as it was kept, also when it was cut, or null when it was not. `problem` is why it did not end well, unless somebody cancelled it. */
  z.strictObject({ kind: z.literal("ended"), answer: conversationMessage.nullable(), problem: problem.nullable() }),
]);
export type AnswerEvent = z.infer<typeof answerEvent>;

export const tutorAnswer = z.strictObject({
  /** `available` is that nothing is known against it: the engine starts by itself with a question, or before if it is prepared. */
  status: z.enum(["available", "starting", "off"]),
  /** Why it is off. */
  problem: problem.nullable(),
  /** Whether asking again can work. If not, it stays off until Atril starts again. */
  canAsk: z.boolean(),
  /** The conversation that is being answered. Another question is refused meanwhile. */
  answering: conversation.nullable(),
});
export type TutorState = z.infer<typeof tutorAnswer>;

export const conversationsQuery = z.strictObject({
  program: z.string().optional(),
  about: conversationPlace.optional(),
  /** An edition with which some of its places are studied. */
  book: z.string().regex(/^edition:/, 'Write a reference that starts with "edition:".').optional(),
  /** The `next` of the page before, as it came. */
  before: z.string().regex(/^\d{1,16}-\d{1,16}$/, 'Write the "next" of the page before, as it came.').optional(),
  limit: z.coerce.number().int().min(1).max(200).default(50),
});
export type ConversationsQuery = z.infer<typeof conversationsQuery>;

const listed = {
  conversation,
  /** Where it began. A deletion says it, with `last` as its `basedOn`. */
  reference,
  /** What that is called today or, if it is gone, what it was called. */
  title: z.string().nullable(),
  /** The beginning of the first question, in one line. */
  question: z.string(),
  begunAt: z.int(),
  /** When the last message was written, and which one it is. */
  occurredAt: z.int(), utcOffset: z.int().nullable(), last: z.uuid(),
  /** What it was about, as it is today. Empty when all of it is gone. */
  owners: z.array(reference).readonly(),
  /** The programs that have some of that, and the editions with which it is studied. */
  programs: z.array(z.string()).readonly(), books: z.array(reference).readonly(),
};
export const conversationsAnswer = z.strictObject({
  /** The one with the last message first. `messages` is how many it has. */
  conversations: z.array(z.strictObject({ ...listed, messages: z.int() })).readonly(),
  next: z.string().nullable(),
});
export type ConversationsPage = z.infer<typeof conversationsAnswer>;
export const conversationAnswer = z.strictObject({ conversation: z.strictObject({ ...listed, messages: z.array(conversationMessage).readonly() }) });
export type Conversation = z.infer<typeof conversationAnswer>["conversation"];
