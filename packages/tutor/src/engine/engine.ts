import { TutorProblem } from "../problem.ts";
import { EngineClient, EngineError } from "./client.ts";
import type { TutorLaunch } from "./launch.ts";
import { REACH_COMMAND, REPORT_TOOL, type EngineReach } from "./locks.ts";
import type { EngineEvent, ToolCall, ToolEnd, ToolStart } from "./records.ts";

/** The subscription of the person, and the model with which the tutor was tried (odd/research/tutor-trial.md). Never another. */
const PROVIDER = "claude-bridge";
const MODEL = "claude-opus-5-6";
const THINKING = "high";
export const TUTOR_MODEL = `${PROVIDER}/${MODEL}`;

const LONGEST_ANSWER = 30_000;
const LONGEST_ATTEMPT = 300;
/** No question has so many: the engine is going round in circles. */
const MOST_ATTEMPTS = 20;

export interface EngineLimits {
  readonly startMs: number;
  /** For anything that does not ask the model. */
  readonly replyMs: number;
  readonly answerMs: number;
  readonly cancelMs: number;
  readonly closeMs: number;
}

export interface AnswerListener {
  onText(text: string): void;
  onAttempt(what: string): void;
}

/** Gentle Shell, closed. It remembers nothing: each question takes everything that it needs. */
export class Engine {
  readonly #client: EngineClient;
  readonly #limits: EngineLimits;
  /** What it has to say that it has. */
  readonly #rightReach: string;
  readonly #onUnsafe: () => void;
  #reach: string | undefined;
  #onAnswer: ((event: EngineEvent) => void) | undefined;
  /** Tools that are not ours and started, until our refusal ends them. */
  readonly #running: ToolCall[] = [];
  #unsafe: TutorProblem | undefined;

  private constructor(launch: TutorLaunch, limits: EngineLimits, onUnsafe: () => void) {
    this.#client = new EngineClient(launch, (event) => this.#onEvent(event));
    this.#onUnsafe = onUnsafe;
    this.#rightReach = JSON.stringify({ tools: [REPORT_TOOL], instructions: launch.instructions } satisfies EngineReach);
    this.#limits = limits;
  }

  /**
   * `signal` closes it while it starts. `onUnsafe` says that something was not as closed as it has to be, which can be at any
   * time until the process ends, also without a question. The engine is then already being killed.
   */
  static async start(launch: TutorLaunch, limits: EngineLimits, signal: AbortSignal, onUnsafe: () => void): Promise<Engine> {
    const engine = new Engine(launch, limits, onUnsafe);
    const stop = (): void => void engine.close().catch(() => undefined);
    signal.addEventListener("abort", stop, { once: true });
    if (signal.aborted) stop();
    try {
      await engine.#client.request({ type: "get_state" }, limits.startMs);
      return engine;
    } catch (cause) {
      await engine.close();
      throw new TutorProblem("could-not-start", { cause });
    } finally {
      signal.removeEventListener("abort", stop);
    }
  }

  get isUsable(): boolean {
    return this.#client.isUsable;
  }

  close(): Promise<void> {
    return this.#client.close(this.#limits.closeMs);
  }

  /** Ends when the engine stopped, also when `signal` is what stopped it. After it fails, the engine has to be closed. */
  async answer(message: string, signal: AbortSignal, listener: AnswerListener): Promise<void> {
    await this.#beginAgain();
    if (signal.aborted) return; // Cancelled before the model was asked: nothing goes out.
    let problem: TutorProblem | undefined;
    let length = 0;
    let attempts = 0;
    let isBetweenMessages = false;
    const stopping = new AbortController();
    const stopFor = (found: TutorProblem): void => {
      problem ??= found;
      stopping.abort();
    };
    this.#onAnswer = (event) => {
      switch (event.kind) {
        case "text": {
          if (problem !== undefined) return;
          // What it says before and after using its tool are two messages for the engine, and one answer here.
          const text = isBetweenMessages && length > 0 ? `\n\n${event.text}` : event.text;
          isBetweenMessages = false;
          length += text.length;
          if (length > LONGEST_ANSWER) stopFor(new TutorProblem("long-answer"));
          else listener.onText(text);
          return;
        }
        case "tool-start":
          attempts += 1;
          if (attempts <= MOST_ATTEMPTS) listener.onAttempt(attemptIn(event));
          else stopFor(new TutorProblem("engine-failed", { cause: new Error("too many attempts") }));
          return;
        case "message-end":
          isBetweenMessages = true;
          if (event.model !== TUTOR_MODEL) this.#turnOff(`answered by ${event.model}`);
          else if (event.stopReason === "error") problem ??= problemOfModel(event.error ?? "");
          else if (event.stopReason === "length") problem ??= new TutorProblem("long-answer");
          return;
        case "tool-end":
        case "reach":
        case "settled":
      }
    };
    const { answerMs, cancelMs } = this.#limits;
    try {
      await this.#client.run(message, { deadlineMs: answerMs, cancelMs, signal: AbortSignal.any([signal, stopping.signal]) });
    } catch (cause) {
      problem ??= problemOfEngine(cause);
    } finally {
      this.#onAnswer = undefined;
    }
    if (this.#running.length > 0) this.#turnOff("a tool that is not ours started, and nothing says that it was refused");
    // What is unsafe counts more than whatever else happened.
    if (this.#unsafe) throw this.#unsafe;
    if (problem) throw problem;
    if (length === 0 && !signal.aborted) throw new TutorProblem("engine-failed", { cause: new Error("the answer was empty") });
  }

  /** A clean session, with the model that has to be and nothing within its reach. Gentle Shell sets its own at each beginning. */
  async #beginAgain(): Promise<void> {
    const { replyMs } = this.#limits;
    this.#reach = undefined;
    try {
      await this.#client.request({ type: "new_session" }, replyMs);
      await this.#client.request({ type: "set_model", provider: PROVIDER, modelId: MODEL }, replyMs);
      await this.#client.request({ type: "set_thinking_level", level: THINKING }, replyMs);
      const state = await this.#client.request({ type: "get_state" }, replyMs);
      // It is a command of our extension and does not reach the model. The notice comes before the reply.
      await this.#client.request({ type: "prompt", message: `/${REACH_COMMAND}` }, replyMs);
      if (state?.model !== TUTOR_MODEL || state.thinking !== THINKING) throw new Error("the engine did not take the model");
    } catch (cause) {
      throw this.#unsafe ?? new TutorProblem("could-not-start", { cause });
    }
    if (this.#reach !== this.#rightReach) this.#turnOff(`it says that it has ${this.#saidReach()}`);
    if (this.#unsafe) throw this.#unsafe;
  }

  #saidReach(): string {
    return this.#reach?.slice(0, 500) ?? "nothing";
  }

  #onEvent(event: EngineEvent): void {
    if (event.kind === "reach") this.#reach = event.reach;
    if (event.kind === "tool-start" || event.kind === "tool-end") this.#watch(event);
    this.#onAnswer?.(event);
  }

  /** A tool that is not ours is unsafe since it starts, unless our refusal ends it. One that failed also ran. */
  #watch(event: ToolStart | ToolEnd): void {
    if (event.tool === REPORT_TOOL) return;
    if (event.kind === "tool-start") {
      this.#running.push(event);
      if (this.#onAnswer === undefined) this.#turnOff("a tool started without a question");
      return;
    }
    const started = this.#running.findIndex(({ id, tool }) => id !== undefined && id === event.id && tool !== undefined && tool === event.tool);
    if (event.isRefused && started >= 0) this.#running.splice(started, 1);
    else this.#turnOff("a tool that is not ours ran");
  }

  /** At once and without waiting for it: whatever it is doing has to stop. */
  #turnOff(why: string): void {
    if (this.#unsafe) return;
    this.#unsafe = new TutorProblem("unsafe", { cause: new Error(why) });
    this.#client.kill();
    this.#onUnsafe();
  }
}

function attemptIn({ tool, request }: ToolStart): string {
  if (tool === REPORT_TOOL) return request?.slice(0, LONGEST_ATTEMPT) ?? "Pidió algo que el tutor no puede hacer, sin decir qué.";
  return tool === undefined ? "Quiso usar una herramienta sin nombre." : `Quiso usar «${tool.slice(0, LONGEST_ATTEMPT)}».`;
}

function problemOfEngine(cause: unknown): TutorProblem {
  return new TutorProblem(cause instanceof EngineError && cause.kind === "deadline" ? "too-slow" : "engine-failed", { cause });
}

/** The provider gives its reasons only as text. One that is not recognized is a failure like any other. */
function problemOfModel(reason: string): TutorProblem {
  const cause = new Error(reason);
  if (/\/login|not logged in|oauth|authenticat|\b401\b/i.test(reason)) return new TutorProblem("signed-out", { cause });
  if (/usage limit|hit your .{0,20}limit|limit reached|rate.?limit|\b429\b/i.test(reason)) return new TutorProblem("no-quota", { cause });
  return new TutorProblem("engine-failed", { cause });
}
