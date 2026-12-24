import { useEffect, useState } from "react";
import type { StudyReader, TextsAnswer } from "../saving/reader.ts";
import type { Saving } from "../saving/view.ts";

export type Listed = TextsAnswer["texts"][number];
export interface Asked { words: string; kind?: "note" | "doubt" }

/** How long to wait for the next letter: the service answers nothing else while it searches. */
const PAUSE_MS = 350;
const PAGE = 50;

export interface Found {
  /** `unknown` is that the service does not answer now. */
  state: "asking" | "known" | "unknown";
  texts: readonly Listed[];
  /** Brings the next page. Null when there is no more. */
  more: (() => void) | null;
}

/** The texts that the service finds, asked for again when something new is saved. Only while it is being saved it waits: without connection it asks, to know that there is none. */
export function useTexts(reader: StudyReader, { words, kind }: Asked, saving: Saving): Found {
  const [{ state, texts, next }, set] = useState<{ state: Found["state"]; texts: readonly Listed[]; next: string | null }>({ state: "asking", texts: [], next: null });
  const query = { words: words.trim(), limit: PAGE, ...(kind === undefined ? {} : { kind }) };
  useEffect(() => {
    if (saving === "saving") return;
    let isCurrent = true;
    const timer = setTimeout(() => {
      void reader.texts({ words: words.trim(), limit: PAGE, ...(kind === undefined ? {} : { kind }) }).then((answer) => {
        if (isCurrent) set(answer.kind === "ok" ? { state: "known", texts: answer.value.texts, next: answer.value.next } : (now) => ({ ...now, state: "unknown" }));
      });
    }, words.trim() === "" ? 0 : PAUSE_MS);
    return () => {
      isCurrent = false;
      clearTimeout(timer);
    };
  }, [reader, words, kind, saving]);
  const more = (before: string) => (): void => {
    void reader.texts({ ...query, before }).then((answer) => {
      // Another search may have taken its place meanwhile.
      set((now) => (now.next !== before ? now : answer.kind === "ok" ? { ...now, texts: [...now.texts, ...answer.value.texts], next: answer.value.next } : { ...now, state: "unknown" }));
    });
  };
  return { state, texts, more: next === null ? null : more(next) };
}
