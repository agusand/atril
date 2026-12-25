import { everyNotebookOf, stepsOf } from "../study/route.ts";
import type { ChapterBefore, SessionEvent } from "../study/session-state.ts";
import { advanceStudies, keyOf, referenceOf, sessionOf, type Studies } from "../study/studies.ts";
import type { Notebook, Program, Step } from "../study/study-session.ts";
import { bringOver } from "./bring-over.ts";
import { DeskMemory, type Lasts } from "./desk-memory.ts";
import { changesBetween, isAnotherStudy, lastChange, loadStudy, LONGEST_PAGE, NO_MARK, type Mark } from "./load.ts";
import { Erased } from "./erased.ts";
import { utcOffsetAt } from "./local-time.ts";
import { isFact, Outbox, type Entry } from "./outbox.ts";
import { apply, isOpening, isSame, isState, missingFrom, nameOfDetail, nothingRecorded, subjectOf, textOf, valueOf, type Fact, type Moment, type Records, type Seen } from "./records.ts";
import type { RecordAnswer, Reply, StudyService } from "./service.ts";
import { isRecord, PREFIX, readFrom, type Shelf } from "./shelf.ts";
import { deskOf, factsOf, sessionFrom, subjectOfReference, textsOf } from "./translate.ts";
import { isBadMoment, PAUSES, Turns, type Pauses } from "./turns.ts";
import { openingView, savingOf, type View, type Waiting } from "./view.ts";

export interface KeeperOptions {
  programs: readonly Program[];
  /** Which content they were made from, or null when it is not known. */
  contentFingerprint: string | null;
  shelf: Shelf;
  service: StudyService;
  /** Runs one thing at a time among all the tabs of the browser. */
  exclusive: (work: () => Promise<void>) => Promise<void>;
  now?: () => number;
  pauses?: Pauses;
}

const LEFT = `${PREFIX}left`;
const RELOADED = `${PREFIX}reloaded`;

/**
 * Keeps what the person does: in the browser at once, and in the service as soon as it can. What is shown is always what
 * the service has, with what still waits on top, so nothing disappears from view while it travels.
 */
export class Keeper {
  readonly #options: KeeperOptions;
  readonly #steps: readonly Step[];
  /** Everything that one can do something in. */
  readonly #subjects: readonly Notebook[];
  readonly #pauses: Pauses;
  readonly #turns: Turns;
  readonly #outbox: Outbox;
  readonly #desk: DeskMemory;
  readonly #erased = new Erased();
  readonly #listeners = new Set<() => void>();
  #records: Records = nothingRecorded;
  #view: View = openingView;
  #isAlone = false;
  #isStopped = false;
  #isLost = false;
  /** Which content the service has. */
  #serviceContent: string | null = null;
  /** The last change of the journal that this tab knows, and how many it had confirmed. */
  #mark: Mark | null = null;
  #confirmed = 0;
  #isStale = false;
  /** The changes of this tab that arrived with something of somebody else before them, which nobody looked at yet. */
  readonly #ahead = new Set<string>();
  /** The queue as this tab saw it the last time. */
  #seen = new Map<string, Entry>();
  #lastAt = 0;
  #sending: Promise<void> | null = null;
  #timer: ReturnType<typeof setTimeout> | undefined;
  #check: ReturnType<typeof setInterval> | undefined;

  constructor(options: KeeperOptions) {
    this.#options = options;
    this.#steps = stepsOf(options.programs);
    this.#subjects = everyNotebookOf(options.programs);
    this.#pauses = options.pauses ?? PAUSES;
    this.#turns = new Turns(this.#pauses);
    this.#outbox = new Outbox(options.shelf);
    this.#desk = new DeskMemory(options.shelf, options.programs);
    options.shelf.subscribe(() => {
      if (this.#isAlone || this.#view.phase !== "ready") return;
      this.#bringOver();
      this.#rebuild();
      this.#schedule();
    });
  }

  get view(): View {
    return this.#view;
  }

  subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => { this.#listeners.delete(listener); };
  };

  /** Brings what is recorded. It ends when there is something to show, however long it takes. */
  async open(): Promise<void> {
    await this.#options.shelf.recover();
    // With a damaged name, the service refused everything that this device said.
    if (this.#desk.healDevice()) {
      for (const entry of this.#outbox.list().filter(({ problem }) => problem === "invalid-request")) this.#outbox.save({ ...entry, problem: null });
    }
    for (let tries = 0; !this.#isStopped; tries++) {
      const loaded = await this.#load();
      if (this.#isStopped) return;
      if (loaded === "none") {
        this.#isAlone = true;
        return this.#show({ phase: "ready" });
      }
      if (loaded === "ok") {
        this.#bringOver();
        this.#rebuild({ phase: "ready" });
        this.#check = setInterval(() => {
          this.#options.shelf.sweep();
          void this.wake();
        }, this.#pauses.checking);
        this.#schedule();
        return this.lookAtCopies();
      }
      this.#show({ phase: "lost", waiting: this.#waiting() });
      await new Promise((resolve) => { this.#timer = setTimeout(resolve, this.#turns.afterTries(tries)); });
    }
  }

  stop(): void {
    this.#isStopped = true;
    clearTimeout(this.#timer);
    clearInterval(this.#check);
  }

  /** Something that the person did. */
  record(session: Notebook, event: SessionEvent): void {
    const { studies } = this.#view;
    // Later than everything that the service has of the step, also if the clock of the other device was ahead. What only waits
    // does not count: it can have the time of a clock that was wrong, which the service refuses. What this tab did is in #lastAt.
    const { restarts, details } = this.#records;
    const latest = Math.max(restarts[referenceOf(session)] ?? 0, ...textsOf(session, this.#records).map((text) => text.at),
      ...details.filter(({ reference }) => subjectOfReference([session], reference) !== undefined).map((detail) => detail.at));
    const at = Math.max((this.#options.now ?? Date.now)(), this.#lastAt + 1, latest + 1);
    const before = sessionOf(session, studies);
    const next = advanceStudies(session, studies, event, at);
    const after = sessionOf(session, next);
    if (after === before) return;
    this.#lastAt = at;
    const lasts = event.type === "enter" && "activity" in session ? this.#visited(session, at) : this.#view.lasts;
    if (this.#isAlone) return this.#show({ studies: next, lasts });

    const known = this.#overlay();
    const desk = this.#desk.of(session);
    const facts = event.type === "restore" ? this.#erased.back(event.id) : factsOf(session, event, before, after, known, desk, () => crypto.randomUUID());
    for (const fact of facts) {
      this.#erased.follow(session, fact, known);
      this.#add(fact, { at, utcOffset: utcOffsetAt(at) }, this.#options.contentFingerprint);
    }
    // What was written before goes before it, without waiting for the next letter.
    if (event.type === "open") this.#turns.hurry();
    if (event.type === "start-again") this.#erased.forget(session);
    this.#desk.keep(session, deskOf(session, after, this.#overlay()));
    // What a text becomes when it changes its place or its time, is deleted or comes back is only in the records.
    if (event.type === "settle" || event.type === "restore" || event.type === "start-again" || facts.some(({ field, value }) => field === "writing" && value === null)) this.#rebuild();
    else this.#show({ studies: next, lasts, ...this.#situation() });
    this.#schedule();
  }

  /** The chapters of its book that nobody said to have read, and how each one is. Asked before a mark, to take back only what it records. */
  unreadChaptersOf({ reading }: Notebook): ChapterBefore[] {
    if (reading?.kind !== "book") return [];
    const { readings } = this.#overlay();
    return reading.sections.flatMap(({ reference }): ChapterBefore[] => {
      const value = readings[reference];
      if (value?.status === "in-progress" || value?.status === "partially-read") return [{ reference, status: value.status, ...(value.page === undefined ? {} : { page: value.page }) }];
      return value?.status === "read" ? [] : [{ reference, status: "pending" }];
    });
  }

  /** Another tab of this browser did something. */
  sync(): void {
    if (this.#isAlone || this.#view.phase !== "ready") return;
    this.#rebuild();
    if (this.#queue().length === 0) void this.#lookForNews();
  }

  /** The person came back to this tab, or the connection did: what waits goes now, and what changed elsewhere is brought. */
  async wake(): Promise<void> {
    if (this.#isAlone || this.#view.phase !== "ready" || this.#isStopped) return;
    await this.#send();
    if (this.#queue().every(({ problem }) => problem !== null)) await this.#lookForNews();
  }

  /** The page goes out of sight: what waits for a pause goes now. */
  leave(): void {
    void this.handOver();
  }

  /** The same, for whoever needs that the study has what was just written. It ends when it went, or could not go. */
  async handOver(): Promise<void> {
    if (this.#isAlone || this.#view.phase !== "ready") return;
    this.#turns.hurry();
    // What was going before may have left out the last letters.
    await this.#sending;
    await this.#send();
  }

  /** Tries again with what was not accepted. */
  retry(): void {
    // Whether what is travelling is refused is only known when its answer comes.
    if (this.#sending !== null) {
      void this.#sending.then(() => this.retry());
      return;
    }
    const queue = this.#queue();
    // What was never sent and waits behind one that was refused for its time has the time of the same clock.
    const isMistimed = (entry: Entry): boolean => entry.problem === "implausible-time" || (entry.problem === null && !entry.wasSent &&
      queue.some((earlier) => earlier.id < entry.id && earlier.problem === "implausible-time" && subjectOf(earlier.fact) === subjectOf(entry.fact)));
    const mistimed = new Set(queue.filter(isMistimed).map(({ id }) => id));
    // The clock was wrong, so what this tab took from it does not count.
    if (mistimed.size > 0) this.#lastAt = 0;
    for (const { id, problem } of queue) {
      // As it is now: the one before it can have got another name in this same loop.
      const entry = problem !== null || mistimed.has(id) ? this.#outbox.find(id) : null;
      if (entry === null) continue;
      // It was never stored, so it can say the right time now that the clock is right.
      const changeId = mistimed.has(id) ? crypto.randomUUID() : entry.changeId;
      const { at, utcOffset } = this.#tick();
      this.#outbox.save({ ...entry, ...(changeId === entry.changeId ? {} : { changeId, occurredAt: at, utcOffset }), problem: null });
      for (const later of this.#queue()) if (later.basedOn === entry.changeId) this.#outbox.save({ ...later, basedOn: changeId });
    }
    // The person asks for it now, whatever it was waiting for.
    this.#turns.attended();
    this.#turns.hurry();
    this.#rebuild();
    this.#schedule();
  }

  /**
   * Records again what was in view and the study that took its place does not have. A text never goes over the one that is
   * there now, which can be newer: it is added as another one, with the time when it was written, and both are seen.
   * Of a mark there is only one, so it comes back only when it surely does not go over a later one, nor over beginning again. One that is
   * not there can have been taken away later, which only the history knows. How a step is and how
   * far one read do not say when it was: they come back only where the study has nothing. That an answer was seen is only a
   * fact: it comes back with its own time. With which content it was all done, nobody knows here.
   */
  async bringBack(): Promise<void> {
    const unsure: Seen[] = [];
    for (const seen of this.#left()) {
      const { fact, at } = seen;
      const known = this.#overlay();
      if (this.#isFromBefore(seen, known)) continue;
      if (fact.field === "session" && isOpening(fact.detail)) {
        this.#add(fact, momentOf(seen), null);
        continue;
      }
      if (fact.field === "session") {
        const there = known.details.find((each) => nameOfDetail(each) === nameOfDetail(fact));
        if (there === undefined) unsure.push(seen);
        if (there === undefined || there.at > at) continue;
      }
      if ((isState(fact) || fact.field === "reading") && valueOf(known, fact) !== null) continue;
      if (fact.field !== "writing") this.#add(fact, this.#tick(), null);
      else this.#add(textOf(known, fact.writing) === undefined ? fact : { ...fact, writing: crypto.randomUUID() }, momentOf(seen), null);
    }
    this.letGo();
    this.#schedule();
    let hasAdded = false;
    for (const seen of unsure) {
      const { fact, at } = seen;
      const time = await this.#timeOf(fact);
      if (time === "lost" || time > at) continue;
      // While it was asked, the person can have gone on.
      const known = this.#overlay();
      if (this.#isFromBefore(seen, known) || valueOf(known, fact) !== null) continue;
      if (this.#queue().some((entry) => subjectOf(entry.fact) === subjectOf(fact))) continue;
      this.#add(fact, this.#tick(), null);
      hasAdded = true;
    }
    if (!hasAdded) return;
    this.#rebuild();
    this.#schedule();
  }

  /** The person does not want it. */
  letGo(): void {
    this.#options.shelf.remove(LEFT);
    this.#rebuild();
  }

  /** The person does not want a change that was not accepted. */
  discard(id: string): void {
    // The service never had it, so what waits behind it goes after what it was based on.
    const gone = this.#outbox.find(id);
    if (gone !== null) {
      for (const later of this.#queue()) if (later.id !== id && later.basedOn === gone.changeId) this.#outbox.save({ ...later, base: gone.base, basedOn: gone.basedOn });
    }
    this.#take(id);
    this.#rebuild();
  }

  /** The person loads the page again, or not now. If the content is still another one afterwards, it is not said again. */
  willReload(): void {
    if (this.#serviceContent !== null) this.#options.shelf.set(RELOADED, this.#serviceContent);
    this.#show({ isOutdated: false });
  }

  dismissNotice(): void {
    this.#show({ notice: null });
  }

  /** "I know": the study stays without what that copy has. False when it could not be said. */
  async knowAbout(branch: string): Promise<boolean> {
    const answer = await this.#options.service.know(branch);
    if (answer.kind === "ok") this.#show({ copies: answer.value });
    // Somebody already answered, or the study has those changes again.
    if (answer.kind === "refused") await this.lookAtCopies();
    return answer.kind === "ok" || answer.kind === "refused";
  }

  async lookAtCopies(): Promise<void> {
    const answer = await this.#options.service.backups();
    if (answer.kind === "ok") this.#show({ copies: answer.value });
  }

  /** `contentFingerprint` is that of what was on the screen when it was done, or null if nobody knows: the study keeps for ever what it asked. */
  #add(fact: Fact, { at, utcOffset }: Moment, contentFingerprint: string | null): Entry {
    const known = this.#overlay();
    const entry = this.#outbox.add({
      changeId: crypto.randomUUID(), occurredAt: at, utcOffset, contentFingerprint, fact, base: valueOf(known, fact),
      basedOn: fact.field === "writing" ? textOf(known, fact.writing)?.changeId ?? null : null,
    });
    this.#turns.made(entry, at);
    return entry;
  }

  /** What waits. */
  #queue(): Entry[] {
    const queue = this.#outbox.list();
    for (const [id, entry] of this.#seen) {
      if (queue.some((each) => each.id === id)) continue;
      if (this.#outbox.wasTaken(id)) {
        // Another tab sent it, so it is already recorded.
        this.#records = apply(this.#records, entry);
        this.#isStale = true;
      } else {
        // Somebody deleted it from the browser. Only the service knows whether it arrived: sending it again does no harm.
        this.#outbox.save(entry);
        queue.push(entry);
      }
    }
    queue.sort((a, b) => (a.id < b.id ? -1 : 1));
    this.#seen = new Map(queue.map((entry) => [entry.id, entry]));
    return queue;
  }

  #take(id: string): void {
    this.#seen.delete(id);
    this.#outbox.remove(id);
  }

  /** What is recorded, with what waits on top. */
  #overlay(): Records {
    // First the queue, because looking at it can change what is recorded.
    const queue = this.#queue();
    return queue.reduce(apply, this.#records);
  }

  #rebuild(change: Partial<View> = {}): void {
    const records = this.#isOtherContent() ? withoutWordings(this.#overlay()) : this.#overlay();
    const studies: Record<string, Studies[string]> = {};
    for (const session of this.#subjects) {
      const [desk, state] = [this.#desk.of(session), records.activities[referenceOf(session)] ?? records.problems[referenceOf(session)]];
      const shown = sessionFrom(session, records, desk);
      const hasTexts = shown.begun || shown.hints > 0 || shown.notes.length > 0 || shown.unplaced.length + shown.earlier.length > 0;
      if (state !== undefined || desk !== null || hasTexts || shown.act !== null) studies[keyOf(session)] = { ...shown, erased: this.#erased.of(session, records) };
    }
    this.#show({ studies, lasts: this.#desk.lasts(records), ...this.#situation(), ...change });
  }

  #situation(): Pick<View, "waiting" | "left" | "saving" | "isShelfFull" | "isShelfSilent" | "isBroken"> {
    const waiting = this.#waiting();
    const { isRecovering, isSilent: isShelfSilent } = this.#options.shelf;
    const isShelfFull = this.#outbox.isAtRisk();
    const isBroken = !this.#isLost && this.#turns.isTooMuch;
    const saving = savingOf({ isAlone: this.#isAlone, waiting, isShelfFull, isShelfSilent, isBroken, isLost: this.#isLost, isFailing: this.#turns.isFailing, isRecovering });
    const left = this.#left().flatMap(({ fact }) => (fact.field === "writing" && fact.value !== null
      ? [{ activity: this.#keyOfReference(fact.reference), about: fact.reference, text: fact.value.text }] : []));
    return { waiting, left, saving, isShelfFull, isShelfSilent, isBroken };
  }

  #waiting(): Waiting[] {
    const known = this.#queue().map(({ id, fact, problem }) => ({
      id, problem, activity: this.#keyOfReference(fact.reference), about: fact.reference, text: fact.field === "writing" ? fact.value?.text ?? null : null,
    }));
    return [...known, ...this.#outbox.unreadable().map(({ id, raw }) => ({ id, problem: "unreadable", activity: null, about: "", text: raw }))];
  }

  #keyOfReference(reference: string): string | null {
    const subject = subjectOfReference(this.#subjects, reference);
    return subject === undefined ? null : keyOf(subject);
  }

  /** What was in view and the study that is there now does not have. */
  #left(): Seen[] {
    const left = readFrom(this.#options.shelf, LEFT, isSeenList) ?? [];
    if (left.length === 0) return left;
    const records = this.#overlay();
    // Without a text there is nothing that the person can miss: how far one read is seen in the book.
    const missing = left.filter(({ fact }) => !has(records, fact));
    return missing.some(({ fact }) => fact.field === "writing") ? missing : [];
  }

  #show(change: Partial<View>): void {
    this.#view = { ...this.#view, ...change, ...(this.#isAlone ? { saving: "none" as const } : {}) };
    for (const listener of this.#listeners) listener();
  }

  /** The last activity of each program, with this one. */
  #visited({ activity }: Step, at: number): Lasts {
    const program = this.#desk.programOf(activity);
    if (program === null) return this.#view.lasts;
    if (!this.#isAlone) this.#desk.visit(program, { activity, at });
    return { ...this.#view.lasts, [program]: activity };
  }

  #bringOver(): void {
    bringOver({
      steps: this.#steps, shelf: this.#options.shelf, outbox: this.#outbox, desk: this.#desk,
      recorded: () => this.#records, overlaid: () => this.#overlay(), add: (fact) => { this.#add(fact, this.#tick(), null); },
    });
  }

  // What comes from the service.

  async #load(): Promise<"ok" | "none" | "lost"> {
    const { service, programs, shelf } = this.#options;
    for (let tries = 0; tries < 3; tries++) {
      const confirmed = this.#confirmed;
      const loaded = await loadStudy(service, programs);
      if (typeof loaded === "string") return loaded;
      const { records, last } = loaded;
      const isAnother = this.#mark !== null && await isAnotherStudy(service, this.#mark);
      if (isAnother === null) return "lost";
      // Something was confirmed meanwhile, and these answers may be from before.
      if (confirmed !== this.#confirmed) continue;
      if (isAnother) {
        const lost = missingFrom(records, this.#records).filter((seen) => !this.#isFromBefore(seen, this.#records));
        const left = [...lost, ...readFrom(shelf, LEFT, isSeenList) ?? []];
        shelf.set(LEFT, JSON.stringify(left.filter(({ fact }, i) => left.findIndex((each) => subjectOf(each.fact) === subjectOf(fact)) === i)));
      } else if (this.#mark !== null && this.#wasBegunAgain(records)) this.#show({ notice: "begun-again" });
      this.#records = records;
      this.#forgetFound();
      this.#mark = last;
      this.#ahead.clear();
      this.#isStale = false;
      this.#serviceContent = loaded.contentFingerprint;
      const isOutdated = this.#isOtherContent() && shelf.get(RELOADED) !== this.#serviceContent;
      if (isOutdated !== this.#view.isOutdated) this.#show({ isOutdated });
      return (await this.#yieldToNewer()) ? "ok" : "lost";
    }
    return "ok";
  }

  /** Whether this page was made from another content than the one of the service. */
  #isOtherContent(): boolean {
    const { contentFingerprint } = this.#options;
    return contentFingerprint !== null && this.#serviceContent !== null && this.#serviceContent !== contentFingerprint;
  }

  /** What was missing and the study has by now is not offered again, although it changes later. */
  #forgetFound(): void {
    const { shelf } = this.#options;
    const left = readFrom(shelf, LEFT, isSeenList) ?? [];
    const missing = left.filter(({ fact }) => !has(this.#records, fact));
    if (missing.length === 0 && left.length > 0) shelf.remove(LEFT);
    else if (missing.length < left.length) shelf.set(LEFT, JSON.stringify(missing));
  }

  /** Whether it is a detail of a session from before its step was begun again: it does not count any more. */
  #isFromBefore({ fact, at }: Seen, { restarts }: Records): boolean {
    if (fact.field !== "session") return false;
    const session = subjectOfReference(this.#subjects, fact.reference);
    return session !== undefined && at <= (restarts[referenceOf(session)] ?? 0);
  }

  /** Whether another device began again a step that has something written, which now is in another place. */
  #wasBegunAgain({ restarts }: Records): boolean {
    return this.#subjects.some((session) => {
      const [now, before] = [restarts[referenceOf(session)] ?? 0, this.#records.restarts[referenceOf(session)] ?? 0];
      return now > before && textsOf(session, this.#overlay()).some(({ at }) => at > before && at <= now);
    });
  }

  /**
   * Of a mark, such as the page or how it went, there is only one, and the service keeps the last one that arrives. After
   * a time without connection, the one that waits here can be older than the one that is there: then it is not sent. Of a
   * text nothing is thrown away: the service keeps both versions. False when it could not be known.
   */
  async #yieldToNewer(): Promise<boolean> {
    for (const { id, fact, base } of this.#queue()) {
      if (fact.field === "writing" || fact.field === "succession" || (isState(fact) && fact.value?.status === "pending")) continue;
      const there = valueOf(this.#records, fact);
      if (isSame(there, base) || isSame(there, fact.value)) continue;
      const time = await this.#timeOf(fact);
      if (time === "lost") return false;
      // While it was asked, the person can have changed it in the same place of the queue, or another tab can have sent it.
      const now = this.#outbox.find(id);
      if (now === null || time <= now.occurredAt) continue;
      this.#take(id);
      // There is a single notice, and a mark that was lost matters more than the page.
      if ((fact.field === "reading" || (fact.field === "session" && fact.detail === "place")) && this.#view.notice !== "mark-elsewhere") this.#show({ notice: "went-on-elsewhere" });
      // What the person said of themselves. It is not said that the other one is later: the clock of either can be wrong.
      if (fact.field === "session" && (fact.detail === "outcome" || fact.detail === "recall" || fact.detail === "practice")) this.#show({ notice: "mark-elsewhere" });
    }
    return true;
  }

  /** When what the service has about something was done, or 0 if nothing says it. */
  async #timeOf(fact: Fact): Promise<number | "lost"> {
    // Every page that is turned is in the history of its step, so what is looked for can be far behind.
    for (let before: number | undefined; ;) {
      const page = await this.#options.service.history({ reference: fact.reference, limit: LONGEST_PAGE, ...(before === undefined ? {} : { before }) });
      if (page.kind !== "ok") return "lost";
      const { changes } = page.value;
      const change = changes.find((each) => each.field === fact.field && (each.field !== "session" || fact.field !== "session" || each.detail === fact.detail));
      if (change !== undefined) return change.occurredAt;
      if (changes.length < LONGEST_PAGE) return 0;
      before = changes.at(-1)?.seq;
    }
  }

  async #lookForNews(): Promise<void> {
    if (!this.#isStale) {
      const [last, content] = await Promise.all([lastChange(this.#options.service), this.#options.service.content()]);
      if (last === "lost" || content.kind !== "ok") return;
      if (content.value.contentFingerprint === this.#serviceContent && (last.changeId === (this.#mark ?? NO_MARK).changeId || await this.#isAllKnown(last))) return;
    }
    if ((await this.#load()) === "ok") this.#rebuild();
    // What waits was not compared with what is there now: before anything is sent, it is loaded again.
    else this.#isLost = true;
  }

  /** Whether what is new in the journal changes nothing here: what was said to the tutor, and what this tab did itself. Then it is known up to there. */
  async #isAllKnown(last: Mark): Promise<boolean> {
    const changes = await changesBetween(this.#options.service, this.#mark ?? NO_MARK, last);
    if (changes === null || !changes.every(({ field, changeId }) => field === "conversation" || this.#ahead.has(changeId))) return false;
    this.#mark = last;
    for (const { changeId } of changes) this.#ahead.delete(changeId);
    return true;
  }

  // What goes to the service.

  #schedule(): void {
    clearTimeout(this.#timer);
    if (this.#isStopped || this.#isAlone) return;
    const wait = this.#turns.wait(this.#queue());
    if (wait !== null) this.#timer = setTimeout(() => void this.#send(), wait);
  }

  #send(): Promise<void> {
    this.#sending ??= this.#options.exclusive(() => this.#empty()).finally(() => {
      this.#sending = null;
      this.#schedule();
    });
    return this.#sending;
  }

  /** Sends what is due, one by one and in order. */
  async #empty(): Promise<void> {
    // After a time without connection, first what happened meanwhile: also another study can be there.
    if (this.#isLost) {
      if ((await this.#load()) !== "ok") {
        this.#turns.failed();
        return this.#show(this.#situation());
      }
      this.#isLost = false;
      this.#rebuild();
    }
    while (!this.#isStopped) {
      const next = this.#turns.next(this.#queue());
      if (next === undefined) break;
      // From here on it may be stored, so what was said of it before does not hold: the next version has to wait behind it.
      const entry = { ...next, wasSent: true, problem: null };
      this.#outbox.save(entry);
      const isGoingOn = this.#settle(entry, await this.#options.service.send(entry, this.#desk.deviceId()));
      this.#rebuild();
      if (!isGoingOn) return;
    }
    // Nothing is left to try, for example because a later mark took its place: the failures of before say nothing any more.
    if (this.#turns.isFailing && this.#queue().every(({ problem }) => problem !== null)) {
      this.#turns.attended();
      this.#show(this.#situation());
    }
    if (this.#view.waiting.length !== this.#waiting().length) this.#rebuild();
    if ((this.#isStale || this.#ahead.size > 0) && !this.#isStopped) await this.#lookForNews();
  }

  /** What to do with an answer. False when it is better to wait before the next one. */
  #settle(entry: Entry, answer: Reply<RecordAnswer>): boolean {
    this.#isLost = answer.kind === "lost" || answer.kind === "none";
    if (answer.kind === "ok") {
      this.#turns.attended();
      this.#accept(entry, answer.value);
      return true;
    }
    if (answer.kind !== "refused" || isBadMoment(answer.status, answer.code)) {
      this.#turns.failed();
      return false;
    }
    this.#turns.attended();
    const later = this.#queue().find((other) => other.id !== entry.id && subjectOf(other.fact) === subjectOf(entry.fact));
    if (later !== undefined && !isState(entry.fact) && !this.#outbox.isApart({ ...entry, problem: answer.code }, later)) {
      // The next version of the same thing takes its place. This one was not stored, so what there was before is still there.
      this.#outbox.save({ ...later, base: entry.base, basedOn: entry.basedOn });
      this.#take(entry.id);
      return true;
    }
    const isDeletion = entry.fact.field === "writing" && entry.fact.value === null && (answer.code === "changed-later" || answer.code === "nothing-recorded");
    if (isDeletion || entry.fact.field === "succession") {
      // It was changed or decided somewhere else, so there is nothing to insist on: what there is now is shown.
      this.#take(entry.id);
      this.#isStale = true;
      if (isDeletion && answer.code === "changed-later") this.#show({ notice: "came-back" });
      return true;
    }
    // While it travelled, the person may have tried again or thrown it away.
    if (this.#outbox.find(entry.id)?.changeId !== entry.changeId) return true;
    this.#outbox.save({ ...entry, problem: answer.code });
    return this.#turns.refused(entry, answer.code, this.#queue());
  }

  #accept(entry: Entry, { applied, change }: RecordAnswer): void {
    const { fact } = entry;
    this.#confirmed++;
    if (!applied) this.#isStale = true;
    else if (change.seq === (this.#mark?.seq ?? 0) + 1) this.#mark = change;
    // Something else was recorded in between, by another device or another tab, or it was said to the tutor.
    else this.#ahead.add(change.changeId);
    // Only the service knows where a text still waits, if several things took the place of its question.
    if (fact.field === "succession") this.#isStale = true;
    // Only the service knows what a question said in another content than its own.
    if (fact.field === "writing" && entry.contentFingerprint !== null && entry.contentFingerprint !== this.#serviceContent) this.#isStale = true;
    const waiting = this.#outbox.find(entry.id);
    if (waiting !== null && waiting.changeId !== entry.changeId) {
      // While it travelled, the person changed it again in the same place of the queue: that one still has to go, on top of this one.
      this.#outbox.save({ ...waiting, base: fact.value, basedOn: fact.field === "writing" ? entry.changeId : null });
    } else {
      this.#turns.done(entry.id);
      this.#take(entry.id);
    }
    if (fact.field === "writing" && change.field === "writing" && change.writing !== fact.writing) return this.#goOnApart(entry, fact, change.writing);
    this.#records = apply(this.#records, entry);
  }

  /** The text had changed somewhere else, and the service kept both. What was written here goes on with another name. */
  #goOnApart(entry: Entry, fact: Extract<Fact, { field: "writing" }>, writing: string): void {
    for (const later of this.#queue()) {
      if (!later.wasSent && later.fact.field === "writing" && later.fact.writing === fact.writing) this.#outbox.save({ ...later, fact: { ...later.fact, writing } });
    }
    const session = subjectOfReference(this.#subjects, fact.reference);
    const desk = session === undefined ? null : this.#desk.of(session);
    if (session !== undefined && desk !== null) {
      this.#desk.keep(session, { ...desk, chosen: Object.fromEntries(Object.entries(desk.chosen).map(([about, name]) => [about, name === fact.writing ? writing : name])) });
    }
    // What the other one says now comes with the news.
    const { shownAt = fact.reference, askedAs = [] } = this.#records.texts.find((text) => text.writing === fact.writing) ?? {};
    const others = this.#records.texts.filter((text) => text.writing !== fact.writing);
    const mine = fact.value === null ? [] : [{ writing, reference: fact.reference, shownAt, value: fact.value, at: entry.occurredAt, utcOffset: entry.utcOffset ?? null, changeId: entry.changeId, askedAs }];
    this.#records = { ...this.#records, texts: [...others, ...mine] };
    this.#isStale = true;
    this.#show({ notice: "kept-both" });
  }

  #tick(): Moment {
    this.#lastAt = Math.max((this.#options.now ?? Date.now)(), this.#lastAt + 1);
    return { at: this.#lastAt, utcOffset: utcOffsetAt(this.#lastAt) };
  }
}

/** Without what each question said before: a page that still has the old one would say that it was another. */
function withoutWordings({ texts, unplaced, ...records }: Records): Records {
  return { ...records, texts: texts.map((text) => ({ ...text, askedAs: [] })), unplaced: unplaced.map((text) => ({ ...text, askedAs: [] })) };
}

/** Whether something is recorded as it was. A text can have another name: it was brought back next to the one that there was. */
function has(records: Records, fact: Fact): boolean {
  if (isSame(valueOf(records, fact), fact.value)) return true;
  return fact.field === "writing" && [...records.texts, ...records.unplaced].some(({ reference, value }) => reference === fact.reference && isSame(value, fact.value));
}

/** What was kept before the local time was said does not have it. */
function momentOf({ at, utcOffset }: Partial<Moment> & Pick<Moment, "at">): Moment {
  return { at, utcOffset: utcOffset ?? null };
}

function isSeenList(value: unknown): value is Seen[] {
  return Array.isArray(value) && value.every((each: unknown) => isRecord(each) && typeof each["at"] === "number" && isFact(each["fact"]));
}
