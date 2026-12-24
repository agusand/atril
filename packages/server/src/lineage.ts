import { Ledger, ownerOf, type Change, type Resolution } from "academic-content";

/** How old identifiers became others, step by step and in both directions. */
export class Lineage {
  readonly #isDefined: (reference: string) => boolean;
  readonly #ledger: Ledger;
  /** Takes every identifier as in use, so that it stops at the first step even if this service never saw what is there. */
  readonly #steps: Ledger;
  /** Each successor that an entry names, with the old identifiers of those entries. */
  readonly #named = new Map<string, string[]>();

  constructor(changes: Change[], isDefined: (reference: string) => boolean) {
    const known = new Map<string, boolean>();
    this.#isDefined = (reference) => {
      const answer = known.get(reference) ?? isDefined(reference);
      known.set(reference, answer);
      return answer;
    };
    const files = [{ file: "", document: { format: 1 as const, kind: "changes" as const, changes } }];
    this.#ledger = new Ledger(files, this.#isDefined);
    this.#steps = new Ledger(files, () => true);
    for (const { from, to } of changes) {
      for (const { target } of to) this.#named.set(target, [...(this.#named.get(target) ?? []), from]);
    }
  }

  /** Where an identifier leads today, or undefined when nothing says so. */
  resolve(reference: string): Resolution | undefined {
    return this.#ledger.resolve(reference);
  }

  /** What an identifier became in one step. Undefined when it is in use or nothing says so, and empty when it was retired. */
  next(reference: string): Resolution["successors"] | undefined {
    return this.#isDefined(reference) ? undefined : this.#steps.outcomeOf(reference)?.successors;
  }

  /**
   * The identifiers that became this one in one step, in the order of the ledger. A chapter also comes from the same chapter
   * of what its edition was.
   */
  previous(reference: string): string[] {
    const found = new Set(this.#named.get(reference));
    const nested = ownerOf(reference);
    for (const owner of nested === undefined ? [] : this.previous(nested.owner)) {
      const candidate = `${nested?.kind}:${owner.slice(owner.indexOf(":") + 1)}/${nested?.localId}`;
      if (this.next(candidate)?.some((successor) => successor.reference === reference)) found.add(candidate);
    }
    return [...found];
  }

  /** Every identifier that led to this one, through any number of steps. */
  ancestorsOf(reference: string): string[] {
    return reachedFrom(reference, (current) => this.previous(current)).slice(1);
  }

  /** The last identifiers that an old one leads to: in use, retired or lost. */
  endsOf(reference: string): string[] {
    return reachedFrom(reference, (current) => this.next(current)?.map((successor) => successor.reference) ?? [])
      .filter((current) => (this.next(current) ?? []).length === 0);
  }

  isInUse(reference: string): boolean {
    return this.#isDefined(reference);
  }
}

function reachedFrom(start: string, step: (reference: string) => readonly string[]): string[] {
  const reached = new Set([start]);
  // The set grows while it is read.
  for (const current of reached) for (const next of step(current)) reached.add(next);
  return [...reached];
}
