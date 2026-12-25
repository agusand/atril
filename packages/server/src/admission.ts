import { describeReference } from "academic-content";
import { arrivesAt, Decisions } from "./carry-over.ts";
import type { ContentStore } from "./content-store.ts";
import { askerOf } from "./journal-rows.ts";
import type { Lineage } from "./lineage.ts";
import type { Admission, Called, PersonalStore, Refusal } from "./personal-store.ts";
import { judgedDetails, type ChangeRequest, type MessageRequest, type Decision, type Recorded, type SessionState, type StudyState, type Title } from "./study-state.ts";
import { followText } from "./text-carry.ts";

// Which changes can be recorded, according to the content, its ledger and what is already recorded.

type RecordsOf<State> = (references: readonly string[]) => readonly Recorded<State>[];

/** How to read each thing that a decision about an old identifier settles, apart from the texts. */
function recordsIn(personal: PersonalStore): RecordsOf<StudyState | SessionState>[] {
  return [
    (references) => personal.statesOf(references),
    ...judgedDetails.map((detail) => (references: readonly string[]) => personal.sessionsOf(references, detail)),
  ];
}

/** A change may be about an old identifier, because another device may have made it before the content changed. */
export function admit(change: ChangeRequest | MessageRequest, content: ContentStore, personal: PersonalStore): Refusal | Admission {
  const { reference } = change;
  if (!content.isAvailable()) {
    const message = `There is no valid content, so nothing says what the ${describeReference(reference)} is. Correct the content files and refresh.`;
    return { code: "content-unavailable", message };
  }
  const lineage = content.lineage();
  const refusal = refuse(change, lineage, personal);
  if (refusal !== undefined) return refusal;
  const called = titlesFor(change, content, personal);
  // It says nothing of progress, so there is nothing that it could settle.
  if (change.field === "conversation") return { settles: [], ...called };
  // With other content in view, or without saying which, nothing shows that the learner knew what leads here today.
  if (change.contentFingerprint !== content.fingerprint()) return { settles: [], ...called };
  const subject = change.field === "succession" ? change.successor : reference;
  const ancestors = subject === null ? [] : lineage.ancestorsOf(subject);
  const before: readonly Recorded<StudyState | SessionState>[] = change.field === "session" ? personal.sessionsOf(ancestors, change.detail)
    : change.field === "succession" ? recordsIn(personal).flatMap((recordsOf) => recordsOf(ancestors)) : personal.statesOf(ancestors);
  return { settles: [...new Set(before.map(({ state }) => state.reference))], ...called };
}

/** What the learner had in view. If nobody knows, what there is now. What the content no longer has is called as it was before. */
function titlesFor(change: ChangeRequest | MessageRequest, content: ContentStore, personal: PersonalStore): Called {
  const references = [...new Set(referencesIn(change).flatMap((reference) => [reference, askerOf(reference) ?? reference]))];
  const inView = change.contentFingerprint === undefined ? undefined : content.titlesAt(change.contentFingerprint, references);
  const now = inView ?? content.titlesOf(references);
  const before = [change.field === "writing" && change.basedOn !== null ? personal.titlesBy(change.basedOn) : undefined, personal.lastTitles(change.reference)]
    .flatMap((called) => (called === undefined ? [] : called.titles.map((title) => ({ ...title, isSure: called.isTitleSure }))));
  const found = references.flatMap((reference) => {
    const title = now.get(reference);
    // A title that was not sure does not become sure by passing to another change.
    return (title === undefined ? before.find((known) => known.reference === reference) : { reference, title, isSure: true }) ?? [];
  });
  return { titles: found.map(({ reference, title }): Title => ({ reference, title })), isTitleSure: inView !== undefined && found.every(({ isSure }) => isSure) };
}

function refuse(change: ChangeRequest | MessageRequest, lineage: Lineage, personal: PersonalStore): Refusal | undefined {
  if (change.field === "succession") return refuseDecision(change, lineage, personal);
  // As a text, it can always be deleted.
  if (change.field === "conversation" && "basedOn" in change) return undefined;
  const original = change.field === "writing" ? personal.referenceOfWriting(change.writing) : undefined;
  if (original !== undefined && original !== change.reference) {
    const message = `That text was written about the ${describeReference(original)}. To edit it, send that reference. For another text, give it a new identifier.`;
    return { code: "writing-id-reused", message };
  }
  // What was written can always be edited and deleted, even if nothing says any more what it was about.
  const stored = change.field === "writing" ? personal.writing(change.reference, change.writing) : undefined;
  // Also with the place that the learner had in view, if the text changed or was deleted elsewhere, or is another version by now.
  const seen = change.field === "writing" && change.basedOn !== null ? personal.writingLeftBy(change.basedOn, change.reference) : undefined;
  const kept = new Set([original, stored?.value.place?.where, seen?.place?.where]);
  return referencesIn(change).filter((reference) => !kept.has(reference))
    .map((reference) => refuseReference(reference, lineage)).find((refusal) => refusal !== undefined);
}

/** Refuses a decision that does not match the ledger, and an acceptance that would have no effect. */
function refuseDecision({ reference, successor, value }: Decision, lineage: Lineage, personal: PersonalStore): Refusal | undefined {
  const name = describeReference(reference);
  if (lineage.isInUse(reference)) {
    return { code: "unknown-reference", message: `The ${name} is still in use, so there is no successor to decide about.` };
  }
  const unknown = refuseReference(reference, lineage);
  if (unknown !== undefined) return unknown;
  const successors = lineage.resolve(reference)?.successors.map((known) => known.reference) ?? [];
  if (successors.length === 0 && !(successor === null && value.decision === "declined")) {
    return { code: "unknown-successor", message: `The ${name} was retired: it can only be declined, without a successor.` };
  }
  if (successors.length > 0 && (successor === null || !successors.includes(successor))) {
    const wrong = successor === null ? "nothing" : `the ${describeReference(successor)}`;
    return { code: "unknown-successor", message: `The ${name} does not lead to ${wrong}. Its successors are: ${successors.join(", ")}.` };
  }
  const texts = personal.writingsOf([reference]);
  const kinds = recordsIn(personal).filter((recordsOf) => recordsOf([reference]).some(({ state }) => state.value !== null));
  if (kinds.length === 0 && texts.length === 0) {
    return { code: "nothing-recorded", message: `Nothing is recorded about the ${name} itself, so there is nothing to decide.` };
  }
  if (successor === null || value.decision === "declined") return undefined;
  // Without what was decided for this same successor, which this decision replaces.
  const others = new Decisions(personal.decisions().filter(({ state }) => state.successor !== successor));
  if (texts.some((text) => followText(text, others, lineage).waits.includes(successor))) return undefined;
  if (kinds.length === 0) {
    return { code: "nothing-recorded", message: `Nothing recorded about the ${name} waits for a decision about the ${describeReference(successor)}.` };
  }
  const open = kinds.filter((recordsOf) => recordsOf([successor]).length === 0);
  if (open.length === 0) {
    const message = `The ${describeReference(successor)} has a value of its own, which is the one shown. To change it, record the value you want.`;
    return { code: "already-recorded", message };
  }
  const ancestors = lineage.ancestorsOf(successor);
  const decisions = new Decisions(personal.decisions());
  if (open.some((recordsOf) => arrivesAt(successor, reference, { old: recordsOf(ancestors), decisions, lineage }))) return undefined;
  const message = `What is recorded for the ${name} does not reach the ${describeReference(successor)}: on the way, something was recorded later or it was ` +
    "declined. Record the value you want for the new one.";
  return { code: "superseded", message };
}

/** What a change speaks of. */
function referencesIn(change: ChangeRequest | MessageRequest): string[] {
  if (change.field === "succession") return change.successor === null ? [change.reference] : [change.reference, change.successor];
  const place = change.field === "writing" ? change.value?.place : change.field === "session" && change.detail === "place" ? change.value : undefined;
  return place == null ? [change.reference] : [change.reference, place.where];
}

function refuseReference(reference: string, lineage: Lineage): Refusal | undefined {
  if (lineage.isInUse(reference) || lineage.resolve(reference) !== undefined) return undefined;
  return { code: "unknown-reference", message: `Neither the content nor its ledger of changes have the ${describeReference(reference)}.` };
}
