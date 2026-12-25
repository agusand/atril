import { randomUUID } from "node:crypto";
import type { ConversationStore, TutorMessage } from "./conversation.ts";
import { ADDED_BY_CLAUDE, engineMessage, LONGEST_QUESTION, type SentPart } from "./engine-message.ts";
import { Engine, TUTOR_MODEL, type EngineLimits } from "./engine/engine.ts";
import { engineLaunch, findEngine, type EngineFiles } from "./engine/launch.ts";
import { TutorProblem } from "./problem.ts";
import type { StudyContext } from "./study-context.ts";

export interface TutorOptions {
  /** Only for the engine, outside the repository. It is created, and can be deleted while the tutor is closed. */
  readonly folder: string;
  readonly conversations: ConversationStore;
  /** For tests. */
  readonly engine?: EngineFiles;
  /** For tests. */
  readonly limits?: Partial<TutorLimits>;
}

export interface TutorLimits extends EngineLimits {
  /** How long the engine waits for another question before it is closed. */
  readonly idleMs: number;
}

const LIMITS: TutorLimits = { startMs: 90_000, replyMs: 20_000, answerMs: 300_000, cancelMs: 5_000, closeMs: 5_000, idleMs: 600_000 };

export interface Question {
  readonly conversation: string;
  /** A typed reference to what is being studied. */
  readonly about: string;
  readonly text: string;
  readonly context: StudyContext;
}

export type AnswerEvent =
  /** What goes with the question, to show it when the person asks for it. `addedByClaude` says what Atril does not put there. */
  | { readonly kind: "sent"; readonly parts: readonly SentPart[]; readonly addedByClaude: string }
  /** The engine was closed: it takes several seconds more. */
  | { readonly kind: "starting" }
  | { readonly kind: "thinking" }
  | { readonly kind: "text"; readonly text: string }
  /** See `attempts` in `TutorMessage`. */
  | { readonly kind: "attempt"; readonly what: string };

export interface AskOptions {
  readonly signal?: AbortSignal;
  readonly onEvent?: (event: AnswerEvent) => void;
}

/** One question at a time. The engine runs only while it is in use. */
export class Tutor {
  readonly #options: TutorOptions;
  readonly #limits: TutorLimits;
  #engine: Promise<Engine> | undefined;
  /** The end of the engine before: two at once would share a folder. */
  #leaving: Promise<void> = Promise.resolve();
  #idle: NodeJS.Timeout | undefined;
  #asking: Promise<unknown> | undefined;
  /** Something of the engine was not as closed as it has to be. Another one would be the same, so there is no other. */
  #isUnsafe = false;
  readonly #closing = new AbortController();

  constructor(options: TutorOptions) {
    this.#options = options;
    this.#limits = { ...LIMITS, ...options.limits };
  }

  /** Starts the engine before it is needed, as when the person opens the tutor. Fails with a `TutorProblem`. */
  async prepare(): Promise<void> {
    this.#refuseIfOff();
    try {
      await this.#ready();
    } finally {
      if (this.#asking === undefined) this.#waitForMore();
    }
  }

  /**
   * Gives the answer once it is kept, complete or cancelled. Fails with a `TutorProblem` whose message is for the person; what had
   * arrived is then kept too. The question is kept before the engine sees it.
   */
  async ask(question: Question, options: AskOptions = {}): Promise<TutorMessage> {
    this.#refuseIfOff();
    if (this.#asking !== undefined) throw new TutorProblem("busy");
    if (question.text.trim() === "") throw new TutorProblem("empty-question");
    if (question.text.length > LONGEST_QUESTION) throw new TutorProblem("long-question");
    clearTimeout(this.#idle);
    const asking = this.#answer(question, options);
    this.#asking = asking.catch(() => undefined);
    try {
      return await asking;
    } finally {
      this.#asking = undefined;
      this.#waitForMore();
    }
  }

  /** Cancels what is being answered and ends when no process of the engine is left. */
  async close(): Promise<void> {
    this.#closing.abort();
    await this.#asking;
    clearTimeout(this.#idle);
    await this.#letGo();
  }

  #refuseIfOff(): void {
    if (this.#closing.signal.aborted) throw new TutorProblem("closed");
    if (this.#isUnsafe) throw new TutorProblem("unsafe");
  }

  async #answer({ conversation, about, text, context }: Question, { signal, onEvent }: AskOptions): Promise<TutorMessage> {
    const { conversations } = this.#options;
    const message = engineMessage(context, conversations.read(conversation), text);
    const id = randomUUID();
    conversations.add({ id, conversation, about, at: Date.now(), by: "person", text });
    const tell = (event: AnswerEvent): void => {
      try {
        onEvent?.(event);
      } catch {
        // Whoever listened is gone, such as a closed page. The answer goes on, and is kept.
      }
    };
    tell({ kind: "sent", parts: message.parts, addedByClaude: ADDED_BY_CLAUDE });

    let said = "";
    const attempts: string[] = [];
    const cancelled = signal === undefined ? this.#closing.signal : AbortSignal.any([signal, this.#closing.signal]);
    const keep = (ending: TutorMessage["ending"]): TutorMessage => {
      const answer: TutorMessage = {
        id: randomUUID(), conversation, about, at: Date.now(), by: "tutor", answers: id, text: said, ending, attempts, model: TUTOR_MODEL,
      };
      conversations.add(answer);
      return answer;
    };
    try {
      if (this.#engine === undefined) tell({ kind: "starting" });
      const engine = await unlessAborted(this.#ready(), cancelled);
      if (engine !== undefined) {
        tell({ kind: "thinking" });
        await engine.answer(message.text, cancelled, {
          onText: (more) => {
            if (cancelled.aborted) return;
            said += more;
            tell({ kind: "text", text: more });
          },
          onAttempt: (what) => {
            attempts.push(what);
            tell({ kind: "attempt", what });
          },
        });
      }
    } catch (error) {
      this.#letGo().catch(() => undefined); // The next question waits for it, and so does closing.
      const problem = error instanceof TutorProblem ? error : new TutorProblem("engine-failed", { cause: error });
      // An engine that did not stop when asked was closed instead: for the person it is the same.
      if (cancelled.aborted && problem.code !== "unsafe") return keep("cancelled");
      keep(problem.code);
      throw problem;
    }
    return keep(cancelled.aborted ? "cancelled" : "complete");
  }

  async #ready(): Promise<Engine> {
    const present = this.#engine;
    const engine = await present;
    if (engine?.isUsable) return engine;
    // It ended by itself while nobody was asking.
    if (present !== undefined && this.#engine === present) this.#letGo().catch(() => undefined);
    // Converted in the promise that they share, so that everyone who waits for this start gets the same.
    const starting = (this.#engine ??= this.#start().catch((error: unknown) => {
      throw error instanceof TutorProblem ? error : new TutorProblem("could-not-start", { cause: error });
    }));
    try {
      return await starting;
    } catch (error) {
      if (this.#engine === starting) this.#engine = undefined;
      throw error;
    }
  }

  async #start(): Promise<Engine> {
    await this.#leaving;
    if (this.#isUnsafe) throw new TutorProblem("unsafe"); // The one before did something while it was closing.
    const launch = engineLaunch(this.#options.engine ?? findEngine(), this.#options.folder);
    return Engine.start(launch, this.#limits, this.#closing.signal, () => {
      this.#isUnsafe = true;
      this.#letGo().catch(() => undefined);
    });
  }

  #waitForMore(): void {
    clearTimeout(this.#idle);
    if (this.#closing.signal.aborted) return;
    this.#idle = setTimeout(() => void this.#letGo().catch(() => undefined), this.#limits.idleMs);
    this.#idle.unref();
  }

  /** Closes the engine, if there is one. */
  #letGo(): Promise<void> {
    const engine = this.#engine;
    this.#engine = undefined;
    if (engine !== undefined) this.#leaving = engine.then((started) => started.close(), () => undefined);
    return this.#leaving;
  }
}

/** Undefined when `signal` came first. The work goes on by itself. */
async function unlessAborted<T>(work: Promise<T>, signal: AbortSignal): Promise<T | undefined> {
  const aborted = Promise.withResolvers<undefined>();
  const stop = (): void => aborted.resolve(undefined);
  signal.addEventListener("abort", stop, { once: true });
  if (signal.aborted) stop();
  work.catch(() => undefined);
  try {
    return await Promise.race([aborted.promise, work]);
  } finally {
    signal.removeEventListener("abort", stop);
  }
}
