import { problems, Tutor, TutorProblem, type AnswerEvent, type ConversationStore, type ProblemCode, type TutorOptions } from "tutor";
import type { AskRequest, ConversationMessage, TutorState, TutorTrouble } from "./protocol.ts";
import { StorageError } from "./storage.ts";
import type { Study } from "./study.ts";
import { studyContext } from "./tutor-context.ts";

/** Where the engine of the tutor works. The rest is for tests. */
export type TutorSettings = Omit<TutorOptions, "conversations">;

export interface TutorDeskOptions {
  study: Study;
  /** Without it the tutor is off. */
  settings: TutorSettings | undefined;
  now: () => number;
  log: (line: string) => void;
}

/** How a question ended. When it was refused nothing was asked, nor kept, and no event came before. */
export type Outcome =
  | { status: "refused"; problem: TutorTrouble }
  /** `answer` is null when it could not be kept. */
  | { status: "ended"; answer: ConversationMessage | null; problem: TutorTrouble | null };

interface Asking {
  request: AskRequest;
  cancel: AbortController;
  hasBegun: boolean;
  answer: ConversationMessage | null;
}

/** How long stopping waits for the tutor. Whoever started the service may end it by force after ten seconds. */
const STOP_MS = 8_000;

/** The tutor cannot be used while one of these is the last that is known of it. */
const TURNS_OFF: ReadonlySet<ProblemCode> = new Set(["closed", "not-installed", "could-not-start", "signed-out", "no-quota", "unsafe"]);
/** Only starting Atril again can change these. */
const FOR_GOOD: ReadonlySet<string> = new Set(["turned-off", "closed", "unsafe"]);

const TURNED_OFF: TutorTrouble = { code: "turned-off", message: "El tutor no está activado en esta instalación de Atril. Todo lo demás funciona igual." };
const NOT_KEPT: TutorTrouble = { code: "not-kept", message: "No pude guardar la respuesta. Copiá lo que te sirva antes de cerrar esto, y fijate si hay lugar en el disco." };
const UNKNOWN_PLACE: TutorTrouble = { code: "unknown-place", message: "El programa de estudio no tiene ese lugar. Volvé a abrir la página." };
const DELETED: TutorTrouble = { code: "deleted-conversation", message: "Esa conversación está borrada. Empezá otra." };

/** The tutor as the service uses it: what it is told, where its conversations are kept, and why it cannot answer. */
export class TutorDesk {
  readonly #study: Study;
  readonly #now: () => number;
  readonly #log: (line: string) => void;
  readonly #tutor: Tutor | undefined;
  #problem: TutorTrouble | null = null;
  #isStarting = false;
  #asking: Asking | undefined;

  constructor({ study, settings, now, log }: TutorDeskOptions) {
    this.#study = study;
    this.#now = now;
    this.#log = log;
    if (settings === undefined) this.#problem = TURNED_OFF;
    else this.#tutor = new Tutor({ ...settings, conversations: this.#conversations() });
  }

  state(): TutorState {
    const problem = this.#problem;
    return {
      status: this.#isStarting ? "starting" : problem === null ? "available" : "off", problem, canAsk: problem === null || !FOR_GOOD.has(problem.code),
      answering: this.#asking?.request.conversation ?? null,
    };
  }

  /** Starts the engine and does not wait for it: `state` says how it goes. */
  prepare(): void {
    if (this.#tutor === undefined || this.#isStarting) return;
    this.#isStarting = true;
    this.#tutor.prepare().then(() => {
      // That it starts says nothing of the account of the person.
      if (this.#problem?.code === "not-installed" || this.#problem?.code === "could-not-start") this.#problem = null;
    }, (error: unknown) => {
      this.#log(`The tutor did not start: ${this.#note(error).code}.`);
    }).finally(() => { this.#isStarting = false; });
  }

  /** `signal` stops it, as when the page is closed. */
  async ask(request: AskRequest, signal: AbortSignal, onEvent: (event: AnswerEvent) => void): Promise<Outcome> {
    if (this.#tutor === undefined) return { status: "refused", problem: TURNED_OFF };
    // The tutor would refuse it too, but the one that is being answered would lose its place here.
    if (this.#asking !== undefined) return { status: "refused", problem: { code: "busy", message: problems.busy } };
    const { conversation, about, text } = request;
    const context = studyContext(request, this.#study);
    if (context === undefined) return { status: "refused", problem: UNKNOWN_PLACE };
    if (this.#study.isDeleted(conversation)) return { status: "refused", problem: DELETED };
    const asking: Asking = { request, cancel: new AbortController(), hasBegun: false, answer: null };
    this.#asking = asking;
    try {
      await this.#tutor.ask({ conversation, about, text, context }, {
        signal: AbortSignal.any([signal, asking.cancel.signal]),
        onEvent: (event) => {
          asking.hasBegun = true;
          onEvent(event);
        },
      });
      if (asking.answer?.by === "tutor" && asking.answer.ending === "complete") this.#problem = null;
      return { status: "ended", answer: asking.answer, problem: null };
    } catch (error) {
      if (error instanceof TutorProblem) {
        const problem = this.#note(error);
        this.#log(`The tutor did not answer: ${problem.code}.`);
        return asking.hasBegun ? { status: "ended", answer: asking.answer, problem } : { status: "refused", problem };
      }
      // Nothing was asked, so it is a failure like that of any other change.
      if (!asking.hasBegun) throw error;
      this.#log(`An answer of the tutor was not kept: ${error instanceof StorageError ? error.code : "failed"}.`);
      return { status: "ended", answer: null, problem: NOT_KEPT };
    } finally {
      this.#asking = undefined;
    }
  }

  /** False when nothing is being answered in that conversation. */
  cancel(conversation: string): boolean {
    if (this.#asking?.request.conversation !== conversation) return false;
    this.#asking.cancel.abort();
    return true;
  }

  /** Cancels what is being answered, which is kept, and closes the engine. It never fails, and does not wait for ever. */
  async close(): Promise<void> {
    if (this.#tutor === undefined) return;
    const late = Promise.withResolvers<string>();
    const timer = setTimeout(() => late.resolve("The tutor did not close in time."), STOP_MS);
    const said = await Promise.race([late.promise, this.#tutor.close().then(() => undefined, () => "A process of the tutor could not be closed.")]);
    clearTimeout(timer);
    if (said !== undefined) this.#log(said);
  }

  /** What it says is for the person. Its cause can quote what was asked, so it goes nowhere. */
  #note(error: unknown): TutorTrouble {
    const code = error instanceof TutorProblem ? error.code : "could-not-start";
    const problem = { code, message: problems[code] };
    if (TURNS_OFF.has(code)) this.#problem = problem;
    return problem;
  }

  /** The study keeps them. It only adds and reads: a message is one change of the journal. */
  #conversations(): ConversationStore {
    return {
      add: ({ id, conversation, about, at: _at, ...value }) => {
        const asking = this.#asking;
        if (asking === undefined) throw new Error("A message came without a question.");
        const { deviceId, contentFingerprint, utcOffset } = asking.request;
        // By the clock of the service, as when it arrives.
        const stored = this.#study.addMessage({
          field: "conversation", changeId: id, deviceId, occurredAt: this.#now(), contentFingerprint, utcOffset, reference: about, conversation, value,
        });
        if (!stored.ok) throw new Error(`The message was refused: ${stored.refusal.code}.`);
        const { title, occurredAt, utcOffset: offset } = stored.change;
        if (value.by === "tutor") asking.answer = { ...value, message: id, about, title, occurredAt, utcOffset: offset };
      },
      read: (conversation) => (this.#study.conversation(conversation)?.messages ?? []).map(({ message: id, title: _title, occurredAt: at, utcOffset: _utcOffset, ...rest }) =>
        ({ ...rest, id, conversation, at })),
    };
  }
}
