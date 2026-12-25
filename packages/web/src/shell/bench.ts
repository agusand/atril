import { createContext, use } from "react";
import type { Link } from "../navigation.ts";
import type { StudyReader } from "../saving/reader.ts";
import type { View } from "../saving/view.ts";
import type { BookReadings } from "../study/shelves.ts";
import type { SessionEvent } from "../study/session-state.ts";
import type { LibraryBook, Notebook, Program, Subject } from "../study/study-session.ts";

/** What every screen has at hand: the program that is open, what was done, and how to say something or to go somewhere. */
export interface Bench {
  programs: readonly Program[];
  library: readonly LibraryBook[];
  /** What is read of each one, by its identifier. */
  readings: ReadonlyMap<string, BookReadings>;
  /** The one that is open, and what to do now in it. */
  program: Program;
  now: Subject | null;
  view: View;
  /** Records something as it is done, such as what is written. */
  record: (subject: Notebook, event: SessionEvent) => void;
  /** Says how something is, of one or of several. It is told, and can be taken back. */
  say: (what: string, said: readonly { subject: Notebook; event: SessionEvent }[]) => void;
  /** Asks the study for what it puts together of everything. It only reads. */
  reader: StudyReader;
  tutor: {
    /** Whether asking can work now. */
    canAsk: boolean;
    /** Asks something about a reading, a problem or a phase, and opens the conversation. */
    ask: (text: string, subject: Notebook) => void;
    /** Leaves the beginning of a question for the person to go on. */
    offer: (text: string, subject: Notebook) => void;
  };
  to: (path: string) => Link;
  /** Where a reading was left, or at a place of it. A problem has a single screen, and a phase is in its program. */
  toSubject: (subject: Notebook, place?: string) => Link;
}

export const BenchContext = createContext<Bench | null>(null);

export function useBench(): Bench {
  const bench = use(BenchContext);
  if (bench === null) throw new Error("useBench goes inside the application.");
  return bench;
}
