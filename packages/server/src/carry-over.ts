import { isDeepStrictEqual } from "node:util";
import type { Successor } from "academic-content";
import type { z } from "zod";
import type { Lineage } from "./lineage.ts";
import type { Decision, Recorded, SessionState, StudyState, suggestionReason, WritingState } from "./study-state.ts";

// Follows each old value through the changes of the content, one step at a time, as if the learner had looked at every
// step. The rules are in "Identifiers that changed" in the guide.

/** Something recorded for an identifier that is no longer in use, for the learner to decide about. */
export type Undecided<State> = State & {
  reason: SuggestionReason;
  /** Those still to be decided. */
  successors: readonly Successor[];
};
export type Suggestion = Undecided<StudyState> | Undecided<WritingState> | Undecided<SessionState>;

export type SuggestionReason = z.infer<typeof suggestionReason>;

/** A state, or a detail of a session. Each identifier has only one of those that are followed together. */
interface Statement {
  reference: string;
  value: unknown;
}

export interface Carried<State> {
  record: Recorded<State>;
  /** The identifiers that it was recorded for. */
  from: readonly string[];
}

export interface CarryOver<State> {
  /** What each identifier that an old one leads to shows. One with something recorded of its own shows that. */
  carried: ReadonlyMap<string, Carried<State>>;
  suggestions: readonly Undecided<State>[];
}

export interface CarryOverInput<State> {
  /** What is recorded for identifiers that are no longer in use. */
  old: readonly Recorded<State>[];
  decisions: Decisions;
  lineage: Lineage;
  /** What is recorded for these identifiers. */
  recordsOf: (references: readonly string[]) => readonly Recorded<State>[];
}

/** A value that reached an identifier. */
interface Arrival<State> {
  record: Recorded<State>;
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
  about({ state, source }: Pick<Recorded<{ reference: string }>, "state" | "source">, successor: string | null): Recorded<Decision> | undefined {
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
export function carryOver<State extends Statement>({ old, decisions, lineage, recordsOf }: CarryOverInput<State>): CarryOver<State> {
  const endsOf = new Map(old.map(({ state }) => [state.reference, lineage.endsOf(state.reference)]));
  const ends = [...new Set([...endsOf.values()].flat())];
  const arrivals = new Arrivals([...old, ...recordsOf(ends.filter((end) => lineage.isInUse(end)))], decisions, lineage);

  const carried = new Map<string, Carried<State>>();
  for (const end of ends) {
    const shown = arrivals.at(end).filter(({ pending }) => pending === undefined);
    const [first] = shown;
    if (first !== undefined) carried.set(end, { record: first.record, from: shown.map(({ record }) => record.state.reference) });
  }
  const suggestions = old.flatMap((record) => suggestionsAbout(record, endsOf.get(record.state.reference) ?? [], arrivals, decisions, lineage));
  return { carried, suggestions };
}

/** Whether what is recorded for an old identifier gets to a successor, so that accepting it there has an effect. */
export function arrivesAt<State extends Statement>(
  successor: string, reference: string, { old, decisions, lineage }: Omit<CarryOverInput<State>, "recordsOf">,
): boolean {
  return new Arrivals(old, decisions, lineage).waysTo(successor).flat().some(({ record }) => record.state.reference === reference);
}

function suggestionsAbout<State extends Statement>(
  record: Recorded<State>, ends: readonly string[], arrivals: Arrivals<State>, decisions: Decisions, lineage: Lineage,
): Undecided<State>[] {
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

class Arrivals<State extends Statement> {
  readonly #records: ReadonlyMap<string, Recorded<State>>;
  readonly #decisions: Decisions;
  readonly #lineage: Lineage;
  readonly #found = new Map<string, readonly Arrival<State>[]>();

  constructor(records: readonly Recorded<State>[], decisions: Decisions, lineage: Lineage) {
    this.#records = new Map(records.map((record) => [record.state.reference, record]));
    this.#decisions = decisions;
    this.#lineage = lineage;
  }

  about(reference: string, at: string): Arrival<State> | undefined {
    return this.at(at).find(({ record }) => record.state.reference === reference);
  }

  /** The values that reach an identifier, its own included. */
  at(reference: string): readonly Arrival<State>[] {
    const known = this.#found.get(reference);
    if (known !== undefined) return known;
    const found = this.#arriveAt(reference);
    this.#found.set(reference, found);
    return found;
  }

  /** The values that come from each previous identifier, before what the learner decided or recorded for this one. */
  waysTo(reference: string): Arrival<State>[][] {
    return this.#lineage.previous(reference).map((previous) => this.#follow(previous, reference));
  }

  #arriveAt(reference: string): readonly Arrival<State>[] {
    const isDeclined = ({ record }: Arrival<State>) => this.#decisions.about(record, reference)?.state.value.decision === "declined";
    const sources = this.waysTo(reference)
      // One whose values were all declined says nothing more. One without values is different: it was not done.
      .filter((source) => source.length === 0 || !source.every(isDeclined))
      .map((source) => source.filter((arrival) => !isDeclined(arrival)));
    const all = distinct(sources.flat());
    return this.#chosenAt(reference, all) ?? merge(sources, all);
  }

  /** Takes one step. Only what an identifier shows can become what the next one shows. */
  #follow(from: string, to: string): Arrival<State>[] {
    const successors = this.#lineage.next(from) ?? [];
    const obstacle = obstacleOf(successors, to);
    return this.at(from).map(({ record, pending }) => ({ record, pending: pending ?? obstacle }));
  }

  /**
   * When the learner recorded a value here or, failing that, accepted one, that settles it. The rest are suggested only if
   * they were not there to be seen at that moment and say something else.
   */
  #chosenAt(reference: string, all: readonly Arrival<State>[]): readonly Arrival<State>[] | undefined {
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
function merge<State extends Statement>(sources: readonly (readonly Arrival<State>[])[], all: readonly Arrival<State>[]): readonly Arrival<State>[] {
  const isComplete = sources.every((source) => source.some(({ pending }) => pending === undefined));
  if (isComplete && haveSameValue(all.filter(({ pending }) => pending === undefined))) return all;
  const reason = haveSameValue(all) ? "merged-partly-recorded" : "merged-values-differ";
  return all.map(({ record, pending }) => ({ record, pending: pending ?? reason }));
}

function haveSameValue<State extends Statement>([first, ...rest]: readonly Arrival<State>[]): boolean {
  return rest.every(({ record }) => isDeepStrictEqual(record.state.value, first?.record.state.value));
}

/** A value can arrive by several ways. It is shown if one of them allows it, and otherwise the first one gives the reason. */
function distinct<State extends Statement>(all: readonly Arrival<State>[]): Arrival<State>[] {
  const found = new Map<string, Arrival<State>>();
  for (const arrival of all) {
    const { reference } = arrival.record.state;
    if (found.get(reference) === undefined || arrival.pending === undefined) found.set(reference, arrival);
  }
  return [...found.values()];
}

function decisionKey(reference: string, successor: string | null): string {
  return `${reference} ${successor ?? ""}`;
}
