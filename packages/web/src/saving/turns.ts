import type { Entry } from "./outbox.ts";
import { subjectOf } from "./records.ts";

/**
 * In milliseconds: how long a text and a page wait for the next letter or page, how long between tries that fail, and how
 * often to ask whether something changed.
 */
export interface Pauses { writing: number; turning: number; between: readonly number[]; checking: number }

export const PAUSES: Pauses = { writing: 1200, turning: 800, between: [2000, 5000, 15_000, 30_000], checking: 60_000 };
/** How long a text can wait in this browser while one goes on writing it. */
const LONGEST_WAIT = 10_000;
/** From how many failures in a row it is not a bad moment, but something to tell. */
const TOO_MANY = 5;
/** Refusals that can be accepted later without changing anything. The rest are never sent again by themselves. */
const FOR_NOW: ReadonlySet<string> = new Set(["read-only", "newer-database", "content-unavailable", "disk-full", "implausible-time", "unknown-reference", "unknown-successor", "unknown-change"]);
/** Those that speak of the service and not of the change: the next one would get the same. */
const OF_THE_SERVICE: ReadonlySet<string> = new Set(["read-only", "newer-database", "content-unavailable", "disk-full"]);

/** When each change that waits can be sent. It does not send anything, and it does not know what the changes say. */
export class Turns {
  readonly #pauses: Pauses;
  readonly #now: () => number;
  /** From when each change can go. One that is not here can go now. */
  readonly #due = new Map<string, number>();
  #failures = 0;

  constructor(pauses: Pauses, now: () => number = Date.now) {
    this.#pauses = pauses;
    this.#now = now;
  }

  /** Whether the last try failed. */
  get isFailing(): boolean {
    return this.#failures > 0;
  }

  /** Whether it failed so many times that it is something to tell. */
  get isTooMuch(): boolean {
    return this.#failures >= TOO_MANY;
  }

  /** How long to wait after so many tries that failed. */
  afterTries(tries: number): number {
    const { between } = this.#pauses;
    return between[Math.min(tries, between.length - 1)] ?? 0;
  }

  /** A change was made at that time, in the clock of the changes. It waits for the next letter or the next page, if it is of those. */
  made({ id, fact }: Entry, at: number): void {
    const isTurning = fact.field === "reading" || (fact.field === "session" && (fact.detail === "place" || fact.detail === "act"));
    const pause = fact.value === null ? 0 : fact.field === "writing" ? this.#pauses.writing : isTurning ? this.#pauses.turning : 0;
    // Whoever writes without stopping does not wait for ever.
    const since = this.#now() - (at - Number(id.slice(0, id.indexOf("-"))));
    this.#due.set(id, Math.min(this.#now() + pause, since + LONGEST_WAIT));
  }

  /** The change to send now, if there is one. */
  next(queue: readonly Entry[]): Entry | undefined {
    return sendable(queue).find(({ id }) => this.#dueOf(id) <= this.#now());
  }

  /** How long until there is something to send. Null when nothing will go by itself. */
  wait(queue: readonly Entry[]): number | null {
    const times = sendable(queue).map(({ id }) => this.#dueOf(id));
    if (times.length === 0) return null;
    const wait = Math.max(0, Math.min(...times) - this.#now());
    return this.isFailing ? Math.max(wait, this.afterTries(this.#failures - 1)) : wait;
  }

  /** Everything can go now: the person asks for it, or the page is going away. */
  hurry(): void {
    this.#due.clear();
  }

  /** It could not be sent, for a reason that can pass by itself. */
  failed(): void {
    this.#failures++;
  }

  /** The service attended to a change, or the person wants to try as if nothing had failed. */
  attended(): void {
    this.#failures = 0;
  }

  /** A change is not waiting any more. */
  done(id: string): void {
    this.#due.delete(id);
  }

  /** A change was refused. It is asked again from time to time, in case what it needs has arrived. False when the others would get the same. */
  refused({ id }: Entry, code: string, queue: readonly Entry[]): boolean {
    const nextTry = this.#now() + this.afterTries(Number.MAX_SAFE_INTEGER);
    this.#due.set(id, nextTry);
    if (!OF_THE_SERVICE.has(code)) return true;
    for (const other of queue) this.#due.set(other.id, nextTry);
    return false;
  }

  #dueOf(id: string): number {
    return this.#due.get(id) ?? 0;
  }
}

/** Whether a refusal is only a bad moment of the service, and says nothing of the change. */
export function isBadMoment(status: number, code: string): boolean {
  return code === "locked" || (status >= 500 && !FOR_NOW.has(code));
}

/** What can be sent when its time comes: the oldest of each subject, without those refused for good, which do not make the others wait. */
function sendable(queue: readonly Entry[]): Entry[] {
  const open = queue.filter(({ problem }) => problem === null || FOR_NOW.has(problem));
  return open.filter((entry, i) => !open.slice(0, i).some((earlier) => subjectOf(earlier.fact) === subjectOf(entry.fact)));
}
