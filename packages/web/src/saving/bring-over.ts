import { referenceOf } from "../study/studies.ts";
import type { Step } from "../study/study-session.ts";
import { deskKey, isDesk, type DeskMemory } from "./desk-memory.ts";
import type { Outbox } from "./outbox.ts";
import { isSame, textOf, type Fact, type Records } from "./records.ts";
import { isRecord, readFrom, type Shelf } from "./shelf.ts";
import { factsOfOldDesk, type OldDesk } from "./translate.ts";

interface Places {
  steps: readonly Step[];
  shelf: Shelf;
  outbox: Outbox;
  desk: DeskMemory;
  /** What the service has, and the same with what waits on top. */
  recorded: () => Records;
  overlaid: () => Records;
  /** Records something that was done with nobody knows which content. */
  add: (fact: Fact) => void;
}

/**
 * What a browser kept in the ways of older applications: what the service had no place for, and texts without saying on
 * what they were based. When no browser has them any more, this file can go.
 */
export function bringOver({ steps, shelf, outbox, desk, recorded, overlaid, add }: Places): void {
  for (const session of steps) {
    const old = readFrom(shelf, deskKey(session), isOldDesk);
    if (old === null) continue;
    const { round, drafts, figures, opened, chosen } = old;
    if (round === (recorded().restarts[referenceOf(session)] ?? 0)) for (const fact of factsOfOldDesk(session, old, overlaid())) add(fact);
    desk.keep(session, { round, drafts, figures, opened, chosen });
  }
  const versions = new Map<string, string>();
  for (const { undoes, ...entry } of outbox.beforeVersions()) {
    const { fact } = entry;
    if (fact.field !== "writing") {
      outbox.save({ ...entry, basedOn: null, contentFingerprint: null });
      continue;
    }
    // One that was going to put back the text of another device: that text goes on by itself.
    if (undoes != null) {
      outbox.remove(entry.id);
      if (fact.value !== null) add({ ...fact, writing: crypto.randomUUID() });
      continue;
    }
    const there = textOf(recorded(), fact.writing);
    const isWhatWasInView = there !== undefined && (isSame(there.value, entry.base) || isSame(there.value, fact.value));
    // A version that nobody knows makes the service keep both.
    const basedOn = versions.get(fact.writing) ?? (isWhatWasInView ? there.changeId : entry.base === null && there === undefined ? null : crypto.randomUUID());
    outbox.save({ ...entry, basedOn, contentFingerprint: null });
    versions.set(fact.writing, entry.changeId);
  }
}

function isOldDesk(value: unknown): value is OldDesk {
  return isDesk(value) && "recalled" in value && isRecord(value.recalled) && "judgement" in value && "act" in value && "place" in value &&
    "onPaper" in value && Array.isArray(value.onPaper) && "spoken" in value && Array.isArray(value.spoken);
}
