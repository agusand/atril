import type { AnswerEvent, ConversationMessage, TutorState, TutorTrouble } from "server/protocol";
import { utcOffsetAt } from "../saving/local-time.ts";
import type { Reply } from "../saving/service.ts";
import type { Shelf } from "../saving/shelf.ts";
import { Kept, nameOfAsked } from "./kept.ts";
import { begin, canAsk, follow, questionIn, standingOf, type Connection, type Live, type Outgoing, type Sent, type Standing } from "./live.ts";
import { composed, emptyDraft, joined, partsOf, type Draft } from "./question.ts";
import type { Spot } from "./spot.ts";
import { TabDraft, type Claim, type Release, type TabMemory } from "./tab-draft.ts";
import type { Listed, TutorService } from "./tutor-service.ts";

/** In milliseconds: how long an engine that is already open takes to say so, how often to ask while the engine starts, while it is with somebody else and without connection, and between tries to know what became of a question. */
export interface Pauses { settling: number; starting: number; elsewhere: number; lost: number; between: readonly number[] }
const PAUSES: Pauses = { settling: 250, starting: 1500, elsewhere: 2000, lost: 5000, between: [500, 2000, 5000, 15_000] };
/** Our own code: the conversation of a question was deleted while nobody knew what became of it. */
export const DELETED_ELSEWHERE = "deleted-elsewhere";
/** The most that the service gives at once. */
const PAGE = 200;

export interface TalkOptions {
  service: TutorService;
  shelf: Shelf;
  /** What each request says of this device and of the content of the page. */
  stamp: () => { deviceId: string; contentFingerprint: string | null };
  /** Takes to the study what is still in the page: the tutor gets from there what the person wrote. */
  handOver: () => Promise<void>;
  /** What only one tab can have: its draft, and a question that is going out. */
  claim: Claim;
  tab: TabMemory;
  pauses?: Pauses;
}

/** A question that did not arrive, whole. `problem` is why it was refused, or null if it was the connection. */
export interface Unsent { asked: Outgoing; problem: TutorTrouble | null }
/** An answer that arrived and could not be kept. */
export interface Loose { asked: Outgoing; text: string; problem: TutorTrouble | null; sent: Sent | null }

export interface TalkView {
  isOpen: boolean;
  mode: "talk" | "list";
  connection: Connection;
  state: TutorState | null;
  /** What a question asked now would be about. */
  spot: Spot | null;
  /** The one that is open. One in which nothing was said is only here. */
  conversation: string;
  messages: readonly ConversationMessage[];
  /** `unknown` is that its messages could not be read. */
  reading: "known" | "asking" | "unknown";
  /** Whether the one that was asked for is not there any more, so this is a new one. */
  isGone: boolean;
  /** The answer that is arriving, also if another conversation is open. */
  live: Live | null;
  unsent: Unsent | null;
  loose: Loose | null;
  draft: Draft;
  /** Whether the person knows what goes out: they asked once from this browser. */
  isTold: boolean;
  /** What went with each question of this page, by its message. The study does not keep it. */
  sent: ReadonlyMap<string, Sent>;
  list: { state: "asking" | "known" | "unknown"; conversations: readonly Listed[] };
  /** The one that was just deleted. */
  erased: { conversation: string; question: string; changeId: string } | null;
  /** Why the last one was not deleted, or not brought back. */
  eraseProblem: string | null;
}

/** The conversation with the tutor, as the panel shows it. It asks, follows the answer, and never sends a question again by itself. */
export class Talk {
  readonly #service: TutorService;
  readonly #kept: Kept;
  readonly #draft: TabDraft;
  readonly #claim: Claim;
  /** The questions that this tab has. No other one offers them, nor sends them. */
  readonly #own = new Map<string, Release>();
  readonly #stamp: TalkOptions["stamp"];
  readonly #handOver: TalkOptions["handOver"];
  readonly #pauses: Pauses;
  readonly #listeners = new Set<() => void>();
  #view: TalkView;
  /** The spot of the screen, and which screen it is. */
  #screen: { spot: Spot; name: string } | null = null;
  /** What the open conversation is of, while nothing was said in it. */
  #blankOf: string | null = null;
  /** Raised when another conversation is opened, so that one that was being read does not take its place. */
  #turn = 0;
  /** The same for the state of the tutor. */
  #look = 0;
  #connection = new AbortController();
  /** What was asked from a button and is not in sight yet. */
  #coming: string | null = null;
  #timer: ReturnType<typeof setTimeout> | undefined;
  /** Ends the pause before trying again. */
  #hurry: () => void = () => {};
  #isStopped = false;
  /** Whether something was written in the field of this page. */
  #hasWritten = false;

  constructor({ service, shelf, stamp, handOver, claim, tab, pauses = PAUSES }: TalkOptions) {
    this.#service = service;
    this.#kept = new Kept(shelf);
    this.#draft = new TabDraft(shelf, tab, claim);
    this.#claim = claim;
    this.#stamp = stamp;
    this.#handOver = handOver;
    this.#pauses = pauses;
    this.#view = {
      isOpen: false, mode: "talk", connection: "asking", state: null, spot: null, conversation: crypto.randomUUID(), messages: [], reading: "known", isGone: false, live: null, unsent: null, loose: null,
      draft: emptyDraft, isTold: this.#kept.isTold, sent: new Map(), list: { state: "asking", conversations: [] }, erased: null, eraseProblem: null,
    };
    // After a crash, the browser says late what it had.
    shelf.subscribe(() => {
      this.#show({ isTold: this.#kept.isTold });
      if (!this.#hasWritten) void this.#findDraft();
    });
  }

  get view(): TalkView {
    return this.#view;
  }

  get standing(): Standing {
    return standingOf(this.#view.connection, this.#view.state);
  }

  subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => { this.#listeners.delete(listener); };
  };

  stop(): void {
    this.#isStopped = true;
    clearTimeout(this.#timer);
    this.#hurry();
  }

  /** The page has what the browser kept: the draft of this tab comes back, and it is asked whether there is a tutor. */
  async start(): Promise<void> {
    await Promise.all([this.look(), this.#findDraft()]);
  }

  /** It does not go over what is being written. */
  async #findDraft(): Promise<void> {
    const draft = await this.#draft.find();
    if (!this.#hasWritten && !this.#isStopped) this.#show({ draft });
  }

  // Whether there is a tutor.

  /** Asks how the tutor is, and goes on asking while that can change by itself and somebody is looking. */
  async look(): Promise<void> {
    await this.#learn(this.#service.state());
  }

  /** Starts the engine. It is also how to try again when it did not start. */
  async prepare(): Promise<void> {
    await this.#learn(this.#service.prepare().then(async (reply) => {
      if (reply.kind !== "ok" || reply.value.status !== "starting") return reply;
      // The service says that it is starting also when it was open, and a notice that comes and goes says nothing.
      await new Promise((resolve) => { setTimeout(resolve, this.#pauses.settling); });
      return this.#service.state();
    }));
  }

  /** The page is seen again, or there is a connection again. */
  wake(): void {
    this.#hurry();
    if (this.#view.isOpen || this.#view.connection === "lost") void this.look();
  }

  async #learn(asking: Promise<Reply<TutorState>>): Promise<void> {
    const look = ++this.#look;
    const reply = await asking;
    if (look !== this.#look || this.#isStopped) return;
    if (reply.kind === "ok") this.#show({ connection: "here", state: reply.value });
    // A service from before there was a tutor refuses the address.
    else this.#show({ connection: reply.kind === "lost" ? "lost" : "none", state: null });
    this.#watch();
  }

  #watch(): void {
    clearTimeout(this.#timer);
    const { isOpen, state, live } = this.#view;
    const { starting, elsewhere, lost } = this.#pauses;
    const { standing } = this;
    const pause = standing === "lost" ? lost : standing === "starting" ? starting : state?.answering != null && live === null ? elsewhere : null;
    if (isOpen && pause !== null && !this.#isStopped) this.#timer = setTimeout(() => void this.look(), pause);
  }

  // Where one is.

  /** Another screen has come. `name` tells it from the others about the same thing. */
  setSpot(spot: Spot, name: string): void {
    if (this.#screen?.name === name && this.#screen.spot.about === spot.about) return;
    this.#screen = { spot, name };
    this.#show({ spot });
    const { isOpen, mode, messages, reading, live, unsent, loose } = this.#view;
    // A conversation goes on wherever one is. With nothing said yet, there is nothing to go on with.
    if (isOpen && mode === "talk" && messages.length === 0 && reading === "known" && live === null && unsent === null && loose === null) void this.#resume();
  }

  /** Opens the panel with the conversation of this place, or with the one that is going on. */
  async open(): Promise<void> {
    if (this.#view.isOpen) return;
    this.#show({ isOpen: true, mode: "talk" });
    await Promise.all([this.prepare(), this.#comeHere()]);
  }

  close(): void {
    this.#show({ isOpen: false, erased: null, eraseProblem: null });
    this.#watch();
  }

  async #comeHere(): Promise<void> {
    const { live, unsent, messages, spot } = this.#view;
    if (live !== null) return this.#openIfOther(live.asked.conversation);
    const asked = unsent === null ? await this.#left() : undefined;
    // While it was looked for, another one can have been asked.
    if (this.#view.live !== null) return;
    if (asked !== undefined) {
      // It was going out when the page went away.
      this.#show({ mode: "talk", conversation: asked.conversation, messages: [], reading: "known" });
      void this.#findOut(asked);
      return;
    }
    if (unsent !== null) return this.#openIfOther(unsent.asked.conversation);
    if ((messages.at(-1)?.about ?? this.#blankOf) !== spot?.about) await this.#resume();
  }

  /** A question that was going out from a page that is not there any more, or that this tab left aside. One that another tab has is its own business. */
  async #left(): Promise<Outgoing | undefined> {
    for (const asked of this.#kept.asked()) {
      const { id } = asked;
      if (!await this.#have(id)) continue;
      if (this.#kept.asked().some((each) => each.id === id)) return asked;
      this.#letGo(asked);
    }
    return undefined;
  }

  /** Whether this tab has a question from now on. */
  async #have(id: string): Promise<boolean> {
    if (this.#own.has(id)) return true;
    const release = await this.#claim(nameOfAsked(id));
    if (release !== null) this.#own.set(id, release);
    return release !== null;
  }

  /** It arrived, or the person has it back in the field. */
  #letGo(asked: Outgoing): void {
    this.#kept.settle(asked);
    this.#own.get(asked.id)?.();
    this.#own.delete(asked.id);
  }

  async #openIfOther(conversation: string): Promise<void> {
    if (this.#view.conversation !== conversation) await this.show(conversation);
  }

  /** The last conversation of this place or, if there is none, a new one. */
  async #resume(): Promise<void> {
    this.begin();
    const turn = this.#turn;
    const { spot } = this.#view;
    if (spot === null) return;
    const reply = await this.#service.conversations({ about: spot.about, limit: 1 });
    const [last] = reply.kind === "ok" ? reply.value.conversations : [];
    if (turn === this.#turn && last !== undefined) await this.show(last.conversation);
  }

  // The conversations.

  /** A new one. */
  begin(): void {
    this.#turn++;
    this.#blankOf = this.#view.spot?.about ?? null;
    this.#show({ mode: "talk", conversation: crypto.randomUUID(), messages: [], reading: "known", isGone: false, loose: null });
  }

  /** Opens one that there is. */
  async show(conversation: string): Promise<void> {
    const turn = ++this.#turn;
    const isSame = conversation === this.#view.conversation;
    this.#show({ mode: "talk", conversation, reading: "asking", isGone: false, ...(isSame ? {} : { messages: [], loose: null }) });
    const reply = await this.#service.conversation(conversation);
    if (turn !== this.#turn) return;
    if (isGone(reply)) {
      const { live, unsent } = this.#view;
      // The first question of a conversation that did not arrive is only here.
      if (conversation === live?.asked.conversation || conversation === unsent?.asked.conversation) return this.#show({ messages: [], reading: "known" });
      // Another device deleted it.
      this.begin();
      return this.#show({ isGone: true });
    }
    this.#show(reply.kind === "ok" ? { messages: this.#beforeLive(conversation, reply.value.messages), reading: "known" } : { reading: "unknown" });
  }

  /** Without the question that is being answered, which goes with its answer. */
  #beforeLive(conversation: string, messages: readonly ConversationMessage[]): readonly ConversationMessage[] {
    const { live } = this.#view;
    const question = live?.asked.conversation === conversation ? questionIn(messages, live.asked) : undefined;
    return question === undefined ? messages : messages.slice(0, messages.indexOf(question));
  }

  /** All of them, the one with the last message first. */
  async showList(): Promise<void> {
    this.#show({ mode: "list", list: { ...this.#view.list, state: "asking" } });
    const conversations: Listed[] = [];
    for (let before: string | null | undefined; before !== null;) {
      const reply = await this.#service.conversations({ limit: PAGE, ...(before === undefined ? {} : { before }) });
      if (reply.kind !== "ok") return this.#show({ list: { ...this.#view.list, state: "unknown" } });
      conversations.push(...reply.value.conversations);
      before = reply.value.next;
    }
    this.#show({ list: { state: "known", conversations } });
  }

  backToTalk(): void {
    this.#show({ mode: "talk", erased: null, eraseProblem: null });
  }

  async erase({ conversation, reference, last, question }: Listed): Promise<void> {
    const stamp = this.#stamped();
    const reply = await this.#service.erase({ ...stamp, field: "conversation", reference, conversation, basedOn: last, value: { deleted: true } });
    if (reply.kind === "ok") {
      this.#show({ erased: { conversation, question, changeId: stamp.changeId }, eraseProblem: null });
      if (conversation === this.#view.conversation) {
        this.begin();
        this.#show({ mode: "list" });
      }
    } else this.#show({ erased: null, eraseProblem: reply.kind === "refused" ? reply.code : "lost" });
    await this.showList();
  }

  async bringBack(): Promise<void> {
    const { erased } = this.#view;
    if (erased === null) return;
    const reply = await this.#service.undo({ ...this.#stamped(), undoes: erased.changeId });
    if (reply.kind !== "ok") return this.#show({ eraseProblem: reply.kind === "refused" ? reply.code : "lost" });
    this.#show({ erased: null, eraseProblem: null });
    await this.showList();
  }

  // Asking.

  write(change: Partial<Draft>): void {
    this.#hasWritten = true;
    const draft = { ...this.#view.draft, ...change };
    this.#draft.save(draft);
    this.#show({ draft });
  }

  /** Sends what is in the field. */
  async send(): Promise<void> {
    const { draft, live, unsent, conversation, reading, spot } = this.#view;
    const text = composed(draft);
    // One that did not arrive waits for the person to say what to do with it: the next one would take its place.
    if (text === "" || live !== null || unsent?.asked.conversation === conversation || reading !== "known" || spot === null || !canAsk(this.standing)) return;
    this.#hasWritten = true;
    this.#show({ draft: emptyDraft });
    await this.#ask(text, spot);
  }

  /** Asks in the open conversation, about what is on the screen unless it says something else. What cannot be sent now, or would be the first thing to go out, waits in the field. */
  async say(text: string, spot: Spot | null = this.#view.spot): Promise<void> {
    const { isTold, live, unsent, reading } = this.#view;
    if (isTold && live === null && unsent === null && reading === "known" && spot !== null && canAsk(this.standing)) return this.#ask(text, spot);
    this.#put(text);
  }

  /** The same from a button somewhere on the screen, which opens the panel and says what it is about. */
  async askAbout(text: string, spot: Spot): Promise<void> {
    // A button that is pressed twice asks once.
    if (this.#coming === text || this.#view.live?.asked.text === text) return;
    this.#coming = text;
    await this.#goTo(spot);
    this.#coming = null;
    // One can be on another screen by now.
    await this.say(text, spot);
  }

  /** Leaves the beginning of a question in the field, for the person to go on. */
  async offer(text: string, spot: Spot): Promise<void> {
    await this.#goTo(spot);
    this.#put(text);
  }

  async #goTo(spot: Spot): Promise<void> {
    const isKnown = this.#view.connection === "here";
    this.#show({ isOpen: true, mode: "talk", spot });
    const preparing = this.prepare();
    if (!isKnown) await preparing;
    await this.#comeHere();
  }

  #put(text: string): void {
    const { draft } = this.#view;
    if (!draft.text.includes(text.trim())) this.write(joined(draft, { text, passage: "" }));
  }

  /** The person sends again what did not arrive. */
  async sendAgain(): Promise<void> {
    const { unsent, live, reading } = this.#view;
    // Without the messages that there are, it could not be told apart later from an older one with the same words.
    if (unsent === null || live !== null || reading !== "known") return;
    if (unsent.problem?.code === "deleted-conversation" || unsent.problem?.code === DELETED_ELSEWHERE) this.begin();
    await this.#ask(unsent.asked.text, unsent.asked, unsent.asked.id);
  }

  /** What did not arrive goes back to the field, before what is there. */
  change(): void {
    const { unsent, draft } = this.#view;
    if (unsent === null) return;
    this.write(joined(partsOf(unsent.asked.text), draft));
    this.#letGo(unsent.asked);
    this.#show({ unsent: null });
  }

  /** Stops the answer. What had arrived is kept. */
  async cut(): Promise<void> {
    const { live } = this.#view;
    if (live === null) return;
    const connection = this.#connection;
    const reply = live.phase === "sending" ? null : await this.#service.cancel(live.asked.conversation);
    // Without the service, the connection itself: when it is lost, the service stops too.
    if (reply?.kind !== "ok" || !reply.value.cancelled) connection.abort();
  }

  /** Stops the one that another tab or device is asking. */
  async cutOther(): Promise<void> {
    const answering = this.#view.state?.answering;
    if (answering == null) return;
    await this.#service.cancel(answering);
    await this.look();
  }

  async #ask(text: string, { program, about, title }: Spot, id: string = crypto.randomUUID()): Promise<void> {
    this.#turn++;
    const { conversation, messages } = this.#view;
    const asked: Outgoing = { id, conversation, program, about, title, text, after: messages.at(-1)?.message ?? null };
    this.#connection = new AbortController();
    const { signal } = this.#connection;
    this.#show({ live: begin(asked), unsent: null, loose: null, isGone: false, isTold: true });
    // It is of this tab before another one can see it, and it is kept before the field is empty for good.
    await this.#have(id);
    if (this.#isStopped) return;
    this.#kept.goes(asked);
    this.#kept.tell();
    if (this.#hasWritten) this.#draft.save(this.#view.draft);
    await Promise.race([this.#handOver(), new Promise<void>((resolve) => { signal.addEventListener("abort", () => resolve(), { once: true }); })]);
    if (signal.aborted) return this.#comesBack({ asked, problem: null });
    const { deviceId, contentFingerprint } = this.#stamp();
    const utcOffset = utcOffsetAt(Date.now());
    const end = await this.#service.ask({
      conversation, program, about, text, deviceId, ...(contentFingerprint === null ? {} : { contentFingerprint }), ...(utcOffset === null ? {} : { utcOffset }),
    }, signal, (event) => this.#hear(asked, event));
    if (this.#isStopped || this.#view.live?.asked !== asked) return;
    if (end.kind === "refused") this.#comesBack({ asked, problem: end.problem });
    else await this.#findOut(asked);
  }

  #hear(asked: Outgoing, event: AnswerEvent): void {
    const { live } = this.#view;
    if (live?.asked !== asked || this.#isStopped) return;
    if (event.kind === "ended") return this.#finish(live, event);
    // It is in the study from here on.
    if (event.kind === "sent") this.#letGo(asked);
    this.#show({ live: follow(live, event) });
  }

  #finish({ asked, sent, text }: Live, { answer, problem }: Extract<AnswerEvent, { kind: "ended" }>): void {
    this.#letGo(asked);
    if (answer?.by === "tutor") {
      const { answers, about, title, occurredAt, utcOffset } = answer;
      const question: ConversationMessage = { by: "person", text: asked.text, message: answers, about, title, occurredAt, utcOffset };
      this.#show({
        live: null, ...(sent === null ? {} : { sent: new Map([...this.#view.sent, [answers, sent]]) }),
        ...(this.#view.conversation === asked.conversation ? { messages: [...this.#view.messages, question, answer] } : {}),
      });
      // What is being read can be from before the answer.
      if (this.#view.conversation === asked.conversation && this.#view.reading !== "known") void this.show(asked.conversation);
    } else this.#show({ live: null, loose: { asked, text, problem, sent } });
    void this.look();
  }

  /** Nothing of it was kept, so it is the person who says what to do with it. */
  #comesBack(unsent: Unsent): void {
    this.#show({ live: null, unsent });
    void this.look();
  }

  /** The connection was cut, and nobody knows how far the question got. It is read until it is known, and it is not sent again. */
  async #findOut(asked: Outgoing): Promise<void> {
    this.#show({ live: { ...(this.#view.live ?? begin(asked)), phase: "lost" } });
    for (let tries = 0; !this.#isStopped; tries++) {
      const state = await this.#service.state();
      if (state.kind === "ok" && state.value.answering !== asked.conversation) {
        const reply = await this.#service.conversation(asked.conversation);
        if (reply.kind === "ok" || isGone(reply)) return this.#settle(asked, reply.kind === "ok" ? reply.value.messages : null);
      }
      await this.#pause(tries);
    }
  }

  /** `messages` are those of its conversation, or null if there is no such one. */
  #settle(asked: Outgoing, messages: readonly ConversationMessage[] | null): void {
    if (this.#view.conversation === asked.conversation) this.#show({ messages: messages ?? [], reading: "known" });
    const question = messages === null ? undefined : questionIn(messages, asked);
    if (question === undefined) {
      // One that had something and is not there was deleted, and then nobody knows whether the question arrived.
      const wasThere = messages === null && (asked.after !== null || (this.#view.live?.sent ?? null) !== null);
      return this.#comesBack({ asked, problem: wasThere ? { code: DELETED_ELSEWHERE, message: "" } : null });
    }
    const sent = this.#view.live?.sent ?? null;
    this.#letGo(asked);
    this.#show({ live: null, ...(sent === null ? {} : { sent: new Map([...this.#view.sent, [question.message, sent]]) }) });
    void this.look();
  }

  async #pause(tries: number): Promise<void> {
    const { between } = this.#pauses;
    await new Promise<void>((resolve) => {
      this.#hurry = resolve;
      setTimeout(resolve, between[Math.min(tries, between.length - 1)]);
    });
  }

  #stamped() {
    const { deviceId, contentFingerprint } = this.#stamp();
    const now = Date.now();
    const utcOffset = utcOffsetAt(now);
    return { changeId: crypto.randomUUID(), deviceId, occurredAt: now, ...(contentFingerprint === null ? {} : { contentFingerprint }), ...(utcOffset === null ? {} : { utcOffset }) };
  }

  #show(change: Partial<TalkView>): void {
    this.#view = { ...this.#view, ...change };
    for (const listener of this.#listeners) listener();
  }
}

function isGone(reply: Reply<unknown>): boolean {
  return reply.kind === "refused" && reply.code === "unknown-conversation";
}
