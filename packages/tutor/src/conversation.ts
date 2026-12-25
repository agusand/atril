import type { ProblemCode } from "./problem.ts";

interface MessageFields {
  /** A UUID. */
  readonly id: string;
  readonly conversation: string;
  /** In UTC, in milliseconds since 1970. */
  readonly at: number;
  /** What was being studied, as a typed reference: `activity:`, `exercise:`, `phase:` or `program:`. */
  readonly about: string;
  readonly text: string;
}

export interface PersonMessage extends MessageFields {
  readonly by: "person";
}

export interface TutorMessage extends MessageFields {
  readonly by: "tutor";
  /** The question that it answers. */
  readonly answers: string;
  /** How it ended. With anything but `complete`, `text` is what arrived until then, and can be empty. */
  readonly ending: "complete" | "cancelled" | ProblemCode;
  /** What something asked of the tutor that is out of its reach, such as opening a file. None of it was done. */
  readonly attempts: readonly string[];
  readonly model: string;
}

export type Message = PersonMessage | TutorMessage;

/**
 * Where conversations are kept: in the study, never in the engine. A message is written once and never edited, so a store only
 * adds and reads. `add` has to fail when the message was not kept.
 */
export interface ConversationStore {
  add(message: Message): void;
  /** The messages of a conversation in the order in which they were added, or none. */
  read(conversation: string): readonly Message[];
}

/** For tests: it forgets everything when the process ends. */
export function conversationsInMemory(): ConversationStore {
  const messages: Message[] = [];
  return {
    add: (message) => void messages.push(message),
    read: (conversation) => messages.filter((message) => message.conversation === conversation),
  };
}
