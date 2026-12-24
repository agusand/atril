import { join } from "node:path";
import { describeReference } from "academic-content";
import type { z } from "zod";
import { arrivesAt, carryOver, type CarryOver, type Suggestion } from "./carry-over.ts";
import { ContentStore } from "./content-store.ts";
import type { Lineage } from "./lineage.ts";
import { PersonalStore, type Admission, type HistoryQuery, type RecordResult, type Refusal } from "./personal-store.ts";
import { StorageError } from "./storage.ts";
import {
  changeRequest, undoRequest,
  type ActivityValue, type ChangeRequest, type Decision, type JournalEntry, type ReadingValue, type StudyState, type UnderstandingValue,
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
    return this.#snapshot(() => this.#progressOf(program));
  }

  /** What is recorded for old identifiers and needs a decision of the learner. */
  suggestions(): readonly Suggestion[] {
    return this.#snapshot(() => this.#carryOver().suggestions);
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

  #progressOf(program: string): ProgramProgress | undefined {
    if (!this.content.isDefined(`program:${program}`)) return undefined;
    const scope = this.content.scopeOf(program);
    const own = new Map(this.#personal.statesOf(scope).map(({ state }) => [state.reference, state]));
    const { carried } = this.#carryOver();
    const list = <Value>(kind: RegExp, valueOf: (state: StudyState) => Value | null): Progress<Value>[] =>
      scope.filter((reference) => kind.test(reference)).map((reference) => {
        const recorded = own.get(reference);
        const old = recorded === undefined ? carried.get(reference) : undefined;
        const state = recorded ?? old?.state;
        return { reference, value: state === undefined ? null : valueOf(state), carriedFrom: old?.from ?? [] };
      });
    return {
      activities: list(/^activity:/, (state) => (state.field === "activity" ? state.value : null)),
      parts: withoutEmptyEditions(list(/^(?:part|edition):/, (state) => (state.field === "reading" ? state.value : null))),
      concepts: list(/^concept:/, (state) => (state.field === "understanding" ? state.value : null)),
    };
  }

  #carryOver(): CarryOver {
    const old = this.content.undefinedAmong(this.#personal.references());
    if (old.length === 0) return { carried: new Map(), suggestions: [] };
    return carryOver({
      old: this.#personal.statesOf(old), decisions: this.#personal.decisions(), lineage: this.content.lineage(),
      recordsOf: (references) => this.#personal.statesOf(references),
    });
  }

  /** A change may be about an old identifier, because another device may have made it before the content changed. */
  #admit(change: ChangeRequest): Refusal | Admission {
    const { reference } = change;
    if (!this.content.isAvailable()) {
      const message = `There is no valid content, so nothing says what the ${describeReference(reference)} is. Correct the content files and refresh.`;
      return { code: "content-unavailable", message };
    }
    const lineage = this.content.lineage();
    const refusal = change.field === "succession" ? this.#refuseDecision(change, lineage) : refuseReference(reference, lineage);
    if (refusal !== undefined) return refusal;
    // With other content in view, or without saying which, nothing shows that the learner knew what leads here today.
    if (change.contentFingerprint !== this.content.fingerprint()) return { settles: [] };
    const subject = change.field === "succession" ? change.successor : reference;
    const ancestors = subject === null ? [] : lineage.ancestorsOf(subject);
    return { settles: this.#personal.statesOf(ancestors).map(({ state }) => state.reference) };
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
    if (this.#personal.statesOf([reference]).length === 0) {
      return { code: "nothing-recorded", message: `Nothing is recorded about the ${name} itself, so there is nothing to decide.` };
    }
    if (successor === null || value.decision === "declined") return undefined;
    if (this.#personal.statesOf([successor]).length > 0) {
      const message = `The ${describeReference(successor)} has a value of its own, which is the one shown. To change it, record the value you want.`;
      return { code: "already-recorded", message };
    }
    const old = this.#personal.statesOf(lineage.ancestorsOf(successor));
    if (arrivesAt(successor, reference, { old, decisions: this.#personal.decisions(), lineage })) return undefined;
    const message = `What is recorded for the ${name} does not reach the ${describeReference(successor)}: on the way, something was recorded later or it was ` +
      "declined. Record the value you want for the new one.";
    return { code: "superseded", message };
  }
}

export interface CreateOptions extends StudyOptions {
  /** Confirms that a database that seems to have existed is lost, and that the learner begins again without it. */
  startOver?: boolean;
}

/** Creates the personal database and opens it. Only for the first run: it fails if there is one, or signs that there was. */
export function createStudy({ startOver = false, ...options }: CreateOptions): Study {
  return Study.start(options, (file, now, contentFile) => PersonalStore.create(file, now, [contentFile], startOver));
}

/** Fails if the personal database is missing or empty, instead of starting again without what was recorded. */
export function openStudy(options: StudyOptions): Study {
  return Study.start(options, PersonalStore.open);
}

/** An edition stands for its parts only when there are none to show. */
function withoutEmptyEditions<Value>(items: readonly Progress<Value>[]): Progress<Value>[] {
  const withParts = new Set(items.flatMap(({ reference }) => /^part:(.+)\/[^/]+$/.exec(reference)?.slice(1) ?? []));
  return items.filter(({ reference, value }) => value !== null || !withParts.has(reference.replace(/^edition:/, "")));
}

function refuseReference(reference: string, lineage: Lineage): Refusal | undefined {
  if (lineage.isInUse(reference) || lineage.resolve(reference) !== undefined) return undefined;
  return { code: "unknown-reference", message: `Neither the content nor its ledger of changes have the ${describeReference(reference)}.` };
}

function invalid(error: z.ZodError): RecordResult {
  const issues = error.issues.map(({ path, message }) => (path.length === 0 ? message : `${path.join(".")}: ${message}`));
  return { ok: false, refusal: { code: "invalid-request", message: issues.join("; ") } };
}
