import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import type { Readable } from "node:stream";
import { StringDecoder } from "node:string_decoder";
import { decodeRecord, type EngineCommand, type EngineEvent, type EngineResponse, type EngineState } from "./records.ts";

/**
 * - `unavailable`: the engine could not be started.
 * - `exited`: the engine process ended.
 * - `deadline`: no answer in time.
 * - `rejected`: the engine is healthy and refused the command.
 * - `protocol`: the engine wrote something that could not be read. It is killed.
 *
 * After any of them but `rejected`, the client can only be closed.
 */
export type EngineErrorKind = "unavailable" | "exited" | "deadline" | "rejected" | "protocol";

export class EngineError extends Error {
  override readonly name = "EngineError";
  readonly kind: EngineErrorKind;

  /** `message` can quote what the engine wrote, which can be private: log only `kind`. */
  constructor(kind: EngineErrorKind, message: string, options?: ErrorOptions) {
    super(message, options);
    this.kind = kind;
  }
}

export interface EngineLaunch {
  readonly command: string;
  readonly args: readonly string[];
  readonly cwd: string;
  readonly env: NodeJS.ProcessEnv;
}

export interface RunOptions {
  readonly deadlineMs: number;
  /** How long the engine has to stop once `signal` asks for it. */
  readonly cancelMs: number;
  readonly signal: AbortSignal;
}

/** The longest records that it writes have a whole answer and its question, which are some hundred thousand characters. */
const LONGEST_LINE = 4_000_000;
const STDERR_TAIL_CHARS = 2_000;
const STDERR_DRAIN_MS = 200;
const KILL_MS = 30_000;

/** One engine process. It runs one prompt at a time. */
export class EngineClient {
  readonly #child: ChildProcessWithoutNullStreams;
  /** Every process that holds the output of the engine ended, also the one behind the launcher. */
  readonly #gone = Promise.withResolvers<void>();
  readonly #pending = new Map<string, PromiseWithResolvers<EngineState | undefined>>();
  readonly #onEvent: (event: EngineEvent) => void;
  readonly #decoder = new StringDecoder("utf8");
  /** The pieces of a line that has not ended. Joining them each time would take longer with each piece. */
  #line: string[] = [];
  #lineLength = 0;
  #stderrTail = "";
  #nextId = 1;
  /** Ends with the run that is going on. */
  #settled: PromiseWithResolvers<void> | undefined;
  /** False once it wrote something that could not be read. */
  #isReadable = true;
  #failure: EngineError | undefined;
  #closing: Promise<void> | undefined;

  /** `onEvent` gets every event until the process ends, also those outside a run and after a failure. */
  constructor(launch: EngineLaunch, onEvent: (event: EngineEvent) => void) {
    this.#onEvent = onEvent;
    this.#child = spawn(launch.command, launch.args, { cwd: launch.cwd, env: launch.env, stdio: "pipe", windowsHide: true });
    readInTurns(this.#child.stdout, (chunk) => this.#readChunk(chunk));
    readInTurns(this.#child.stderr, (chunk) => {
      this.#stderrTail = (this.#stderrTail + chunk.toString("utf8")).slice(-STDERR_TAIL_CHARS);
    });
    // A write to a dead engine fails here; the exit handler is the one that reports the cause.
    this.#child.stdin.on("error", () => undefined);
    this.#child.once("error", (cause) => {
      this.#fail(new EngineError("unavailable", `could not start ${launch.command}: ${cause.message}`, { cause }));
      this.#gone.resolve();
    });
    this.#child.once("exit", (code, signal) => {
      this.#child.stdin.end(); // If only the launcher died, this is what makes the engine behind it leave.
      // The cause is usually the last thing written to stderr, and it can arrive after the exit.
      setTimeout(() => this.#fail(new EngineError("exited", `the engine exited (${signal ?? `code ${code}`}): ${this.#stderrTail.trim()}`)), STDERR_DRAIN_MS);
    });
    this.#child.once("close", () => this.#gone.resolve());
  }

  get isUsable(): boolean {
    return this.#failure === undefined && this.#closing === undefined && this.#child.exitCode === null;
  }

  request(command: EngineCommand, deadlineMs: number): Promise<EngineState | undefined> {
    return this.#within(this.#send(command), deadlineMs, command.type);
  }

  /** Ends when the engine will not continue by itself: because it finished, or because `signal` stopped it. */
  async run(message: string, { deadlineMs, cancelMs, signal }: RunOptions): Promise<void> {
    if (this.#settled) throw new EngineError("rejected", "a run is already active");
    const settled = Promise.withResolvers<void>();
    settled.promise.catch(() => undefined); // The failure also arrives through the pending request.
    this.#settled = settled;
    const accepted = this.#send({ type: "prompt", message });
    // An abort that arrives before the engine begins would be lost, so it is sent once the prompt is accepted. The time to stop
    // counts from now, and an engine that does not stop in time fails here, and the run with it.
    const stop = (): void => {
      const aborted = accepted.then(() => this.#send({ type: "abort" }));
      this.#within(Promise.all([aborted, settled.promise]), cancelMs, "abort").catch(() => undefined);
    };
    try {
      signal.addEventListener("abort", stop, { once: true });
      if (signal.aborted) stop();
      await this.#within(accepted, deadlineMs, "prompt");
      await this.#within(settled.promise, deadlineMs, "prompt");
    } finally {
      signal.removeEventListener("abort", stop);
      this.#settled = undefined;
    }
  }

  /**
   * Closing stdin is the engine's orderly shutdown, and it reaches the real engine behind the launcher. What is still there after
   * `graceMs` is killed. It ends when no process is left, and fails when one is.
   */
  close(graceMs: number): Promise<void> {
    this.#closing ??= this.#close(graceMs);
    return this.#closing;
  }

  /** On Windows the processes that a Node process started end with it, so this one takes along the engine and what is behind it. */
  kill(): void {
    this.#child.kill("SIGKILL");
  }

  async #close(graceMs: number): Promise<void> {
    this.#child.stdin.end();
    if (await endsWithin(this.#gone.promise, graceMs)) return;
    this.kill();
    if (!(await endsWithin(this.#gone.promise, KILL_MS))) throw new EngineError("deadline", "a process of the engine is still running");
  }

  #send(command: EngineCommand): Promise<EngineState | undefined> {
    if (this.#failure) return Promise.reject(this.#failure);
    const id = `req-${this.#nextId++}`;
    const reply = Promise.withResolvers<EngineState | undefined>();
    this.#pending.set(id, reply);
    this.#child.stdin.write(`${JSON.stringify({ id, ...command })}\n`);
    return reply.promise;
  }

  /** Not `readline`: it also splits on U+2028 and U+2029, which are valid inside a JSON string. */
  #readChunk(chunk: Buffer): void {
    // What comes after is still taken from it: that is how it is known when it ended.
    if (!this.#isReadable) return;
    const [first = "", ...others] = this.#decoder.write(chunk).split("\n");
    this.#keep(first);
    for (const piece of others) {
      this.#readLine(this.#line.join(""));
      this.#line = [];
      this.#lineLength = 0;
      this.#keep(piece);
    }
    if (this.#lineLength > LONGEST_LINE) {
      this.#line = [];
      this.#giveUp("the engine wrote a line without end");
    }
  }

  #keep(piece: string): void {
    this.#line.push(piece);
    this.#lineLength += piece.length;
  }

  /** Nothing that a line says can get out of here as an error: it would end the whole process, and not only the question. */
  #readLine(line: string): void {
    if (!this.#isReadable) return;
    try {
      const record = decodeRecord(line);
      if (record?.kind === "response") this.#onResponse(record);
      else if (record) {
        this.#onEvent(record);
        if (record.kind === "settled") this.#settled?.resolve();
      }
    } catch (error) {
      // Neither the line nor the message of the error, which can quote it: both can hold what the person wrote.
      this.#giveUp(`a line of ${line.length} characters could not be read (${error instanceof Error ? error.name : typeof error})`);
    }
  }

  #giveUp(reason: string): void {
    this.#isReadable = false;
    this.#fail(new EngineError("protocol", reason));
    this.kill();
  }

  #onResponse({ id, outcome }: EngineResponse): void {
    const reply = id === undefined ? undefined : this.#pending.get(id);
    if (id === undefined || !reply) return;
    this.#pending.delete(id);
    if (outcome.ok) reply.resolve(outcome.state);
    else reply.reject(new EngineError("rejected", outcome.error));
  }

  /** The first failure is the cause; later ones are its consequences. */
  #fail(error: EngineError): void {
    this.#failure ??= error;
    for (const reply of this.#pending.values()) reply.reject(this.#failure);
    this.#pending.clear();
    this.#settled?.reject(this.#failure);
  }

  /** An engine that is late can still be busy with that, so nothing else is asked of it. */
  async #within<T>(work: Promise<T>, deadlineMs: number, label: string): Promise<T> {
    const timer = setTimeout(() => this.#fail(new EngineError("deadline", `no answer to ${label} within ${deadlineMs} ms`)), deadlineMs);
    try {
      return await work;
    } finally {
      clearTimeout(timer);
    }
  }
}

/** An engine that writes without rest would keep everything else in this process waiting, so the rest has its turn after each piece. */
function readInTurns(output: Readable, read: (chunk: Buffer) => void): void {
  output.on("error", () => undefined); // The end of the process says the cause.
  output.on("data", (chunk: Buffer) => {
    output.pause();
    read(chunk);
    setImmediate(() => output.resume());
  });
}

async function endsWithin(work: Promise<void>, ms: number): Promise<boolean> {
  const late = Promise.withResolvers<false>();
  const timer = setTimeout(() => late.resolve(false), ms);
  try {
    return await Promise.race([work.then(() => true), late.promise]);
  } finally {
    clearTimeout(timer);
  }
}
