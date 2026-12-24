import type { Fact } from "./records.ts";
import { subjectOf } from "./records.ts";
import { isForNow } from "./refusals.ts";
import { isRecord, PREFIX, readFrom, type Shelf } from "./shelf.ts";

/** A change that the service did not confirm yet. */
export interface Entry {
  /** Its place in the queue. */
  id: string;
  changeId: string;
  /** When the person did it. */
  occurredAt: number;
  /** The local time of the person then: minutes ahead of UTC. What waited since before it was said does not have it. */
  utcOffset?: number | null;
  /** Which content was on the screen, or null if nobody knows. */
  contentFingerprint: string | null;
  /** What it leaves recorded. */
  fact: Fact;
  /** What the person had in view, to notice that it changed somewhere else. */
  base: Fact["value"];
  /** Of a text, the change that left it as the person had it in view, or null for a new one. */
  basedOn: string | null;
  /** Whether it was ever sent. From then on it cannot change, because it may be stored. */
  wasSent: boolean;
  /** Code of why it was not accepted. The service did not store it. */
  problem: string | null;
}

/** One of an older application. `undoes` said that it only put back what another device had. */
type FirstEntry = Omit<Entry, "basedOn" | "contentFingerprint" | "utcOffset"> & { undoes?: string | null };

const KEY = `${PREFIX}change/`;
/** Raise it when an entry changes so that an older application could not understand it. The first ones did not say it. */
const FORMAT = 2;

/** The changes that wait, each one with its own key, so that two tabs never write over each other. */
export class Outbox {
  readonly #shelf: Shelf;

  constructor(shelf: Shelf) {
    this.#shelf = shelf;
  }

  /** The oldest first. */
  list(): Entry[] {
    return this.#ids().flatMap((id) => this.find(id) ?? []);
  }

  /** What waits and cannot be understood, as it is: it was damaged, or it is from another version. */
  unreadable(): { id: string; raw: string }[] {
    return this.#ids().filter((id) => this.find(id) === null && readFrom(this.#shelf, KEY + id, isFirstEntry) === null).map((id) => ({ id, raw: this.#shelf.get(KEY + id) ?? "" }));
  }

  /** Whether some change is only in the memory of this page. */
  isAtRisk(): boolean {
    return this.#ids().some((id) => this.#shelf.isAtRisk(KEY + id));
  }

  /** Whether a change that is not here was taken away by this application, in this tab or in another one. */
  wasTaken(id: string): boolean {
    return this.#shelf.wasRemoved(KEY + id);
  }

  /**
   * Adds a change, or puts it in the place of the last one about the same thing if the service surely does not have that
   * one: then it never knew what there was in between. A text that has to be known as it was stays, and this one goes after it.
   */
  add(change: Omit<Entry, "id" | "wasSent" | "problem">): Entry {
    const { fact, changeId, occurredAt } = change;
    const last = this.list().findLast((entry) => subjectOf(entry.fact) === subjectOf(fact));
    // The changes of an activity are few, and each one is a fact: beginning again must not disappear under the next one.
    const isFree = last !== undefined && fact.field !== "activity" && (!last.wasSent || last.problem !== null) && !this.isApart(last, change);
    const replaced = isFree ? last : undefined;
    const entry: Entry = {
      ...change, ...(replaced === undefined ? {} : { base: replaced.base, basedOn: replaced.basedOn }),
      id: replaced?.id ?? `${String(occurredAt).padStart(15, "0")}-${changeId}`, wasSent: false, problem: null,
    };
    this.save(entry);
    return entry;
  }

  /**
   * Whether a change and the next one about the same thing have to be known apart. A text, if the answer was opened in between or
   * the question can have other words since then. Each time that an answer was seen is a fact of its own, because beginning the
   * step again lets it be recorded once more. Not if the first one was refused for good, because it will never be known.
   */
  isApart({ id, fact, problem, contentFingerprint }: Entry, next: Pick<Entry, "contentFingerprint">): boolean {
    if (problem !== null && !isForNow(problem)) return false;
    if (fact.field === "session" && fact.detail === "answer") return true;
    if (fact.field !== "writing") return false;
    return contentFingerprint !== next.contentFingerprint ||
      this.list().some((entry) => entry.id > id && entry.fact.field === "session" && entry.fact.detail === "answer" && entry.fact.reference === fact.reference);
  }

  save(entry: Entry): void {
    this.#shelf.set(KEY + entry.id, JSON.stringify({ ...entry, format: FORMAT }));
  }

  remove(id: string): void {
    this.#shelf.remove(KEY + id);
  }

  /** As it is now: another tab can have changed it. */
  find(id: string): Entry | null {
    return readFrom(this.#shelf, KEY + id, isEntry);
  }

  /**
   * What waited since before a text said on which version it is based, if any. They are not sent before that is known, because
   * they were made with an older application.
   */
  beforeVersions(): FirstEntry[] {
    return this.#ids().flatMap((id) => readFrom(this.#shelf, KEY + id, isFirstEntry) ?? []);
  }

  #ids(): string[] {
    return this.#shelf.keys(KEY).map((key) => key.slice(KEY.length)).sort();
  }
}

function isEntry(value: unknown): value is Entry {
  return isRecord(value) && value["format"] === FORMAT && isTextOrNull(value["basedOn"]) && isTextOrNull(value["contentFingerprint"]) &&
    (value["utcOffset"] == null || typeof value["utcOffset"] === "number") && hasCommon(value);
}

function isFirstEntry(value: unknown): value is FirstEntry {
  return isRecord(value) && (value["format"] ?? 1) === 1 && hasCommon(value);
}

function hasCommon(value: Record<string, unknown>): boolean {
  return typeof value["id"] === "string" && typeof value["changeId"] === "string" && typeof value["occurredAt"] === "number" &&
    typeof value["wasSent"] === "boolean" && isTextOrNull(value["problem"]) && isFact(value["fact"]);
}

export function isFact(fact: unknown): fact is Fact {
  if (!isRecord(fact) || typeof fact["reference"] !== "string" || !(fact["value"] === null || isRecord(fact["value"]))) return false;
  switch (fact["field"]) {
    case "activity": case "reading": return true;
    case "session": return typeof fact["detail"] === "string";
    case "writing": return typeof fact["writing"] === "string";
    case "succession": return isTextOrNull(fact["successor"]);
    default: return false;
  }
}

function isTextOrNull(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}
