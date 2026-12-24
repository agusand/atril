import type { BackupsAnswer } from "server/protocol";
import type { Studies } from "../study/studies.ts";
import type { Lasts } from "./desk-memory.ts";

/** What is true about what the person did, for them to see. */
export type Saving = "none" | "saved" | "saving" | "offline" | "attention";
/** Something that changed somewhere else and was worked out without losing anything. */
export type Notice = "kept-both" | "came-back" | "went-on-elsewhere" | "mark-elsewhere" | "begun-again";
/** A change that waits. `activity` is the key of the session or problem that it is of. `text` is what was written, if it is a text. `problem` is why it was not accepted, or that it cannot be read. */
export interface Waiting { id: string; activity: string | null; about: string; text: string | null; problem: string | null }
/** A text that was in view and is not in the study that took the place of the one there was. */
export interface Left { activity: string | null; about: string; text: string }

export interface View {
  /** `lost` is that what is recorded could not be brought yet. */
  phase: "opening" | "lost" | "ready";
  studies: Studies;
  /** The last activity that was open in each program. */
  lasts: Lasts;
  saving: Saving;
  waiting: readonly Waiting[];
  left: readonly Left[];
  /** Whether something that waits is only in the memory of this page, because the browser has no room or does not let it. */
  isShelfFull: boolean;
  /** Whether the browser does not say what it had kept, so something of before can be missing. */
  isShelfSilent: boolean;
  /** Whether the service answers, but fails again and again. */
  isBroken: boolean;
  notice: Notice | null;
  /** Whether the service has another content than the one of this page, so the page is from before. */
  isOutdated: boolean;
  copies: BackupsAnswer | null;
}

export const openingView: View = {
  phase: "opening", studies: {}, lasts: {}, saving: "saved", waiting: [], left: [], isShelfFull: false, isShelfSilent: false, isBroken: false, notice: null, isOutdated: false, copies: null,
};

export interface Circumstances extends Pick<View, "waiting" | "isShelfFull" | "isShelfSilent" | "isBroken"> {
  /** There is no service: only the files of the application. */
  isAlone: boolean;
  /** The last request had no answer. */
  isLost: boolean;
  /** The last try to send failed, whatever the reason. */
  isFailing: boolean;
  /** The browser did not say yet what it had kept. */
  isRecovering: boolean;
}

/** What to tell. It is never "saved" while something can be missing, and it asks for attention only when the person can do something. */
export function savingOf({ isAlone, waiting, isShelfFull, isShelfSilent, isBroken, isLost, isFailing, isRecovering }: Circumstances): Saving {
  if (isAlone) return "none";
  // While the service takes what is done, it does not matter that the browser cannot keep it.
  if ((isShelfFull && isFailing) || isShelfSilent || isBroken || waiting.some(({ problem }) => problem !== null)) return "attention";
  if (waiting.length === 0) return isRecovering ? "saving" : "saved";
  return isLost ? "offline" : "saving";
}
