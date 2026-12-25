import { existsSync, renameSync, statSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
import { z } from "zod";
import { copyBefore } from "./backup.ts";
import { howToRestore } from "./copies.ts";
import { digestOfChange, digestOfTitle } from "./journal-digest.ts";
import { CHANGES, changeRow, subjectOf, TITLED, titlesFrom, toEntry, type ChangeRow, type Key } from "./journal-rows.ts";
import { checkCurrentValues, orNewer } from "./newer-values.ts";
import { APPLICATION_ID, MIGRATIONS } from "./personal-schema.ts";
import { Database, migrate, StorageError, type Decode } from "./storage.ts";
import {
  conversationState, decision, sessionState, studyState, writingState, writingValue,
  type ChangeRequest, type ConversationState, type Decision, type JournalEntry, type MessageRequest, type Recorded, type RecordedWriting, type SessionDetail, type SessionState, type StudyState, type UndoRequest, type WritingState,
  type Title, type Wording, type WritingValue,
} from "./study-state.ts";

export type RefusalCode =
  | "invalid-request"
  | "unknown-reference"
  | "unknown-successor"
  | "nothing-recorded"
  | "superseded"
  | "already-recorded"
  | "content-unavailable"
  | "implausible-time"
  | "unknown-change"
  | "changed-later"
  | "change-id-reused"
  | "writing-id-reused"
  | "unknown-conversation"
  | "not-undoable";

/** Why a change was not stored. */
export interface Refusal {
  code: RefusalCode;
  message: string;
}

export type RecordResult =
  /** `applied` is false when the same change was already stored: `change` is the one stored then. */
  | { ok: true; applied: boolean; change: JournalEntry }
  | { ok: false; refusal: Refusal };

export interface HistoryQuery {
  /** Only the changes of this typed reference. */
  reference?: string;
  /** Only changes with a lower `seq`, to ask for the next page. */
  before?: number;
  /** 100 when absent. */
  limit?: number;
}

/** What a new change settles besides its own value, what the things it speaks of were called, and whether the learner had that in view. */
export interface Admission {
  settles: readonly string[];
  titles: readonly Title[];
  isTitleSure: boolean;
}

export type Called = Pick<Admission, "titles" | "isTitleSure">;

const DAY_MS = 24 * 60 * 60 * 1000;
/** Enough for a clock that is set wrong by some hours. It bounds how far in the future a date can be, not how wrong it is. */
const MOST_AHEAD_MS = DAY_MS;
/** A device may be offline for a long time, but a clock that was reset says 1970 or the year it was made. */
const MOST_BEHIND_MS = 730 * DAY_MS;

/** When a text was written, and under which question. */
export interface TextTimes {
  /** Null when the study does not have its beginning. */
  begun: number | null;
  /** The last time that its words changed. Saving the same ones again does not count. */
  changed: number;
  /** What was asked all that time. Null when it changed meanwhile, or nobody knows what was in view. */
  asked: string | null;
}

/** An opening of an answer, or a null that takes away those before it. */
export type Opening = Recorded<SessionState> & Pick<Admission, "isTitleSure">;

/** A value and the change that set it. */
interface Sourced {
  value: string | null;
  source: number | null;
}

/** A change that can be stored. */
interface Preparation {
  key: Key;
  /** The `seq` of the change that it undoes. */
  undoes: number | null;
  /** Only in a text. */
  basedOn?: string | null;
  apartFrom?: string | null;
  next: Sourced | { value: string | null; source: "itself" };
  settles: readonly string[];
  titles: readonly Title[];
  isTitleSure: boolean;
}

/** When an activity or a problem was begun again for the last time. */
export interface Restart {
  state: { reference: string };
  /** The `seq` of the change that said it. */
  firstSource: number;
  occurredAt: number;
}

const stateRow = z.object({
  field: z.string(), reference: z.string(), item: z.string(), value: z.string().nullable(), source: z.int(), occurred_at: z.int(), utc_offset: z.int().nullable(), settles: z.string(), titled: z.string(),
});
const writingRow = stateRow.extend({ first_source: z.int(), change_id: z.string(), apart_from: z.string().nullable() });
const settlesSchema = z.array(z.string());
const restartRow = z.object({ reference: z.string(), seq: z.int(), occurred_at: z.int() });
const titleRow = z.object({ reference: z.string(), title: z.string() });
const titledRow = z.object({ titled: z.string(), knows_titles: z.int() });
const wordingRow = z.object({ text: z.string(), title: z.string(), knows_titles: z.int(), occurred_at: z.int(), utc_offset: z.int().nullable() });
const textTimeRow = z.object({ text: z.string(), words: z.string().nullable(), based_on: z.string().nullable(), occurred_at: z.int(), asked: z.string().nullable() });
const lastRow = z.object({ seq: z.int(), digest: z.string() });
const sourcedRow = z.object({ value: z.string().nullable(), source: z.int() });
const STATES =
  "SELECT state.field, state.reference, state.item, state.value, state.source, change.occurred_at, change.utc_offset, change.settles, change.change_id, " +
  `${TITLED} ` +
  "FROM current_state AS state JOIN change ON change.seq = state.source";

/** Rows of current_state that hold a state, not a text, a decision or how a session goes. */
const IS_STATE = "state.field IN ('activity', 'reading', 'understanding', 'problem')";
const IS_TEXT = "state.field = 'writing' AND state.value IS NOT NULL";

/**
 * From the current value of each activity and problem, back through the values that it took the place of, until one that says that it was
 * begun again. What was undone is not on that way.
 */
const RESTARTS = `
  WITH RECURSIVE version (seq) AS (
    SELECT source FROM current_state WHERE field IN ('activity', 'problem')
    UNION ALL
    SELECT change.old_source FROM version JOIN change USING (seq) WHERE change.old_source IS NOT NULL AND change.new_value ->> 'status' <> 'pending'
  ) SELECT change.reference, change.seq, change.occurred_at FROM version JOIN change USING (seq) WHERE change.new_value ->> 'status' = 'pending'
`;

/**
 * Every time that an answer or a hint was opened, followed back like the restarts until it was taken away, if it was. That null is here too: what
 * came before it does not count, and any other row of that reference is from after it.
 */
const OPENINGS = `
  WITH RECURSIVE version (seq) AS (
    SELECT source FROM current_state WHERE field = 'session' AND item IN ('answer', 'hint')
    UNION ALL
    SELECT change.old_source FROM version JOIN change USING (seq) WHERE change.old_source IS NOT NULL AND change.new_value IS NOT NULL
  )
  SELECT change.field, change.reference, change.item, change.new_value AS value, change.seq AS source, change.occurred_at, change.utc_offset,
    change.settles, change.knows_titles, ${TITLED}
  FROM version JOIN change USING (seq)
  ORDER BY change.occurred_at, change.seq
`;

/**
 * The changes that made each text what it is. What is written after deleting a text is a new beginning, unless they are asked for from
 * before that too.
 */
const textVersions = (isPastDeletions: boolean) => `
  WITH RECURSIVE version (text, change_id) AS (
    SELECT value, value FROM json_each(?)
    UNION
    SELECT version.text, before.change_id FROM version JOIN change USING (change_id)
    -- An undo goes on from the change that it brought back.
    JOIN change AS before ON before.field = 'writing' AND before.reference = change.reference AND before.seq = CASE
      WHEN change.undoes IS NOT NULL THEN change.new_source
      WHEN change.based_on IS NOT NULL THEN (SELECT base.seq FROM change AS base WHERE base.change_id = change.based_on)
      ${isPastDeletions ? "ELSE change.old_source" : ""} -- Who writes after a deletion has nothing in view to say.
    END
    ${isPastDeletions ? "" : "WHERE change.new_value IS NOT NULL"}
  )
`;
const WORDINGS = `${textVersions(false)}
  SELECT version.text, title.title, change.knows_titles, change.occurred_at, change.utc_offset
  FROM version JOIN change USING (change_id) JOIN json_each(change.titles) AS named
  JOIN title ON title.digest = named.value AND title.reference = change.reference
  WHERE change.new_value IS NOT NULL AND change.undoes IS NULL ORDER BY change.seq
`;
const TEXT_TIMES = `${textVersions(true)}
  SELECT version.text, change.new_value ->> 'text' AS words, change.based_on, change.occurred_at, (
    SELECT title.title FROM json_each(change.titles) AS named JOIN title ON title.digest = named.value
    WHERE title.reference = change.reference AND change.knows_titles = 1
  ) AS asked
  FROM version JOIN change USING (change_id)
  ORDER BY change.occurred_at, change.seq
`;

/** The personal state of the learner and the journal of its changes. It knows nothing about the content. */
export class PersonalStore {
  readonly #database: Database;
  readonly #now: () => number;

  private constructor(database: Database, now: () => number) {
    this.#database = database;
    this.#now = now;
  }

  /**
   * The first run. It never replaces something that is already there. `companions` are files that appear only after a first
   * run: one of them, or a journal, without a database means that it was lost, unless `startOver` says that it is known.
   */
  static create(file: string, now: () => number, companions: readonly string[], startOver: boolean): PersonalStore {
    const refuseIfAny = (traces: readonly string[]) => {
      const found = traces.filter((trace) => existsSync(trace));
      if (found.length === 0 || startOver) return;
      throw new StorageError(
        "lost-database",
        `${file} has nothing, but it seems that it existed, because this is still there: ${found.join(", ")}. Restore a backup, and keep those ` +
          "files until then. To begin again without what was recorded, confirm it with startOver.",
      );
    };
    if (isMissingOrEmpty(file)) {
      const journal = `${file}-journal`;
      refuseIfAny([...companions, journal]);
      // SQLite would delete it when it opens an empty database, and it could help to recover the old one.
      if (existsSync(journal)) renameSync(journal, `${journal}.kept-${now()}`);
    }
    return PersonalStore.#start(file, now, (database) => {
      if (!database.isEmpty()) throw new StorageError("already-exists", `${file} already exists. Open it instead of creating it.`);
      refuseIfAny(companions);
    });
  }

  static open(file: string, now: () => number): PersonalStore {
    const missing = (what: string) => new StorageError(
      "missing-database", `${file} ${what}. If you had recorded something, restore a backup. Create it only the first time.`,
    );
    if (!existsSync(file)) throw missing("does not exist");
    // Before SQLite opens it, because it would delete a journal that could help to recover it.
    if (isMissingOrEmpty(file)) throw missing("is empty");
    return PersonalStore.#start(file, now, (database) => {
      if (database.isEmpty()) throw missing("has no tables");
    });
  }

  static #start(file: string, now: () => number, check: (database: Database) => void): PersonalStore {
    const database = Database.open(file, howToRestore(file));
    try {
      database.checkApplication(APPLICATION_ID);
      check(database);
      migrate(database, MIGRATIONS, APPLICATION_ID, () => copyBefore(database, MIGRATIONS.length, now()));
      checkCurrentValues(database);
      return new PersonalStore(database, now);
    } catch (error) {
      database.close();
      throw error;
    }
  }

  /** `admit` judges a change that was not stored yet. */
  record(request: ChangeRequest | MessageRequest, admit: (request: ChangeRequest | MessageRequest) => Refusal | Admission): RecordResult {
    const { changeId, deviceId, occurredAt, utcOffset = null, contentFingerprint = null, value, ...subject } = request;
    const text = value === null ? null : JSON.stringify(value);
    const newValue: unknown = text === null ? null : JSON.parse(text);
    return this.#once(request, { changeId, deviceId, occurredAt, utcOffset, contentFingerprint, undoes: null, ...subject, newValue }, () => {
      const admission = admit(request);
      if ("code" in admission) return admission;
      const change = { undoes: null, next: { value: text, source: "itself" as const }, ...admission };
      if (request.field !== "writing") {
        const basedOn = request.field === "conversation" && "basedOn" in request ? request.basedOn : null;
        const refusal = basedOn === null || request.field !== "conversation" ? undefined : this.#refuseDeletion(request, basedOn);
        return refusal ?? { key: { field: request.field, reference: request.reference, item: itemOf(request) }, basedOn, ...change };
      }
      const item = this.#versionFor(request);
      if (typeof item !== "string") return item;
      const apartFrom = item === request.writing ? null : request.writing;
      return { key: { field: "writing", reference: request.reference, item }, basedOn: request.basedOn, apartFrom, ...change };
    });
  }

  /**
   * In which text a change goes, so that nothing that the learner did not have in view is lost, and everything ends the same whatever
   * arrives first. Another version gets the identifier of its first change, which is always the same when it is sent again.
   */
  #versionFor({ changeId, reference, writing, basedOn, value }: Extract<ChangeRequest, { field: "writing" }>): string | Refusal {
    const seen = basedOn === null ? undefined : this.#change(basedOn);
    // The client may not know yet that its last change was kept in another version. Then this one goes after it.
    const follows = seen?.field === "writing" && seen.reference === reference && (seen.item === writing || this.#apartFrom(seen.item) === writing);
    const item = follows ? seen.item : writing;
    const current = this.#current({ field: "writing", reference, item });
    if (value === null && current.value === null) return { code: "nothing-recorded", message: "That text is not there, so there is nothing to delete." };
    if (current.value === null || (follows && current.source === seen.new_source)) return item;
    return value !== null ? changeId : {
      code: "changed-later", message: "That text changed after what was in view, so it was not deleted. Look at it again, and delete it if you still want to.",
    };
  }

  /** A conversation is deleted whole, and only if the person had all of it in view. */
  #refuseDeletion({ conversation, reference }: Pick<MessageRequest, "conversation" | "reference">, seen: string): Refusal | undefined {
    const messages = this.messagesOf(conversation);
    if (messages === undefined) return { code: "nothing-recorded", message: "That conversation was already deleted." };
    // In one place only, so that there is one deletion to undo.
    if (messages[0]?.state.reference !== reference) return { code: "unknown-conversation", message: "There is no such conversation that began there." };
    if (messages.at(-1)?.state.message === seen) return undefined;
    return { code: "changed-later", message: "That conversation went on after what was in view, so it was not deleted. Look at it again, and delete it if you still want to." };
  }

  /** A change can be undone while the value it left is still the current one. */
  undo(request: UndoRequest): RecordResult {
    return this.#once(request, { ...request, contentFingerprint: request.contentFingerprint ?? null, utcOffset: request.utcOffset ?? null }, () => {
      const target = this.#change(request.undoes);
      if (target === undefined) return { code: "unknown-change", message: `There is no change ${request.undoes} to undo.` };
      if (target.field === "conversation" && target.item.includes("/")) {
        return { code: "not-undoable", message: "What was said in a conversation cannot be undone. The whole conversation can be deleted." };
      }
      if (this.#current(target).source !== target.new_source) {
        return {
          code: "changed-later",
          message: `The change ${request.undoes} was already undone, or the same thing changed again later. Undo the later change first, or record the value you want.`,
        };
      }
      return { key: target, undoes: target.seq, next: { value: target.old_value, source: target.old_source }, settles: [], ...calledBy(target) };
    });
  }

  /** What is recorded about these typed references. */
  statesOf(references: readonly string[]): Recorded<StudyState>[] {
    return this.#all(
      decodeState((state) => studyState.parse(state)),
      `${STATES} WHERE ${IS_STATE} AND state.reference IN (SELECT value FROM json_each(?)) ORDER BY state.field, state.reference`,
      JSON.stringify(references),
    );
  }

  /** What is recorded about one detail of the sessions of these activities and what they ask. */
  sessionsOf(references: readonly string[], detail: SessionDetail): Recorded<SessionState>[] {
    return this.#all(
      decodeState((state) => sessionState.parse(state)),
      `${STATES} WHERE state.field = 'session' AND state.item = ? AND state.reference IN (SELECT value FROM json_each(?)) ORDER BY state.reference`,
      detail, JSON.stringify(references),
    );
  }

  /** The typed references that have a state or something of a session recorded. */
  references(): string[] {
    return this.#all(
      (row) => z.string().parse(row["reference"]),
      `SELECT DISTINCT state.reference FROM current_state AS state WHERE ${IS_STATE} OR state.field = 'session'`,
    );
  }

  /** The texts about these typed references, in the order in which each was first written. */
  writingsOf(references: readonly string[]): RecordedWriting[] {
    return this.#texts("state.reference IN (SELECT value FROM json_each(?))", JSON.stringify(references));
  }

  /** All the texts, or only those of a kind, or the doubts that are not solved, in that same order. */
  texts({ kind, isOpen }: { kind?: WritingValue["kind"] | undefined; isOpen: boolean }): RecordedWriting[] {
    // A doubt says whether it is solved, and nothing else does.
    const open = isOpen ? "state.value ->> 'resolved' = 0" : "true";
    return kind === undefined ? this.#texts(open) : this.#texts(`${open} AND state.value ->> 'kind' = ?`, kind);
  }

  #texts(which: string, ...values: readonly string[]): RecordedWriting[] {
    const decode = decodeState((state) => writingState.parse(state));
    return this.#all(
      (row) => {
        const { first_source: firstSource, change_id: changeId, apart_from: apartFrom } = writingRow.parse(row);
        return { ...decode(row), firstSource, changeId, apartFrom };
      },
      // Another version of a text began with it.
      `SELECT text.*, first.apart_from, (
         WITH RECURSIVE version (item) AS (
           SELECT text.item UNION
           SELECT change.apart_from FROM version JOIN change ON change.field = 'writing' AND change.item = version.item WHERE change.apart_from IS NOT NULL
         ) SELECT min(seq) FROM change WHERE field = 'writing' AND item IN (SELECT item FROM version)
       ) AS first_source
       FROM (${STATES} WHERE ${IS_TEXT} AND ${which}) AS text
       JOIN change AS first ON first.seq = (SELECT min(seq) FROM change WHERE field = 'writing' AND item = text.item) ORDER BY first.seq`,
      ...values,
    );
  }

  /** One text, if it was not deleted. */
  writing(reference: string, writing: string): WritingState | undefined {
    return this.#first(
      decodeState((state) => writingState.parse(state)), `${STATES} WHERE ${IS_TEXT} AND state.reference = ? AND state.item = ?`, reference, writing,
    )?.state;
  }

  /** The messages of a conversation in the order in which they were added, which are none if there is no such one. Undefined if it was deleted. */
  messagesOf(conversation: string): Recorded<ConversationState>[] | undefined {
    // Every item that starts like that, since "0" is the character that follows "/".
    const which = "AND (state.item = ? OR (state.item > ? AND state.item < ?))";
    const found = this.#messages(which, conversation, `${conversation}/`, `${conversation}0`);
    return found.some(({ state }) => state.message === null) ? undefined : found;
  }

  /** The messages of each conversation that was not deleted. */
  conversations(): Recorded<ConversationState>[][] {
    return [...Map.groupBy(this.#messages(""), ({ state }) => state.conversation).values()].filter((found) => found.every(({ state }) => state.message !== null));
  }

  /** Whether there was ever a conversation, also if it was deleted. */
  hasConversations(): boolean {
    return this.#first(() => true, "SELECT 1 FROM current_state WHERE field = 'conversation' LIMIT 1") ?? false;
  }

  #messages(which: string, ...values: readonly string[]): Recorded<ConversationState>[] {
    return this.#all(decodeState((state) => conversationState.parse(state)), `${STATES} WHERE state.field = 'conversation' ${which} ORDER BY state.source`, ...values);
  }

  /** What a change left written about this reference, also if the text changed or was deleted later. */
  writingLeftBy(changeId: string, reference: string): WritingValue | undefined {
    const change = this.#change(changeId);
    if (change?.field !== "writing" || change.reference !== reference || change.new_value === null) return undefined;
    return writingValue.parse(JSON.parse(change.new_value));
  }

  /** What a text was written about, also if it was deleted or undone. */
  referenceOfWriting(writing: string): string | undefined {
    return this.#first(
      (row) => z.string().parse(row["reference"]), "SELECT reference FROM change WHERE field = 'writing' AND item = ? LIMIT 1", writing,
    );
  }

  /** Everything that these typed references were called when something was recorded about them. */
  titlesOf(references: readonly string[]): Title[] {
    return this.#all(
      (row) => titleRow.parse(row), "SELECT reference, title FROM title WHERE reference IN (SELECT value FROM json_each(?))", JSON.stringify(references),
    );
  }

  /** What the last change about this typed reference says that things were called. */
  lastTitles(reference: string): Called | undefined {
    return this.#first(
      (row) => calledBy(titledRow.parse(row)),
      `SELECT change.knows_titles, ${TITLED} FROM change WHERE change.reference = ? ORDER BY change.seq DESC LIMIT 1`, reference,
    );
  }

  titlesBy(changeId: string): Called | undefined {
    return this.#first(
      (row) => calledBy(titledRow.parse(row)), `SELECT change.knows_titles, ${TITLED} FROM change WHERE change.change_id = ?`, changeId,
    );
  }

  /**
   * What was asked while each text was written, the oldest words first. A text is named by the change that left it as it is, and followed
   * back by what each change was based on, so another version has the past that it shares.
   */
  wordingsOf(texts: readonly string[]): ReadonlyMap<string, readonly Wording[]> {
    const found = new Map<string, Wording[]>();
    for (const row of this.#all((each) => wordingRow.parse(each), WORDINGS, JSON.stringify(texts))) {
      const wordings = found.get(row.text) ?? [];
      found.set(row.text, wordings);
      const isSure = row.knows_titles === 1;
      const same = wordings.find(({ title }) => title === row.title);
      if (same === undefined) wordings.push({ title: row.title, isSure, occurredAt: row.occurred_at, utcOffset: row.utc_offset });
      else same.isSure ||= isSure;
    }
    return found;
  }

  /** What has some text. */
  referencesWithTexts(): string[] {
    return this.#all(
      (row) => z.string().parse(row["reference"]), `SELECT DISTINCT state.reference FROM current_state AS state WHERE ${IS_TEXT} ORDER BY state.reference`,
    );
  }

  /** When each text, named by the change that left it as it is, was begun and last changed. */
  timesOf(texts: readonly string[]): ReadonlyMap<string, TextTimes> {
    const times = new Map<string, TextTimes & { words: string | null }>();
    // What each text was when it said each thing.
    const said = new Map<string, TextTimes & { words: string | null }>();
    for (const { text, words, based_on, occurred_at: now, asked } of this.#all((row) => textTimeRow.parse(row), TEXT_TIMES, JSON.stringify(texts))) {
      const before = times.get(text);
      if (before !== undefined && before.words === words) continue;
      const beginning = { begun: before === undefined && based_on !== null ? null : now, changed: now, words, asked };
      const key = JSON.stringify([text, words]);
      // After deleting it, only the very same words are the text that there was.
      const current = before === undefined ? beginning : before.words === null ? said.get(key) ?? beginning
        : { ...before, changed: now, words, asked: before.asked === asked ? asked : null };
      times.set(text, current);
      if (words !== null) said.set(key, current);
    }
    return times;
  }

  /**
   * Each time that an answer or a hint was opened, the first one first, also those before beginning again. A null says that what came before it was
   * taken away, also under an old identifier, and any other one of that reference is from after it.
   */
  openings(): Opening[] {
    const decode = decodeState((state) => sessionState.parse(state));
    return this.#all((row) => ({ ...decode(row), isTitleSure: titledRow.parse(row).knows_titles === 1 }), OPENINGS);
  }

  restarts(): Restart[] {
    return this.#all((row) => {
      const { reference, seq, occurred_at: occurredAt } = restartRow.parse(row);
      return { state: { reference }, firstSource: seq, occurredAt };
    }, RESTARTS);
  }

  decisions(): Recorded<Decision>[] {
    return this.#all(
      decodeState((state) => decision.parse(state)),
      `${STATES} WHERE state.field = 'succession' ORDER BY state.reference, state.item`,
    );
  }

  /** The newest changes first. */
  history(query: HistoryQuery = {}): JournalEntry[] {
    if (query === null || typeof query !== "object") throw new TypeError("Ask for the history with an object such as { limit: 50 }, or with nothing.");
    const { reference, before = Number.MAX_SAFE_INTEGER, limit = 100 } = query;
    if (!Number.isSafeInteger(limit) || limit < 1) throw new RangeError(`The limit of the history is ${limit}: use a whole number from 1.`);
    if (!Number.isSafeInteger(before) || before < 1) throw new RangeError(`The history before ${before} does not exist: use the seq of a change.`);
    const page = "change.seq < ? ORDER BY change.seq DESC LIMIT ?";
    return reference === undefined
      ? this.#all((row) => toEntry(changeRow.parse(row)), `${CHANGES} WHERE ${page}`, before, limit)
      : this.#all((row) => toEntry(changeRow.parse(row)), `${CHANGES} WHERE change.reference = ? AND ${page}`, reference, before, limit);
  }

  /** Runs `work`, which only reads, as if nothing changed in the meantime. */
  snapshot<T>(work: () => T): T {
    return this.#database.snapshot(work);
  }

  close(): void {
    this.#database.close();
  }

  /**
   * Stores a change unless its identifier is already stored. `expected` is what the stored one must have to be the same
   * change. `prepare` runs only for a new one, and nothing is stored if it refuses.
   */
  #once(
    request: ChangeRequest | MessageRequest | UndoRequest, expected: Partial<Record<keyof JournalEntry | "successor" | "writing" | "detail" | "conversation", unknown>>,
    prepare: () => Refusal | Preparation,
  ): RecordResult {
    return this.#database.transaction(() => {
      // Another process may have brought the database up to date after this one opened it.
      this.#database.checkVersion(MIGRATIONS.length);
      const change = this.#entry(request.changeId);
      if (change !== undefined) {
        const sent = change.field === "writing" && change.apartFrom !== null ? { ...change, writing: change.apartFrom } : change;
        if (isDeepStrictEqual({ ...sent, ...expected }, sent)) return { ok: true, applied: false, change };
        const message = `The identifier ${request.changeId} already belongs to another change. Give each change a new one.`;
        return { ok: false, refusal: { code: "change-id-reused", message } };
      }
      const receivedAt = this.#now();
      const prepared = refuseTime(request.occurredAt, receivedAt) ?? prepare();
      if ("code" in prepared) return { ok: false, refusal: prepared };
      this.#append(request, receivedAt, prepared);
      const stored = this.#entry(request.changeId);
      if (stored === undefined) throw new Error(`The change ${request.changeId} was not stored.`);
      return { ok: true, applied: true, change: stored };
    });
  }

  /** Writes the journal and the current state. Always in the transaction of `#once`. */
  #append(
    { changeId, deviceId, occurredAt, utcOffset, contentFingerprint }: ChangeRequest | MessageRequest | UndoRequest, receivedAt: number,
    { key: { field, reference, item }, undoes, next, settles, titles, isTitleSure, basedOn = null, apartFrom = null }: Preparation,
  ): void {
    const previous = this.#current({ field, reference, item });
    const last = this.#first((row) => lastRow.parse(row), "SELECT seq, digest FROM change ORDER BY seq DESC LIMIT 1") ?? { seq: 0, digest: "" };
    const seq = last.seq + 1;
    const source = next.source === "itself" ? seq : next.source;
    const change = {
      seq, change_id: changeId, device_id: deviceId, occurred_at: occurredAt, utc_offset: utcOffset ?? null, received_at: receivedAt, content_fingerprint: contentFingerprint ?? null,
      undoes, field, reference, item, based_on: basedOn, apart_from: apartFrom, old_value: previous.value, new_value: next.value, old_source: previous.source, new_source: source,
      settles: JSON.stringify(settles), titles: JSON.stringify(titles.map(digestOfTitle)), knows_titles: isTitleSure ? 1 : 0,
    };
    this.#database.insert("change", { ...change, digest: digestOfChange(last.digest, change) });
    if (source === null) {
      this.#database.run("DELETE FROM current_state WHERE field = ? AND reference = ? AND item = ?", field, reference, item);
    } else {
      this.#database.run(
        "INSERT OR REPLACE INTO current_state (field, reference, item, value, source) VALUES (?, ?, ?, ?, ?)",
        field, reference, item, next.value, source,
      );
    }
    for (const title of titles) {
      this.#database.run("INSERT OR IGNORE INTO title (digest, reference, title) VALUES (?, ?, ?)", digestOfTitle(title), title.reference, title.title);
    }
  }

  /** The text of which this one is another version. */
  #apartFrom(writing: string): string | null {
    return this.#first(
      (row) => z.string().nullable().parse(row["apart_from"]), "SELECT apart_from FROM change WHERE field = 'writing' AND item = ? ORDER BY seq LIMIT 1", writing,
    ) ?? null;
  }

  #all<T>(decode: Decode<T>, sql: string, ...values: readonly (string | number)[]): T[] {
    return orNewer(this.#database, () => this.#database.all(decode, sql, ...values));
  }

  #first<T>(decode: Decode<T>, sql: string, ...values: readonly (string | number)[]): T | undefined {
    return this.#all(decode, sql, ...values)[0];
  }

  #current({ field, reference, item }: Key): Sourced {
    return this.#first(
      (row) => sourcedRow.parse(row),
      "SELECT value, source FROM current_state WHERE field = ? AND reference = ? AND item = ?", field, reference, item,
    ) ?? { value: null, source: null };
  }

  #entry(changeId: string): JournalEntry | undefined {
    return this.#first((row) => toEntry(changeRow.parse(row)), `${CHANGES} WHERE change.change_id = ?`, changeId);
  }

  #change(changeId: string): ChangeRow | undefined {
    return this.#first((row) => changeRow.parse(row), `${CHANGES} WHERE change.change_id = ?`, changeId);
  }
}

/** What a change says that things were called. An undo is about what the change that it undoes was about. */
function calledBy({ titled, knows_titles }: Pick<ChangeRow, "titled" | "knows_titles">): Called {
  return { titles: titlesFrom(titled), isTitleSure: knows_titles === 1 };
}

function isMissingOrEmpty(file: string): boolean {
  return (statSync(file, { throwIfNoEntry: false })?.size ?? 0) === 0;
}

function refuseTime(occurredAt: number, receivedAt: number): Refusal | undefined {
  if (occurredAt <= receivedAt + MOST_AHEAD_MS && occurredAt >= receivedAt - MOST_BEHIND_MS) return undefined;
  const [made, received] = [occurredAt, receivedAt].map((time) => new Date(time).toISOString());
  return {
    code: "implausible-time",
    message: `The change says it was made on ${made}, and it arrived on ${received}. Check the clock of both devices and send it with the right time.`,
  };
}

/** What tells apart the rows with the same field and reference. A successor that is null is stored as empty text. */
function itemOf(request: ChangeRequest | MessageRequest): string {
  if (request.field === "succession") return request.successor ?? "";
  if (request.field === "session") return request.detail;
  if (request.field === "conversation") return "deleted" in request.value ? request.conversation : `${request.conversation}/${request.changeId}`;
  return request.field === "writing" ? request.writing : "";
}

function decodeState<T>(parse: (state: unknown) => T): Decode<Recorded<T>> {
  return (row) => {
    const { value, source, occurred_at: occurredAt, utc_offset: utcOffset, settles, titled, ...key } = stateRow.parse(row);
    return { state: parse({ ...subjectOf(key), value: value === null ? null : JSON.parse(value) }), source, occurredAt, utcOffset, settles: settlesSchema.parse(JSON.parse(settles)), titles: titlesFrom(titled) };
  };
}
