import { isDeepStrictEqual } from "node:util";
import type { Successor } from "academic-content";
import type { Lineage } from "./lineage.ts";
import type { Decision, Recorded, StudyState, WritingState } from "./study-state.ts";

// Follows each old value through the changes of the content, one step at a time, as if the learner had looked at every
// step. The rules are in "Identifiers that changed" in the guide.

/** Something recorded for an identifier that is no longer in use, for the learner to decide about. */
export type Suggestion = (StudyState | WritingState) & {
  reason: SuggestionReason;
  /** Those still to be decided. */
  successors: readonly Successor[];
};

export type SuggestionReason =
  | "not-equivalent"
  | "split"
  /** Several old identifiers became one and say different things. */
  | "merged-values-differ"
  /** Several old identifiers became one, and some have nothing recorded or are not decided yet. */
  | "merged-partly-recorded"
  /** The successor has a value from before this one led to it. That value is shown. */
  | "already-recorded"
  | "retired"
  /** Neither the content nor its ledger know it. The files may be incomplete, so there is nothing to decide yet. */
  | "unknown";

export interface Carried {
  state: StudyState;
  /** The identifiers that it was recorded for. */
  from: readonly string[];
}

export interface CarryOver {
  /** What each identifier that an old one leads to shows. One with something recorded of its own shows that. */
  carried: ReadonlyMap<string, Carried>;
  suggestions: readonly Suggestion[];
}

export interface CarryOverInput {
  /** What is recorded for identifiers that are no longer in use. */
  old: readonly Recorded<StudyState>[];
  decisions: Decisions;
  lineage: Lineage;
  /** What is recorded for these identifiers. */
  recordsOf: (references: readonly string[]) => readonly Recorded<StudyState>[];
}

/** A value that reached an identifier. */
interface Arrival {
  record: Recorded<StudyState>;
  /** Why the learner has to judge it. Undefined when it is what the identifier shows. */
  pending: SuggestionReason | undefined;
}

/** What the learner decided about old identifiers. */
export class Decisions {
  readonly #byPair: ReadonlyMap<string, Recorded<Decision>>;

  constructor(decisions: readonly Recorded<Decision>[]) {
    this.#byPair = new Map(decisions.map((decision) => [decisionKey(decision.state.reference, decision.state.successor), decision]));
  }

  /** What was decided about something recorded. A decision says nothing about what was recorded after it. */
  about({ state, source }: Recorded<{ reference: string }>, successor: string | null): Recorded<Decision> | undefined {
    const found = this.#byPair.get(decisionKey(state.reference, successor));
    return found !== undefined && found.source > source ? found : undefined;
  }
}

/** Why a step to one of these successors needs the judgement of the learner. Undefined when it does not. */
export function obstacleOf(successors: readonly Successor[], to: string): "split" | "not-equivalent" | undefined {
  if (successors.length > 1) return "split";
  return successors.find((successor) => successor.reference === to)?.equivalence === "full" ? undefined : "not-equivalent";
}

/** Decides what each old value means today. It only reads: what is stored keeps its old identifier. */
export function carryOver({ old, decisions, lineage, recordsOf }: CarryOverInput): CarryOver {
  const endsOf = new Map(old.map(({ state }) => [state.reference, lineage.endsOf(state.reference)]));
  const ends = [...new Set([...endsOf.values()].flat())];
  const arrivals = new Arrivals([...old, ...recordsOf(ends.filter((end) => lineage.isInUse(end)))], decisions, lineage);

  const carried = new Map<string, Carried>();
  for (const end of ends) {
    const shown = arrivals.at(end).filter(({ pending }) => pending === undefined);
    const [first] = shown;
    if (first !== undefined) carried.set(end, { state: first.record.state, from: shown.map(({ record }) => record.state.reference) });
  }
  const suggestions = old.flatMap((record) => suggestionsAbout(record, endsOf.get(record.state.reference) ?? [], arrivals, decisions, lineage));
  return { carried, suggestions };
}

/** Whether what is recorded for an old identifier gets to a successor, so that accepting it there has an effect. */
export function arrivesAt(successor: string, reference: string, { old, decisions, lineage }: Omit<CarryOverInput, "recordsOf">): boolean {
  return new Arrivals(old, decisions, lineage).waysTo(successor).flat().some(({ record }) => record.state.reference === reference);
}

function suggestionsAbout(
  record: Recorded<StudyState>, ends: readonly string[], arrivals: Arrivals, decisions: Decisions, lineage: Lineage,
): Suggestion[] {
  const { state } = record;
  const resolution = lineage.resolve(state.reference);
  if (resolution === undefined || resolution.successors.length === 0) {
    // It may have been dropped on the way, because the learner declined it or recorded something later.
    const remains = ends.some((end) => arrivals.about(state.reference, end) !== undefined);
    if (!remains || decisions.about(record, null) !== undefined) return [];
    return [{ ...state, reason: resolution === undefined ? "unknown" : "retired", successors: [] }];
  }
  const pending = resolution.successors.flatMap((successor) => {
    const reason = arrivals.about(state.reference, successor.reference)?.pending;
    return reason === undefined ? [] : [{ reason, successor }];
  });
  return [...Map.groupBy(pending, ({ reason }) => reason)].map(([reason, items]) => ({
    ...state, reason, successors: items.map(({ successor }) => successor),
  }));
}

class Arrivals {
  readonly #records: ReadonlyMap<string, Recorded<StudyState>>;
  readonly #decisions: Decisions;
  readonly #lineage: Lineage;
  readonly #found = new Map<string, readonly Arrival[]>();

  constructor(records: readonly Recorded<StudyState>[], decisions: Decisions, lineage: Lineage) {
    this.#records = new Map(records.map((record) => [record.state.reference, record]));
    this.#decisions = decisions;
    this.#lineage = lineage;
  }

  about(reference: string, at: string): Arrival | undefined {
    return this.at(at).find(({ record }) => record.state.reference === reference);
  }

  /** The values that reach an identifier, its own included. */
  at(reference: string): readonly Arrival[] {
    const known = this.#found.get(reference);
    if (known !== undefined) return known;
    const found = this.#arriveAt(reference);
    this.#found.set(reference, found);
    return found;
  }

  /** The values that come from each previous identifier, before what the learner decided or recorded for this one. */
  waysTo(reference: string): Arrival[][] {
    return this.#lineage.previous(reference).map((previous) => this.#follow(previous, reference));
  }

  #arriveAt(reference: string): readonly Arrival[] {
    const isDeclined = ({ record }: Arrival) => this.#decisions.about(record, reference)?.state.value.decision === "declined";
    const sources = this.waysTo(reference)
      // One whose values were all declined says nothing more. One without values is different: it was not done.
      .filter((source) => source.length === 0 || !source.every(isDeclined))
      .map((source) => source.filter((arrival) => !isDeclined(arrival)));
    const all = distinct(sources.flat());
    return this.#chosenAt(reference, all) ?? merge(sources, all);
  }

  /** Takes one step. Only what an identifier shows can become what the next one shows. */
  #follow(from: string, to: string): Arrival[] {
    const successors = this.#lineage.next(from) ?? [];
    const obstacle = obstacleOf(successors, to);
    return this.at(from).map(({ record, pending }) => ({ record, pending: pending ?? obstacle }));
  }

  /**
   * When the learner recorded a value here or, failing that, accepted one, that settles it. The rest are suggested only if
   * they were not there to be seen at that moment and say something else.
   */
  #chosenAt(reference: string, all: readonly Arrival[]): readonly Arrival[] | undefined {
    const own = this.#records.get(reference);
    const accepted = all
      .flatMap(({ record }) => {
        const decision = this.#decisions.about(record, reference);
        return decision === undefined ? [] : [{ record, choice: decision }];
      })
      .sort((one, other) => other.choice.source - one.choice.source)[0];
    const chosen = own === undefined ? accepted : { record: own, choice: own };
    if (chosen === undefined) return undefined;
    const { record: { state }, choice } = chosen;
    const unseen = all.filter(({ record }) =>
      !isDeepStrictEqual(record.state.value, state.value) && !(choice.settles.includes(record.state.reference) && record.source < choice.source));
    return [{ record: chosen.record, pending: undefined }, ...unseen.map(({ record }) => ({ record, pending: "already-recorded" as const }))];
  }
}

/** Without a choice of the learner, a value is shown only if everything that led here shows that same value. */
function merge(sources: readonly (readonly Arrival[])[], all: readonly Arrival[]): readonly Arrival[] {
  const isComplete = sources.every((source) => source.some(({ pending }) => pending === undefined));
  if (isComplete && haveSameValue(all.filter(({ pending }) => pending === undefined))) return all;
  const reason = haveSameValue(all) ? "merged-partly-recorded" : "merged-values-differ";
  return all.map(({ record, pending }) => ({ record, pending: pending ?? reason }));
}

function haveSameValue([first, ...rest]: readonly Arrival[]): boolean {
  return rest.every(({ record }) => isDeepStrictEqual(record.state.value, first?.record.state.value));
}

/** A value can arrive by several ways. It is shown if one of them allows it, and otherwise the first one gives the reason. */
function distinct(all: readonly Arrival[]): Arrival[] {
  const found = new Map<string, Arrival>();
  for (const arrival of all) {
    const { reference } = arrival.record.state;
    if (found.get(reference) === undefined || arrival.pending === undefined) found.set(reference, arrival);
  }
  return [...found.values()];
}

function decisionKey(reference: string, successor: string | null): string {
  return `${reference} ${successor ?? ""}`;
}
