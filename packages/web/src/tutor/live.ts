import type { AnswerEvent, ConversationMessage, TutorState } from "server/protocol";

/** A question that is going out. `id` is only for the browser, and `after` is the last message that there was, to know later whether it arrived. */
export interface Outgoing { id: string; conversation: string; program: string; about: string; title: string; text: string; after: string | null }

export type Sent = Omit<Extract<AnswerEvent, { kind: "sent" }>, "kind">;

/** How an answer ended. With anything but `complete`, it was cut. */
export type Ending = Extract<ConversationMessage, { by: "tutor" }>["ending"];

/** In order, but for `lost`: the connection was cut, and nobody knows yet what became of it. */
export type Phase = "sending" | "accepted" | "starting" | "thinking" | "writing" | "lost";

/** An answer while it arrives. */
export interface Live { asked: Outgoing; phase: Phase; sent: Sent | null; text: string; attempts: readonly string[] }

export function begin(asked: Outgoing): Live {
  return { asked, phase: "sending", sent: null, text: "", attempts: [] };
}

export function follow(live: Live, event: Exclude<AnswerEvent, { kind: "ended" }>): Live {
  switch (event.kind) {
    case "sent": return { ...live, phase: "accepted", sent: { parts: event.parts, addedByClaude: event.addedByClaude } };
    case "starting": case "thinking": return live.phase === "writing" ? live : { ...live, phase: event.kind };
    case "text": return { ...live, phase: "writing", text: live.text + event.text };
    case "attempt": return { ...live, attempts: [...live.attempts, event.what] };
  }
}

/** The question among the messages of its conversation, if it arrived. */
export function questionIn(messages: readonly ConversationMessage[], { text, after }: Pick<Outgoing, "text" | "after">): ConversationMessage | undefined {
  return messages.slice(messages.findIndex(({ message }) => message === after) + 1).find((each) => each.by === "person" && each.text === text);
}

/** What is known of the service: `none` is that it has no tutor to speak of, and `lost` that it does not answer. */
export type Connection = "asking" | "here" | "none" | "lost";

/**
 * Whether one can ask. `doubtful` is that the account did not work the last time, which only another question can tell; `stopped`, that the
 * engine does not start, which can be tried without one; and `off`, that nothing helps until Atril starts again.
 */
export type Standing = "asking" | "none" | "lost" | "ready" | "starting" | "doubtful" | "stopped" | "off";

const OF_THE_ACCOUNT: ReadonlySet<string> = new Set(["signed-out", "no-quota"]);

export function standingOf(connection: Connection, state: TutorState | null): Standing {
  if (connection !== "here" || state === null) return connection === "here" ? "asking" : connection;
  if (state.status !== "off") return state.status === "available" ? "ready" : "starting";
  if (!state.canAsk) return "off";
  return OF_THE_ACCOUNT.has(state.problem?.code ?? "") ? "doubtful" : "stopped";
}

/** Whether a question can be sent now. */
export function canAsk(standing: Standing): boolean {
  return standing === "ready" || standing === "starting" || standing === "doubtful";
}
