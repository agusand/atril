import { useState } from "react";
import type { Keeper } from "../saving/keeper.ts";
import type { SessionEvent } from "../study/session-state.ts";
import { sessionOf } from "../study/studies.ts";
import type { Notebook } from "../study/study-session.ts";
import { wayBack, type Undoable } from "../study/undo.ts";

/** How many things can be taken back, one after the other. */
const MOST = 30;

export interface Saying {
  say: (what: string, said: readonly { subject: Notebook; event: SessionEvent }[]) => void;
  /** Takes back the last thing, and only that: what was written since stays. Null when there is nothing to take back. */
  undo: (() => void) | null;
  /** The last thing that can be taken back. */
  last: Undoable | null;
  /** What is told now. */
  told: Undoable | null;
  dismiss: () => void;
}

/** Says how things are, tells it for a moment, and takes it back when the person asks. */
export function useSaying(keeper: Keeper): Saying {
  const [{ done, told }, set] = useState<{ done: readonly Undoable[]; told: Undoable | null }>({ done: [], told: null });
  const last = done.at(-1) ?? null;
  return {
    last, told,
    dismiss: () => set((now) => ({ ...now, told: null })),
    say: (says, said) => {
      const changes = said.map(({ subject, event }) => {
        const [before, chapters] = [sessionOf(subject, keeper.view.studies), keeper.unreadChaptersOf(subject)];
        keeper.record(subject, event);
        return { subject, event, before, chapters, after: sessionOf(subject, keeper.view.studies) };
      });
      const undoable = { id: crypto.randomUUID(), says, changes };
      set((now) => ({ done: [...now.done, undoable].slice(-MOST), told: undoable }));
    },
    undo: last === null ? null : () => {
      for (const { subject, ...change } of last.changes) {
        for (const event of wayBack(change, sessionOf(subject, keeper.view.studies))) keeper.record(subject, event);
      }
      set((now) => ({ done: now.done.slice(0, -1), told: null }));
    },
  };
}
