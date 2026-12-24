import { hasWork, type ChapterBefore, type SessionEvent, type SessionState } from "./session-state.ts";
import type { Notebook } from "./study-session.ts";

/** Something that the person said of one thing, how it was before and just after. `chapters` are those of its book that were not read before, as they were. */
export interface Change { event: SessionEvent; before: SessionState; after: SessionState; chapters: readonly ChapterBefore[] }
/** Something that was just said of one or of several, in words. `id` tells it from another one with the same words. */
export interface Undoable { id: string; says: string; changes: readonly (Change & { subject: Notebook })[] }

/**
 * What to say now to take back a mark or a note that was deleted, and only that. It looks at how the thing is now and not at how it was: what was written or done
 * since stays where it is. The page and the chapters go back too when it was the mark that moved them. Nothing when something else was said of it since, so there
 * is nothing left to take back.
 */
export function wayBack({ event, before, after, chapters }: Change, now: SessionState): SessionEvent[] {
  if (event.type === "note") {
    const text = before.notes.find(({ id }) => id === event.id)?.text;
    return text === undefined || now.notes.some(({ id }) => id === event.id) ? [] : [{ ...event, text }];
  }
  if (now.closed !== after.closed) return [];
  const isMovedByIt = before.place !== after.place && now.place === after.place;
  const wasRead = event.type === "mark" && event.closed === "whole";
  const reopening = { type: "reopen", ...(wasRead ? { chapters } : {}), ...(isMovedByIt && before.place !== null ? { place: before.place } : {}) } as const;
  if (before.closed === "whole") return [{ type: "mark", closed: "whole" }];
  // The chapters and the page go back with the reading open, and then it is closed as it was.
  if (before.closed !== null) return [...(wasRead || isMovedByIt ? [reopening] : []), { type: "mark", closed: before.closed }];
  // To begin again takes what is written to what was written before. That is only for what has nothing.
  if (!before.begun && !hasWork(now)) return [{ type: "start-again", ...(wasRead ? { chapters } : {}) }];
  return [reopening];
}
