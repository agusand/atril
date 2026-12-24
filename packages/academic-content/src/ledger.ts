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

/** How much of a new identifier is covered by what was done with an old one. The schema of `changes` defines each value. */
export type Equivalence = Change["to"][number]["equivalence"];

export interface Successor {
  /** Typed: `activity:read`. */
  reference: string;
  equivalence: Equivalence;
}

/** What became of an identifier: no successors means that it was retired. */
export interface Outcome {
  successors: readonly Successor[];
  /** The entry that says so, which may be about an owner. */
  decidedBy: LedgerEntry;
}

/** Where an identifier leads today, through any number of changes. No successors means that nothing remains of it. */
export interface Resolution {
  /** Identifiers in use. Each is worth what the weakest change on the way says, by the best way there. */
  successors: readonly Successor[];
  /** Whether some change on the way had several successors, even if only one remains. */
  split: boolean;
}

const WEAKEST_FIRST: readonly Equivalence[] = ["none", "partial", "full"];

function isWeaker(one: Equivalence, other: Equivalence): boolean {
  return WEAKEST_FIRST.indexOf(one) < WEAKEST_FIRST.indexOf(other);
}

function weakest(one: Equivalence, other: Equivalence): Equivalence {
  return isWeaker(one, other) ? one : other;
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
    if (entry !== undefined) return {
      successors: entry.change.to.map(({ target, equivalence }) => ({ reference: target, equivalence })), decidedBy: entry,
    };

    const seen = new Set<string>();
    let current = reference;
    let equivalence: Equivalence = "full";
    while (!seen.has(current)) {
      seen.add(current);
      const nested = ownerOf(current);
      const outcome = nested && this.outcomeOf(nested.owner);
      if (nested === undefined || outcome === undefined || outcome.successors.length > 1) return undefined;
      const [owner] = outcome.successors;
      if (owner === undefined) return outcome;
      current = `${nested.kind}:${owner.reference.slice(owner.reference.indexOf(":") + 1)}/${nested.localId}`;
      equivalence = weakest(equivalence, owner.equivalence);
      if (this.#isDefined(current) || this.#byFrom.has(current)) {
        return { ...outcome, successors: [{ reference: current, equivalence }] };
      }
    }
    return undefined;
  }

  successorsOf(reference: string): readonly string[] | undefined {
    return this.outcomeOf(reference)?.successors.map((successor) => successor.reference);
  }

  /** Where an identifier leads today, or undefined when nothing says so. One in use leads to itself. */
  resolve(reference: string): Resolution | undefined {
    const reached = new Map<string, Equivalence>([[reference, "full"]]);
    const pending = [reference];
    let split = false;
    let retired = false;
    // The list grows while it is read. It ends because an identifier is only visited again with a better equivalence.
    for (const current of pending) {
      const outcome = this.#isDefined(current) ? undefined : this.outcomeOf(current);
      if (outcome === undefined) continue;
      if (outcome.successors.length === 0) retired = true;
      if (outcome.successors.length > 1) split = true;
      for (const next of outcome.successors) {
        const equivalence = weakest(reached.get(current) ?? "none", next.equivalence);
        const known = reached.get(next.reference);
        if (known !== undefined && !isWeaker(known, equivalence)) continue;
        reached.set(next.reference, equivalence);
        pending.push(next.reference);
      }
    }
    const successors = [...reached]
      .filter(([id]) => this.#isDefined(id))
      .map(([id, equivalence]): Successor => ({ reference: id, equivalence }));
    return successors.length > 0 || retired ? { successors, split } : undefined;
  }

  /** The identifiers in use today that an old one leads to, through any number of changes. */
  currentSuccessorsOf(reference: string): string[] {
    return this.resolve(reference)?.successors.map((successor) => successor.reference) ?? [];
  }
}
