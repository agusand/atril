import { join } from "node:path";
import { describeReference } from "academic-content";
import type { z } from "zod";
import { arrivesAt, carryOver, Decisions, type Carried, type CarryOver, type Suggestion } from "./carry-over.ts";
import { mainFolder } from "./copies.ts";
import { ContentStore } from "./content-store.ts";
import type { Lineage } from "./lineage.ts";
import { PersonalStore, type Admission, type HistoryQuery, type RecordResult, type Refusal } from "./personal-store.ts";
import { leftByRestore, orExplainRestore } from "./restore.ts";
import { StorageError } from "./storage.ts";
import { followText } from "./text-carry.ts";
import {
  changeRequest, sessionDetails, undoRequest,
  type ActivityValue, type ChangeRequest, type Decision, type JournalEntry, type ReadingValue, type Recorded, type SessionState, type StudyState,
  type UnderstandingValue, type WritingState,
} from "./study-state.ts";

export interface StudyOptions {
  /** Existing folder for the databases, outside the repository and outside folders that a program synchronizes. */
  dataDirectory: string;
  /** Folder with the content files. */
  contentDirectory: string;
  /** The clock of the service: UTC, in milliseconds since 1970. */
  now?: () => number;
}

/** Something that a program covers and what the learner recorded about it. */
export interface Progress<Value> {
  /** Typed: `part:book/first/ch1`. */
  reference: string;
  /** Null when nothing is recorded. */
  value: Value | null;
  /** The old identifiers that the value was recorded for, when it comes from them. */
  carriedFrom: readonly string[];
}

/** Each list is in order of study. */
export interface ProgramProgress {
  activities: readonly Progress<ActivityValue>[];
  /** Chapters and sections. An edition too, when the program lists no parts of it or something is recorded about it. */
  parts: readonly Progress<ReadingValue>[];
  concepts: readonly Progress<UnderstandingValue>[];
}

/** All that is recorded about a program and what it asks. */
export interface ProgramStudy extends ProgramProgress {
  /** The last change that it has, or 0. */
  seq: number;
  /** `restartedAt` is when it was begun again for the last time. */
  activities: readonly (Progress<ActivityValue> & { restartedAt: number | null })[];
  sessions: readonly SessionDetailShown[];
  writings: readonly Writing[];
}

/** A detail of a session that has a value. */
export type SessionDetailShown = SessionState & Pick<Progress<unknown>, "carriedFrom"> & { occurredAt: number };

/** What is recorded for old identifiers. Each detail of the sessions is followed apart. */
interface CarriedOver {
  states: CarryOver<StudyState>;
  sessions: readonly CarryOver<SessionState>[];
}

/** A text of the learner. `reference` is what it was written about, which can be an old identifier of `shownAt`. */
export type Writing = WritingState & { shownAt: string; occurredAt: number };

/** The content and the personal state together. Every operation reads what is stored, so several processes can work at once. */
export class Study {
  readonly content: ContentStore;
  readonly #personal: PersonalStore;

  private constructor(content: ContentStore, personal: PersonalStore) {
    this.content = content;
    this.#personal = personal;
  }

  static start(
    { dataDirectory, contentDirectory, now = Date.now }: StudyOptions, start: (file: string, now: () => number, contentFile: string) => PersonalStore,
  ): Study {
    if (dataDirectory.trim() === "") throw new StorageError("cannot-open", "dataDirectory is empty: write the folder where the databases live.");
    const contentFile = join(dataDirectory, "content.db");
    const personal = start(join(dataDirectory, "personal.db"), now, contentFile);
    try {
      return new Study(ContentStore.open(contentFile, contentDirectory), personal);
    } catch (error) {
      personal.close();
      throw error;
    }
  }

  /** What is recorded about everything that a program covers, or undefined if the content does not have the program. */
  progressOf(program: string): ProgramProgress | undefined {
    return this.#snapshot(() => this.#progressOf(program, this.#carryOver().states));
  }

  /** What `progressOf` gives, with how each session goes, the texts and the times when each activity was begun again. */
  studyOf(program: string): ProgramStudy | undefined {
    return this.#snapshot(() => {
      const old = this.#carryOver();
      const progress = this.#progressOf(program, old.states);
      if (progress === undefined) return undefined;
      const owners = this.content.scopeOf(program).filter((reference) => /^(?:activity|evaluation):/.test(reference));
      const restarts = this.#restarts();
      return {
        ...progress, seq: this.#personal.history({ limit: 1 })[0]?.seq ?? 0,
        activities: progress.activities.map((activity) => ({ ...activity, restartedAt: restarts.get(activity.reference) ?? null })),
        sessions: this.#sessionsIn(owners, old.sessions), writings: this.#writingsIn(owners),
      };
    });
  }

  /** What is recorded for old identifiers and needs a decision of the learner. */
  suggestions(): readonly Suggestion[] {
    return this.#snapshot(() => {
      const { states, sessions } = this.#carryOver();
      // About a detail that was taken away there is nothing to decide.
      const details = sessions.flatMap(({ suggestions }) => suggestions).filter(({ value }) => value !== null);
      return [...states.suggestions, ...details, ...this.#textSuggestions()];
    });
  }

  /**
   * What the learner wrote about an `activity:` or an `evaluation:` and what they ask, or about old identifiers that became
   * them, in the order in which it was first written.
   */
  writings(owner: string): Writing[] {
    return this.#snapshot(() => (this.content.isDefined(owner) ? this.#writingsIn([owner]) : []));
  }

  /** Stores a `ChangeRequest`. Anything else is refused. */
  record(request: unknown): RecordResult {
    const parsed = changeRequest.safeParse(request);
    return parsed.success ? this.#personal.record(parsed.data, (change) => this.content.snapshot(() => this.#admit(change))) : invalid(parsed.error);
  }

  /** Undoes a change with an `UndoRequest`. Anything else is refused. */
  undo(request: unknown): RecordResult {
    const parsed = undoRequest.safeParse(request);
    return parsed.success ? this.#personal.undo(parsed.data) : invalid(parsed.error);
  }

  history(query?: HistoryQuery): JournalEntry[] {
    return this.#personal.history(query);
  }

  close(): void {
    this.content.close();
    this.#personal.close();
  }

  #snapshot<T>(work: () => T): T {
    return this.content.snapshot(() => this.#personal.snapshot(work));
  }

  #sessionsIn(owners: readonly string[], old: CarriedOver["sessions"]): SessionDetailShown[] {
    const current = this.#withWhatIsAsked(owners);
    const recorded = this.#personal.references().filter((reference) => current.has(reference));
    return sessionDetails.flatMap((detail, index) => {
      const own = this.#personal.sessionsOf(recorded, detail).map((record): Carried<SessionState> => ({ record, from: [] }));
      const shown = new Map([...(old[index]?.carried ?? []), ...own.map((each) => [each.record.state.reference, each] as const)]);
      return [...shown].flatMap(([reference, { record: { state, occurredAt }, from }]) =>
        (state.value === null || !current.has(reference) ? [] : [{ ...state, reference, occurredAt, carriedFrom: from }]));
    });
  }

  #withWhatIsAsked(owners: readonly string[]): ReadonlySet<string> {
    return new Set(owners.flatMap((owner) => [owner, ...this.content.askedIn(owner)]));
  }

  #writingsIn(owners: readonly string[]): Writing[] {
    const current = this.#withWhatIsAsked(owners);
    const written = this.#personal.referencesWithTexts();
    const old = this.content.undefinedAmong(written);
    const texts = this.#personal.writingsOf([...written.filter((reference) => current.has(reference)), ...old]);
    const placesOf = this.#followerOf(old);
    return texts.flatMap((text) => placesOf(text).filter((place) => current.has(place))
      .map((shownAt) => ({ ...text.state, shownAt, occurredAt: text.occurredAt })));
  }

  /** The last time that each activity was begun again, or an old one whose texts it shows. */
  #restarts(): ReadonlyMap<string, number> {
    const restarts = this.#personal.restarts();
    const placesOf = this.#followerOf(this.content.undefinedAmong(restarts.map(({ state }) => state.reference)));
    const last = new Map<string, number>();
    for (const restart of restarts) {
      for (const place of placesOf(restart)) last.set(place, Math.max(restart.occurredAt, last.get(place) ?? 0));
    }
    return last;
  }

  /** Tells where something is shown today, when only these identifiers are old. */
  #followerOf(old: readonly string[]): (text: { state: { reference: string }; firstSource: number }) => readonly string[] {
    if (old.length === 0) return ({ state }) => [state.reference];
    const decisions = new Decisions(this.#personal.decisions());
    const lineage = this.content.lineage();
    return (text) => (lineage.isInUse(text.state.reference) ? [text.state.reference] : followText(text, decisions, lineage).shown);
  }

  #progressOf(program: string, { carried }: CarryOver<StudyState>): ProgramProgress | undefined {
    if (!this.content.isDefined(`program:${program}`)) return undefined;
    const scope = this.content.scopeOf(program);
    const own = new Map(this.#personal.statesOf(scope).map(({ state }) => [state.reference, state]));
    const list = <Value>(kind: RegExp, valueOf: (state: StudyState) => Value | null): Progress<Value>[] =>
      scope.filter((reference) => kind.test(reference)).map((reference) => {
        const recorded = own.get(reference);
        const old = recorded === undefined ? carried.get(reference) : undefined;
        const state = recorded ?? old?.record.state;
        return { reference, value: state === undefined ? null : valueOf(state), carriedFrom: old?.from ?? [] };
      });
    return {
      activities: list(/^activity:/, (state) => (state.field === "activity" ? state.value : null)),
      parts: withoutEmptyEditions(list(/^(?:part|edition):/, (state) => (state.field === "reading" ? state.value : null))),
      concepts: list(/^concept:/, (state) => (state.field === "understanding" ? state.value : null)),
    };
  }

  #carryOver(): CarriedOver {
    const old = this.content.undefinedAmong(this.#personal.references());
    if (old.length === 0) return { states: { carried: new Map(), suggestions: [] }, sessions: [] };
    const following = { decisions: new Decisions(this.#personal.decisions()), lineage: this.content.lineage() };
    const follow = <State extends StudyState | SessionState>(recordsOf: RecordsOf<State>) => carryOver({ ...following, old: recordsOf(old), recordsOf });
    return {
      states: follow((references) => this.#personal.statesOf(references)),
      sessions: sessionDetails.map((detail) => follow((references) => this.#personal.sessionsOf(references, detail))),
    };
  }

  /** How to read each thing that a decision about an old identifier settles, apart from the texts. */
  #records(): RecordsOf<StudyState | SessionState>[] {
    return [
      (references) => this.#personal.statesOf(references),
      ...sessionDetails.map((detail) => (references: readonly string[]) => this.#personal.sessionsOf(references, detail)),
    ];
  }

  #textSuggestions(): Suggestion[] {
    const old = this.content.undefinedAmong(this.#personal.referencesWithTexts());
    if (old.length === 0) return [];
    const lineage = this.content.lineage();
    const decisions = new Decisions(this.#personal.decisions());
    return this.#personal.writingsOf(old).flatMap((text) => followText(text, decisions, lineage).suggestions);
  }

  /** A change may be about an old identifier, because another device may have made it before the content changed. */
  #admit(change: ChangeRequest): Refusal | Admission {
    const { reference } = change;
    if (!this.content.isAvailable()) {
      const message = `There is no valid content, so nothing says what the ${describeReference(reference)} is. Correct the content files and refresh.`;
      return { code: "content-unavailable", message };
    }
    const lineage = this.content.lineage();
    const refusal = this.#refuse(change, lineage);
    if (refusal !== undefined) return refusal;
    // With other content in view, or without saying which, nothing shows that the learner knew what leads here today.
    const titles = this.content.titlesOf(referencesIn(change));
    if (change.contentFingerprint !== this.content.fingerprint()) return { settles: [], titles };
    const subject = change.field === "succession" ? change.successor : reference;
    const ancestors = subject === null ? [] : lineage.ancestorsOf(subject);
    const before: readonly Recorded<StudyState | SessionState>[] = change.field === "session" ? this.#personal.sessionsOf(ancestors, change.detail)
      : change.field === "succession" ? this.#records().flatMap((recordsOf) => recordsOf(ancestors)) : this.#personal.statesOf(ancestors);
    return { settles: [...new Set(before.map(({ state }) => state.reference))], titles };
  }

  #refuse(change: ChangeRequest, lineage: Lineage): Refusal | undefined {
    if (change.field === "succession") return this.#refuseDecision(change, lineage);
    const original = change.field === "writing" ? this.#personal.referenceOfWriting(change.writing) : undefined;
    if (original !== undefined && original !== change.reference) {
      const message = `That text was written about the ${describeReference(original)}. To edit it, send that reference. For another text, give it a new identifier.`;
      return { code: "writing-id-reused", message };
    }
    // What was written can always be edited and deleted, even if nothing says any more what it was about.
    const stored = change.field === "writing" ? this.#personal.writing(change.reference, change.writing) : undefined;
    if (change.field === "writing" && change.value === null && stored === undefined) {
      return { code: "nothing-recorded", message: `The ${describeReference(change.reference)} does not have that text, so there is nothing to delete.` };
    }
    const kept = new Set(stored === undefined ? [] : [stored.reference, stored.value.place?.where]);
    return referencesIn(change).filter((reference) => !kept.has(reference))
      .map((reference) => refuseReference(reference, lineage)).find((refusal) => refusal !== undefined);
  }

  /** Refuses a decision that does not match the ledger, and an acceptance that would have no effect. */
  #refuseDecision({ reference, successor, value }: Decision, lineage: Lineage): Refusal | undefined {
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
    const texts = this.#personal.writingsOf([reference]);
    const kinds = this.#records().filter((recordsOf) => recordsOf([reference]).some(({ state }) => state.value !== null));
    if (kinds.length === 0 && texts.length === 0) {
      return { code: "nothing-recorded", message: `Nothing is recorded about the ${name} itself, so there is nothing to decide.` };
    }
    if (successor === null || value.decision === "declined") return undefined;
    // Without what was decided for this same successor, which this decision replaces.
    const others = new Decisions(this.#personal.decisions().filter(({ state }) => state.successor !== successor));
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
    const decisions = new Decisions(this.#personal.decisions());
    if (open.some((recordsOf) => arrivesAt(successor, reference, { old: recordsOf(ancestors), decisions, lineage }))) return undefined;
    const message = `What is recorded for the ${name} does not reach the ${describeReference(successor)}: on the way, something was recorded later or it was ` +
      "declined. Record the value you want for the new one.";
    return { code: "superseded", message };
  }
}

type RecordsOf<State> = (references: readonly string[]) => readonly Recorded<State>[];

export interface CreateOptions extends StudyOptions {
  /** Confirms that a database that seems to have existed is lost, and that the learner begins again without it. */
  startOver?: boolean;
}

/** Creates the personal database and opens it. Only for the first run: it fails if there is one, or signs that there was. */
export function createStudy({ startOver = false, ...options }: CreateOptions): Study {
  const signs = leftByRestore(options.dataDirectory);
  return orExplainRestore(options.dataDirectory, () =>
    Study.start(options, (file, now, contentFile) => PersonalStore.create(file, now, [contentFile, mainFolder(file), ...signs], startOver)));
}

/** Fails if the personal database is missing or empty, instead of starting again without what was recorded. */
export function openStudy(options: StudyOptions): Study {
  return orExplainRestore(options.dataDirectory, () => Study.start(options, PersonalStore.open));
}

/** An edition stands for its parts only when there are none to show. */
function withoutEmptyEditions<Value>(items: readonly Progress<Value>[]): Progress<Value>[] {
  const withParts = new Set(items.flatMap(({ reference }) => /^part:(.+)\/[^/]+$/.exec(reference)?.slice(1) ?? []));
  return items.filter(({ reference, value }) => value !== null || !withParts.has(reference.replace(/^edition:/, "")));
}

/** What a change speaks of. */
function referencesIn(change: ChangeRequest): string[] {
  if (change.field === "succession") return change.successor === null ? [change.reference] : [change.reference, change.successor];
  const place = change.field === "writing" ? change.value?.place : change.field === "session" && change.detail === "place" ? change.value : undefined;
  return place == null ? [change.reference] : [change.reference, place.where];
}

function refuseReference(reference: string, lineage: Lineage): Refusal | undefined {
  if (lineage.isInUse(reference) || lineage.resolve(reference) !== undefined) return undefined;
  return { code: "unknown-reference", message: `Neither the content nor its ledger of changes have the ${describeReference(reference)}.` };
}

function invalid(error: z.ZodError): RecordResult {
  const issues = error.issues.map(({ path, message }) => (path.length === 0 ? message : `${path.join(".")}: ${message}`));
  return { ok: false, refusal: { code: "invalid-request", message: issues.join("; ") } };
}
