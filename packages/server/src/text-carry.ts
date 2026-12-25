import { ownerOf, type Successor } from "academic-content";
import { Decisions, obstacleOf, type SuggestionReason, type Undecided } from "./carry-over.ts";
import type { ContentStore } from "./content-store.ts";
import { askerOf } from "./journal-rows.ts";
import type { Lineage } from "./lineage.ts";
import type { PersonalStore } from "./personal-store.ts";

// A text says nothing about progress, so it never competes with others: an activity shows its own and all that reach it.
// It goes along with a whole and equivalent successor. Anywhere else it waits for the decision that its state waits for.
// When an activity was begun again goes with them, because it says which ones are from before.

/** A text, a time when an activity was begun again, or a message to the tutor. `firstSource` is the change that began it. */
export interface Followable<State> {
  state: State;
  firstSource: number;
}

interface Followed<State> {
  /** Where it is shown. */
  shown: readonly string[];
  suggestions: readonly Undecided<State>[];
  /** Where it waits for a decision. */
  waits: readonly string[];
}

/** Where a text about an old identifier is shown, and what waits for a decision, each with what has it meanwhile. */
interface FollowedText<State> {
  shown: readonly string[];
  waiting: readonly { suggestion: Undecided<State>; homes: readonly string[] }[];
}

/** The old ones among some identifiers, which are those that have texts unless told otherwise, and how to follow each text about them. */
export function followerOfTexts(content: ContentStore, personal: PersonalStore, references: readonly string[] = personal.referencesWithTexts()): {
  old: readonly string[]; follow: <State extends { reference: string }>(text: Followable<State>) => FollowedText<State>;
} {
  const old = content.undefinedAmong(references);
  const decisions = new Decisions(old.length === 0 ? [] : personal.decisions());
  const lineage = content.lineage();
  return {
    old,
    follow: (text) => {
      const { shown, suggestions } = followText(text, decisions, lineage);
      return { shown, waiting: suggestions.map((suggestion) => ({ suggestion, homes: homesOf(text, suggestion.successors, decisions, lineage) })) };
    },
  };
}

/** Follows a text of an old activity through the changes of the content. What is stored keeps its old identifier. */
export function followText<State extends { reference: string }>(
  { state, firstSource }: Followable<State>, decisions: Decisions, lineage: Lineage,
): Followed<State> {
  // A state that changes says something new. A text that is edited is still the one that the learner decided about.
  /** Each identifier it reaches, with why it waits there. Undefined when it is shown. */
  const reached = new Map<string, SuggestionReason | undefined>([[state.reference, undefined]]);
  const pending = [state.reference];
  // The list grows while it is read. It ends because an identifier is only visited again when the text no longer waits there.
  for (const current of pending) {
    const successors = lineage.next(current) ?? [];
    for (const { reference } of successors) {
      let doubt = reached.get(current) ?? obstacleOf(successors, reference);
      const decision = doubt === undefined ? undefined : decisions.about({ state, source: firstSource }, reference)?.state.value.decision;
      if (decision === "declined") continue;
      if (decision === "accepted") doubt = undefined;
      if (reached.has(reference) && (doubt !== undefined || reached.get(reference) === undefined)) continue;
      reached.set(reference, doubt);
      pending.push(reference);
    }
  }

  const resolution = lineage.resolve(state.reference);
  if (resolution === undefined || resolution.successors.length === 0) {
    const remains = [...reached.keys()].some((reference) => (lineage.next(reference) ?? []).length === 0);
    if (!remains || decisions.about({ state, source: firstSource }, null) !== undefined) return { shown: [], suggestions: [], waits: [] };
    return { shown: [], suggestions: [{ ...state, reason: resolution === undefined ? "unknown" : "retired", successors: [] }], waits: [] };
  }
  const waiting = resolution.successors.flatMap((successor): { reason: SuggestionReason; successor: Successor }[] => {
    const reason = reached.get(successor.reference);
    return reason === undefined ? [] : [{ reason, successor }];
  });
  return {
    shown: [...reached].filter(([reference, doubt]) => doubt === undefined && lineage.isInUse(reference)).map(([reference]) => reference),
    suggestions: [...Map.groupBy(waiting, ({ reason }) => reason)].map(([reason, items]) =>
      ({ ...state, reason, successors: items.map(({ successor }) => successor) })),
    waits: waiting.map(({ successor }) => successor.reference),
  };
}

/**
 * What has a text that waits: what asks, or is, what could take the place of what it was about or, if nothing can, what its own activity is
 * today. The note of a phase that is gone goes to its program.
 */
function homesOf<State extends { reference: string }>(
  { state, firstSource }: Followable<State>, successors: readonly Successor[], decisions: Decisions, lineage: Lineage,
): string[] {
  if (successors.length > 0) return [...new Set(successors.map(({ reference }) => askerOf(reference) ?? reference))];
  const owner = ownerOf(state.reference)?.owner;
  if (owner === undefined) return [];
  if (lineage.isInUse(owner)) return [owner];
  const { shown, waits } = followText({ state: { reference: owner }, firstSource }, decisions, lineage);
  return [...shown, ...waits];
}
