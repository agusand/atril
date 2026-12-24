import { summaryAnswer, textsAnswer, type TextsQuery } from "server/protocol";
import { request, type Ask, type Reply } from "./service.ts";

export type TextsAnswer = ReturnType<typeof textsAnswer.parse>;
export type SummaryAnswer = ReturnType<typeof summaryAnswer.parse>;

/** What the service puts together of everything that is recorded. It only reads, and the saving does not depend on it. */
export interface StudyReader {
  /** All the texts, the last changed first, or those that have some words. */
  texts: (query: Partial<TextsQuery>) => Promise<Reply<TextsAnswer>>;
  /** What was done of each program. What is `done` goes since that moment. */
  summary: (since: number) => Promise<Reply<SummaryAnswer>>;
}

export function readerAt(ask: Ask): StudyReader {
  const get = <Value>(path: string, query: Record<string, unknown>, read: (body: unknown) => Value): Promise<Reply<Value>> =>
    request(ask, `${path}?${new URLSearchParams(Object.entries(query).flatMap(([name, value]): [string, string][] => (value === undefined || value === "" ? [] : [[name, String(value)]])))}`, undefined, read);
  return {
    texts: (query) => get("/texts", query, (body) => textsAnswer.parse(body)),
    summary: (since) => get("/summary", { since }, (body) => summaryAnswer.parse(body)),
  };
}
