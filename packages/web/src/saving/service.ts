import {
  API, backupsAnswer, changeRequest, contentAnswer, errorAnswer, historyAnswer, recordAnswer, studyAnswer,
  type BackupsAnswer,
} from "server/protocol";
import type { Entry } from "./outbox.ts";

export type Ask = (path: string, init?: RequestInit) => Promise<Response>;

/**
 * What came of a request. `none` is that nobody there speaks this language: there is no service, only the files of the
 * application. `lost` is that it did not answer, so a change may be stored or not.
 */
export type Reply<Value> = { kind: "ok"; value: Value } | { kind: "none" } | { kind: "lost" } | { kind: "refused"; status: number; code: string };
export type ContentAnswer = ReturnType<typeof contentAnswer.parse>;
export type StudyAnswer = ReturnType<typeof studyAnswer.parse>;
export type HistoryAnswer = ReturnType<typeof historyAnswer.parse>;
export type RecordAnswer = ReturnType<typeof recordAnswer.parse>;

export interface StudyService {
  content: () => Promise<Reply<ContentAnswer>>;
  /** Everything that is recorded about a program. */
  study: (program: string) => Promise<Reply<StudyAnswer>>;
  history: (query: { reference?: string; before?: number; limit: number }) => Promise<Reply<HistoryAnswer>>;
  backups: () => Promise<Reply<BackupsAnswer>>;
  /** Answers that the person knows about the copy that is ahead. */
  know: (branch: string) => Promise<Reply<BackupsAnswer>>;
  /** Sends a change exactly as it was made. */
  send: (entry: Entry, deviceId: string) => Promise<Reply<RecordAnswer>>;
}

const PATIENCE_MS = 15_000;
/** The most that a browser lets go on after the page is closed. */
const MOST_BYTES_AFTER_CLOSING = 60_000;

export function serviceAt(ask: Ask): StudyService {
  const get = <Value>(path: string, read: (body: unknown) => Value): Promise<Reply<Value>> => request(ask, path, undefined, read);
  const post = <Value>(path: string, body: unknown, read: (body: unknown) => Value): Promise<Reply<Value>> => request(ask, path, body, read);
  return {
    content: () => get("/content", (body) => contentAnswer.parse(body)),
    study: (program) => get(`/programs/${encodeURIComponent(program)}/study`, (body) => studyAnswer.parse(body)),
    history: (query) => get(`/history?${new URLSearchParams(Object.fromEntries(Object.entries(query).map(([name, value]) => [name, String(value)])))}`, (body) => historyAnswer.parse(body)),
    backups: () => get("/backups", (body) => backupsAnswer.parse(body)),
    know: (branch) => post("/backups/known", { branch }, (body) => backupsAnswer.parse(body)),
    send: ({ changeId, occurredAt, utcOffset = null, contentFingerprint, fact, basedOn }, deviceId) => {
      const stamp = { changeId, deviceId, occurredAt, ...(utcOffset === null ? {} : { utcOffset }), ...(contentFingerprint === null ? {} : { contentFingerprint }) };
      const checked = changeRequest.safeParse({ ...stamp, ...fact, ...(fact.field === "writing" ? { basedOn } : {}) });
      // The service would say the same.
      if (!checked.success) return Promise.resolve({ kind: "refused", status: 400, code: "invalid-request" });
      return post("/changes", checked.data, (body) => recordAnswer.parse(body));
    },
  };
}

export async function request<Value>(ask: Ask, path: string, body: unknown, read: (body: unknown) => Value): Promise<Reply<Value>> {
  const text = body === undefined ? undefined : JSON.stringify(body);
  try {
    const response = await ask(API + path, {
      signal: AbortSignal.timeout(PATIENCE_MS),
      ...(text === undefined ? {} : { method: "POST", headers: { "content-type": "application/json" }, body: text, keepalive: text.length < MOST_BYTES_AFTER_CLOSING }),
    });
    if (!/^application\/json/i.test(response.headers.get("content-type") ?? "")) return { kind: response.status < 500 ? "none" : "lost" };
    const answer: unknown = await response.json();
    if (response.ok) return { kind: "ok", value: read(answer) };
    const { success, data } = errorAnswer.safeParse(answer);
    return success ? { kind: "refused", status: response.status, code: data.error.code } : { kind: "lost" };
  } catch {
    // It did not answer, or what it answered cannot be understood. In both cases what was sent may be stored.
    return { kind: "lost" };
  }
}
