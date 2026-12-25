import { join } from "node:path";
import type { z } from "zod";
import { admit } from "./admission.ts";
import { carryOver, Decisions, type Carried, type CarryOver, type Suggestion, type Undecided } from "./carry-over.ts";
import { mainFolder } from "./copies.ts";
import { askerOf, isAsked, nameIn } from "./journal-rows.ts";
import { ContentStore } from "./content-store.ts";
import { conversationOf, listConversations } from "./conversations.ts";
import { PersonalStore, type HistoryQuery, type RecordResult } from "./personal-store.ts";
import type { Conversation, ConversationsPage, ConversationsQuery, ProgramSummary, TextsQuery } from "./protocol.ts";
import { leftByRestore, orExplainRestore } from "./restore.ts";
import { StorageError } from "./storage.ts";
import { summaryOf } from "./summary.ts";
import { followerOfTexts, followText } from "./text-carry.ts";
import { listTexts, openDoubtsIn, type TextPage } from "./text-list.ts";
import {
  changeRequest, judgedDetails, undoRequest,
  type ActivityValue, type ChangeRequest, type JournalEntry, type MessageRequest, type ProblemValue, type ReadingValue, type Recorded, type SessionState, type StudyState,
  type RecordedWriting, type UnderstandingValue, type VersionOfText, type Wording, type WritingState,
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
  /** Those that close its phases and those of its activities. */
  problems: readonly Progress<ProblemValue>[];
}

/** All that is recorded about a program and what it asks. */
export interface ProgramStudy extends ProgramProgress {
  /** The last change that it has, or 0. */
  seq: number;
  /** `restartedAt` is when it was begun again for the last time. */
  activities: readonly (Progress<ActivityValue> & { restartedAt: number | null })[];
  problems: readonly (Progress<ProblemValue> & { restartedAt: number | null })[];
  sessions: readonly SessionDetailShown[];
  writings: readonly Writing[];
  /** The texts about something that its activities no longer have, until the learner decides about them. */
  unplaced: readonly UnplacedWriting[];
}

export type UnplacedWriting = Undecided<WritingState> & VersionOfText & Made & Asked & {
  /** The activities, evaluations, problems and phases of the program in which to show it, or the program. */
  owners: readonly string[];
  /** What it was about, as it was called when it was written. */
  title: string | null;
}

/** A detail of a session that has a value. */
export type SessionDetailShown = SessionState & Pick<Progress<unknown>, "carriedFrom"> & Made;

/** What is recorded for old identifiers. Each detail of the sessions is followed apart. */
interface CarriedOver {
  states: CarryOver<StudyState>;
  sessions: readonly CarryOver<SessionState>[];
}

/** A text of the learner. `reference` is what it was written about, which can be an old identifier of `shownAt`. */
export type Writing = WritingState & VersionOfText & Made & Asked & { shownAt: string };

type Made = Pick<Recorded<unknown>, "occurredAt" | "utcOffset">;
interface Asked {
  /** What the question said while the text was written, when it is not what it says now, the oldest first. */
  askedAs: readonly Wording[];
}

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
    return this.#snapshot(() => (this.content.isDefined(`program:${program}`) ? this.#progressIn(this.content.scopeOf(program), this.#carryOver().states) : undefined));
  }

  /**
   * What `progressOf` gives, with how each session goes, the texts and the times when each activity was begun again. It also has what no
   * program covers any more, because what the learner did with it is still theirs.
   */
  studyOf(program: string): ProgramStudy | undefined {
    return this.#snapshot(() => {
      const old = this.#carryOver();
      if (!this.content.isDefined(`program:${program}`)) return undefined;
      const outside = this.content.outsidePrograms();
      const [progress, left] = [this.#progressIn(this.content.scopeOf(program), old.states), this.#progressIn(outside, old.states)];
      const isRecorded = ({ value }: Progress<unknown>): boolean => value !== null;
      const owners = [...this.content.ownersIn(program), ...outside.filter((reference) => !/^(?:edition|part):/.test(reference))];
      const restarts = this.#restarts();
      const withRestart = <Value>(items: readonly Progress<Value>[]) => items.map((item) => ({ ...item, restartedAt: restarts.get(item.reference) ?? null }));
      return {
        ...progress, seq: this.#lastSeq(), parts: [...progress.parts, ...left.parts.filter(isRecorded)],
        activities: withRestart([...progress.activities, ...left.activities.filter(isRecorded)]), problems: withRestart([...progress.problems, ...left.problems.filter(isRecorded)]),
        sessions: [...this.#sessionsIn(owners, old.sessions), ...this.#openedIn(owners, restarts)], writings: this.#writingsIn(owners), unplaced: this.#unplacedIn(owners),
      };
    });
  }

  /** The texts of a program or of all, by pages and with where each was written. Undefined if the content does not have the program. */
  texts(query: TextsQuery): TextPage | undefined {
    return this.#snapshot(() => {
      if (query.program !== undefined && !this.content.isDefined(`program:${query.program}`)) return undefined;
      return listTexts(query, this.content, this.#personal);
    });
  }

  /** What was done of each program, with the detail of what was done since a moment. */
  summary(since: number): { seq: number; programs: readonly ProgramSummary[] } {
    return this.#snapshot(() => {
      const { states, sessions } = this.#carryOver();
      const restarts = this.#restarts();
      const openDoubts = openDoubtsIn(this.content, this.#personal);
      const programs = this.content.programs().map((program) => {
        const scope = this.content.scopeOf(program.id);
        const recordOf = this.#recordsIn(scope, states);
        const details = this.#sessionsIn(scope.filter((reference) => reference.startsWith("exercise:")), sessions);
        const outcomes = new Map(details.flatMap(({ detail, reference, value, occurredAt }) =>
          (detail === "outcome" && value !== null && occurredAt > (restarts.get(reference) ?? 0) ? [[reference, value.outcome] as const] : [])));
        return summaryOf(program, {
          scope, since, openDoubts: openDoubts(program.id), activityOf: (id) => this.content.activity(id),
          recordOf: (reference) => recordOf(reference)?.record, outcomeOf: (problem) => outcomes.get(problem) ?? null,
        });
      });
      return { seq: this.#lastSeq(), programs };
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
   * What the learner wrote about something that has texts, such as an `activity:` or a `program:`, and what it asks, or about old identifiers
   * that became them, in the order in which it was first written.
   */
  writings(owner: string): Writing[] {
    return this.#snapshot(() => (this.content.isDefined(owner) ? this.#writingsIn([owner]) : []));
  }

  /** Stores a `ChangeRequest`. Anything else is refused. */
  record(request: unknown): RecordResult {
    const parsed = changeRequest.safeParse(request);
    return parsed.success ? this.#record(parsed.data) : invalid(parsed.error);
  }

  /** Adds what was said in a conversation with the tutor. No client can: `record` refuses it. */
  addMessage(message: MessageRequest): RecordResult {
    return this.#record(message);
  }

  /** The conversations, by pages. Undefined if the content does not have the program that is asked for. */
  conversations(query: ConversationsQuery): ConversationsPage | undefined {
    return this.#snapshot(() => {
      if (query.program !== undefined && !this.content.isDefined(`program:${query.program}`)) return undefined;
      return listConversations(query, this.content, this.#personal);
    });
  }

  /** Undefined when there is no such one, or it was deleted. */
  conversation(id: string): Conversation | undefined {
    return this.#snapshot(() => conversationOf(id, this.content, this.#personal));
  }

  isDeleted(conversation: string): boolean {
    return this.#personal.messagesOf(conversation) === undefined;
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

  #record(request: ChangeRequest | MessageRequest): RecordResult {
    return this.#personal.record(request, (change) => this.content.snapshot(() => admit(change, this.content, this.#personal)));
  }

  #snapshot<T>(work: () => T): T {
    return this.content.snapshot(() => this.#personal.snapshot(work));
  }

  #lastSeq(): number {
    return this.#personal.history({ limit: 1 })[0]?.seq ?? 0;
  }

  #sessionsIn(owners: readonly string[], old: CarriedOver["sessions"]): SessionDetailShown[] {
    const current = this.#withWhatIsAsked(owners);
    const recorded = this.#personal.references().filter((reference) => current.has(reference));
    return judgedDetails.flatMap((detail, index) => {
      const own = this.#personal.sessionsOf(recorded, detail).map((record): Carried<SessionState> => ({ record, from: [] }));
      const shown = new Map([...(old[index]?.carried ?? []), ...own.map((each) => [each.record.state.reference, each] as const)]);
      return [...shown].flatMap(([reference, { record: { state, occurredAt, utcOffset }, from }]) =>
        (state.value === null || !current.has(reference) ? [] : [{ ...state, reference, occurredAt, utcOffset, carriedFrom: from }]));
    });
  }

  /** When each answer and each hint was first opened. They go where the texts go, and are never a suggestion. */
  #openedIn(owners: readonly string[], restarts: ReadonlyMap<string, number>): SessionDetailShown[] {
    const openings = this.#personal.openings();
    if (openings.length === 0) return [];
    const current = this.#withWhatIsAsked(owners);
    const placesOf = this.#followerOf(this.content.undefinedAmong([...new Set(openings.map(({ state }) => state.reference))]));
    const arrived = openings.flatMap((opening) => placesOf({ state: opening.state, firstSource: opening.source }).map((place) => ({ place, opening })));
    const restartOf = this.#restartOfAsker(owners, restarts);
    const lineage = this.content.lineage();
    const groups = Map.groupBy(arrived.filter(({ place }) => current.has(place)), ({ place, opening: { state } }) => `${state.detail} ${place}`);
    return [...groups.values()].flatMap((found) => {
      const takenAway = found.filter(({ opening: { state } }) => state.value === null).map(({ opening: { state } }) => state.reference);
      // Taking it away also hides what came to that identifier from older ones, wherever it is shown now.
      const hidden = new Set(takenAway.flatMap((reference) => lineage.ancestorsOf(reference)));
      const seen = found.filter(({ opening: { state } }) => state.value !== null && !hidden.has(state.reference));
      // Each hint is apart. An answer is only one.
      return [...Map.groupBy(seen, ({ opening: { state } }) => JSON.stringify(state.value)).values()].flatMap((same): SessionDetailShown[] => {
        const first = same.find(({ place, opening }) => opening.occurredAt > restartOf(place)) ?? same[0];
        if (first === undefined) return [];
        const { place, opening: { state, occurredAt, utcOffset } } = first;
        return [{ ...state, reference: place, occurredAt, utcOffset, carriedFrom: state.reference === place ? [] : [state.reference] }];
      });
    });
  }

  /** When the activity that asks something, or a problem, was begun again. An evaluation begins again with the activities that have it. */
  #restartOfAsker(owners: readonly string[], restarts: ReadonlyMap<string, number>): (reference: string) => number {
    const all = new Map(restarts);
    for (const [activity, time] of restarts) {
      if (!owners.includes(activity)) continue;
      for (const id of this.content.activity(activity.replace("activity:", ""))?.evaluations ?? []) {
        all.set(`evaluation:${id}`, Math.max(time, all.get(`evaluation:${id}`) ?? 0));
      }
    }
    return (reference) => all.get(askerOf(reference) ?? reference) ?? 0;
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
    const wordingsOf = this.#wordingsOf(texts);
    const now = this.content.titlesOf([...current]);
    return texts.flatMap((text) => placesOf(text).filter((place) => current.has(place)).map((shownAt) => {
      const { state, occurredAt, utcOffset, changeId, apartFrom } = text;
      return { ...state, shownAt, occurredAt, utcOffset, changeId, apartFrom, askedAs: wordingsOf(text).filter(({ title }) => title !== now.get(shownAt)) };
    }));
  }

  /** Follows only the texts whose question ever said something else than now, which are few. */
  #wordingsOf(texts: readonly RecordedWriting[]): (text: RecordedWriting) => readonly Wording[] {
    const references = [...new Set(texts.map(({ state }) => state.reference).filter(isAsked))];
    const now = this.content.titlesOf(references);
    const reworded = new Set(this.#personal.titlesOf(references).filter(({ reference, title }) => now.get(reference) !== title).map(({ reference }) => reference));
    const found = this.#personal.wordingsOf(texts.filter(({ state }) => reworded.has(state.reference)).map(({ changeId }) => changeId));
    return ({ changeId }) => found.get(changeId) ?? [];
  }

  #unplacedIn(owners: readonly string[]): UnplacedWriting[] {
    const { old, follow } = followerOfTexts(this.content, this.#personal);
    if (old.length === 0) return [];
    const texts = this.#personal.writingsOf(old);
    const wordingsOf = this.#wordingsOf(texts);
    return texts.flatMap((text) => follow(text).waiting.flatMap(({ suggestion, homes: all }) => {
      const homes = all.filter((home) => owners.includes(home));
      const { occurredAt, utcOffset, changeId, apartFrom, titles, state: { reference } } = text;
      const last = titles.find((title) => title.reference === reference)?.title;
      return homes.length === 0 ? [] : [{
        ...suggestion, occurredAt, utcOffset, changeId, apartFrom, owners: homes, title: nameIn(titles, reference) ?? null,
        askedAs: wordingsOf(text).filter(({ title }) => title !== last),
      }];
    }));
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

  /** What each of these shows: its own record or, without one, that of the old identifiers that led to it. */
  #recordsIn(scope: readonly string[], { carried }: CarryOver<StudyState>): (reference: string) => Carried<StudyState> | undefined {
    const own = new Map(this.#personal.statesOf(scope).map((record) => [record.state.reference, { record, from: [] }]));
    return (reference) => own.get(reference) ?? carried.get(reference);
  }

  #progressIn(scope: readonly string[], old: CarryOver<StudyState>): ProgramProgress {
    const recordOf = this.#recordsIn(scope, old);
    const list = <Value>(kind: RegExp, valueOf: (state: StudyState) => Value | null): Progress<Value>[] =>
      scope.filter((reference) => kind.test(reference)).map((reference) => {
        const { record, from = [] } = recordOf(reference) ?? {};
        return { reference, value: record === undefined ? null : valueOf(record.state), carriedFrom: from };
      });
    return {
      activities: list(/^activity:/, (state) => (state.field === "activity" ? state.value : null)),
      parts: withoutEmptyEditions(list(/^(?:part|edition):/, (state) => (state.field === "reading" ? state.value : null))),
      concepts: list(/^concept:/, (state) => (state.field === "understanding" ? state.value : null)),
      problems: list(/^exercise:/, (state) => (state.field === "problem" ? state.value : null)),
    };
  }

  #carryOver(): CarriedOver {
    const old = this.content.undefinedAmong(this.#personal.references());
    if (old.length === 0) return { states: { carried: new Map(), suggestions: [] }, sessions: [] };
    const following = { decisions: new Decisions(this.#personal.decisions()), lineage: this.content.lineage() };
    const follow = <State extends StudyState | SessionState>(recordsOf: RecordsOf<State>) => carryOver({ ...following, old: recordsOf(old), recordsOf });
    return {
      states: follow((references) => this.#personal.statesOf(references)),
      sessions: judgedDetails.map((detail) => follow((references) => this.#personal.sessionsOf(references, detail))),
    };
  }

  #textSuggestions(): Suggestion[] {
    const { old, follow } = followerOfTexts(this.content, this.#personal);
    return this.#personal.writingsOf(old).flatMap((text) => follow(text).waiting.map(({ suggestion }) => suggestion));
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

function invalid(error: z.ZodError): RecordResult {
  const issues = error.issues.map(({ path, message }) => (path.length === 0 ? message : `${path.join(".")}: ${message}`));
  return { ok: false, refusal: { code: "invalid-request", message: issues.join("; ") } };
}
