import {
  answerEvent, API, cancelAnswer, conversationAnswer, conversationsAnswer, errorAnswer, recordAnswer, tutorAnswer,
  type AnswerEvent, type AskRequest, type ChangeRequest, type Conversation, type ConversationsPage, type TutorState, type TutorTrouble, type UndoRequest,
} from "server/protocol";
import { request, type Ask, type RecordAnswer, type Reply } from "../saving/service.ts";

export type Listed = ConversationsPage["conversations"][number];
export type Deletion = Extract<ChangeRequest, { field: "conversation" }>;

/** `lost` is that the connection was cut before the end: the question may have arrived or not. When it is `refused` nothing was kept. */
export type AskEnd = { kind: "ended" } | { kind: "refused"; problem: TutorTrouble } | { kind: "lost" };

/** The tutor of the study service, and its conversations. */
export interface TutorService {
  state: () => Promise<Reply<TutorState>>;
  /** Starts the engine, without waiting for it. */
  prepare: () => Promise<Reply<TutorState>>;
  /** Asks, and tells each event as it arrives. `signal` cuts the connection. */
  ask: (question: AskRequest, signal: AbortSignal, onEvent: (event: AnswerEvent) => void) => Promise<AskEnd>;
  cancel: (conversation: string) => Promise<Reply<{ cancelled: boolean }>>;
  conversations: (query: { about?: string; before?: string; limit: number }) => Promise<Reply<ConversationsPage>>;
  conversation: (id: string) => Promise<Reply<Conversation>>;
  erase: (deletion: Deletion) => Promise<Reply<RecordAnswer>>;
  undo: (undoing: UndoRequest) => Promise<Reply<RecordAnswer>>;
}

/** The service says something at least each ten seconds. After this long, the connection is gone although nobody says so. */
const SILENCE_MS = 45_000;

export function tutorAt(ask: Ask): TutorService {
  const post = <Value>(path: string, body: unknown, read: (body: unknown) => Value): Promise<Reply<Value>> => request(ask, path, body, read);
  return {
    state: () => request(ask, "/tutor", undefined, (body) => tutorAnswer.parse(body)),
    prepare: () => post("/tutor/prepare", {}, (body) => tutorAnswer.parse(body)),
    ask: (question, signal, onEvent) => askLive(ask, question, signal, onEvent),
    cancel: (conversation) => post("/tutor/cancel", { conversation }, (body) => cancelAnswer.parse(body)),
    conversations: ({ limit, ...query }) => request(ask, `/conversations?${new URLSearchParams({ ...query, limit: String(limit) })}`, undefined, (body) => conversationsAnswer.parse(body)),
    conversation: (id) => request(ask, `/conversations/${encodeURIComponent(id)}`, undefined, (body) => conversationAnswer.parse(body).conversation),
    erase: (deletion) => post("/changes", deletion, (body) => recordAnswer.parse(body)),
    undo: (undoing) => post("/undos", undoing, (body) => recordAnswer.parse(body)),
  };
}

async function askLive(ask: Ask, question: AskRequest, signal: AbortSignal, onEvent: (event: AnswerEvent) => void): Promise<AskEnd> {
  const silence = new AbortController();
  let timer = setTimeout(() => silence.abort(), SILENCE_MS);
  let hasEnded = false;
  try {
    const response = await ask(`${API}/tutor/questions`, {
      method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(question), signal: AbortSignal.any([signal, silence.signal]),
    });
    if (!response.ok) {
      const { error } = errorAnswer.parse(await response.json());
      // Of a failure of the service itself, nobody knows how far it got.
      return error.code === "internal" ? { kind: "lost" } : { kind: "refused", problem: error };
    }
    await eachLine(response, (line) => {
      clearTimeout(timer);
      timer = setTimeout(() => silence.abort(), SILENCE_MS);
      if (line === "") return;
      const event = answerEvent.parse(JSON.parse(line));
      hasEnded ||= event.kind === "ended";
      onEvent(event);
    });
    return { kind: hasEnded ? "ended" : "lost" };
  } catch {
    // What came after the end does not matter.
    return { kind: hasEnded ? "ended" : "lost" };
  } finally {
    clearTimeout(timer);
  }
}

/** The lines of an answer as they arrive. What is after the last break is not a whole one. */
async function eachLine({ body }: Response, tell: (line: string) => void): Promise<void> {
  const reader = body?.pipeThrough(new TextDecoderStream()).getReader();
  let rest = "";
  for (let piece = await reader?.read(); piece?.done === false; piece = await reader?.read()) {
    const lines = (rest + piece.value).split("\n");
    rest = lines.pop() ?? "";
    lines.forEach(tell);
  }
}
