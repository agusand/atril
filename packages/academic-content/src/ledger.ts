import type { Path } from "./problem.ts";
import { ownerOf } from "./schema/common.ts";
import type { Change } from "./schema/changes.ts";
import type { ContentDocument } from "./schema/document.ts";

export interface LoadedFile {
  file: string;
  document: ContentDocument;
}

export interface LedgerEntry {
  file: string;
  path: Path;
  change: Change;
}

/** What became of an identifier: no successors means that it was retired. */
export interface Outcome {
  successors: readonly string[];
  /** The entry that says so, which may be about an owner. */
  decidedBy: LedgerEntry;
}

/** Answers what happened to identifiers that are no longer defined. References are typed: `activity:read`. */
export class Ledger {
  readonly entries: readonly LedgerEntry[];
  readonly #byFrom = new Map<string, LedgerEntry>();
  readonly #isDefined: (reference: string) => boolean;

  constructor(files: readonly LoadedFile[], isDefined: (reference: string) => boolean) {
    this.#isDefined = isDefined;
    this.entries = files.flatMap(({ file, document }) =>
      document.kind === "changes" ? document.changes.map((change, index) => ({ file, change, path: ["changes", index] })) : [],
    );
    for (const entry of this.entries) {
      if (!this.#byFrom.has(entry.change.from)) this.#byFrom.set(entry.change.from, entry);
    }
  }

  /** The entry about exactly this identifier. */
  entryFor(reference: string): LedgerEntry | undefined {
    return this.#byFrom.get(reference);
  }

  /** The entry about this identifier or, failing that, about the closest owner that has one. */
  closestEntryFor(reference: string): LedgerEntry | undefined {
    for (let current: string | undefined = reference; current !== undefined; current = ownerOf(current)?.owner) {
      const entry = this.#byFrom.get(current);
      if (entry !== undefined) return entry;
    }
    return undefined;
  }

  /**
   * What became of an identifier, or undefined when nothing says so. Without an entry of its own, it follows its owner
   * as long as the owner has exactly one successor, until one of them has the same local identifier. If the owner ends
   * up retired, so does it.
   */
  outcomeOf(reference: string): Outcome | undefined {
    const entry = this.#byFrom.get(reference);
    if (entry !== undefined) return { successors: entry.change.to.map(({ target }) => target), decidedBy: entry };

    const seen = new Set<string>();
    let current = reference;
    while (!seen.has(current)) {
      seen.add(current);
      const nested = ownerOf(current);
      const outcome = nested && this.outcomeOf(nested.owner);
      if (nested === undefined || outcome === undefined || outcome.successors.length > 1) return undefined;
      const [owner] = outcome.successors;
      if (owner === undefined) return outcome;
      current = `${nested.kind}:${owner.slice(owner.indexOf(":") + 1)}/${nested.localId}`;
      if (this.#isDefined(current) || this.#byFrom.has(current)) return { ...outcome, successors: [current] };
    }
    return undefined;
  }

  successorsOf(reference: string): readonly string[] | undefined {
    return this.outcomeOf(reference)?.successors;
  }

  /** The identifiers in use today that an old one leads to, through any number of changes. */
  currentSuccessorsOf(reference: string): string[] {
    const reached = new Set([reference]);
    for (const current of reached) {
      for (const next of this.successorsOf(current) ?? []) reached.add(next);
    }
    return [...reached].filter(this.#isDefined);
  }
}
