import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import { StringDecoder } from "node:string_decoder";
import { descendants } from "./process-tree.ts";
import { decodeRecord, isRecord, type EngineCommand, type EngineEvent, type EngineImage, type EngineResponse } from "./engine-records.ts";

/**
 * - `unavailable`: the engine could not be started.
 * - `exited`: the engine process ended while something was still expected from it.
 * - `deadline`: no answer in time. The engine may still be busy, so close this client.
 * - `rejected`: the engine is healthy and refused the command.
 * - `protocol`: the engine wrote something that is not a record.
 */
export type EngineErrorKind = "unavailable" | "exited" | "deadline" | "rejected" | "protocol";

export class EngineError extends Error {
  override readonly name = "EngineError";
  readonly kind: EngineErrorKind;

  /** `message` can quote the engine's stderr: show it to the developer, but log only `kind`. */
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

export interface EnginePrompt {
  readonly message: string;
  readonly images?: readonly EngineImage[];
}

interface ActiveRun {
  readonly events: EngineEvent[];
  readonly onEvent: ((event: EngineEvent) => void) | undefined;
  readonly settled: PromiseWithResolvers<void>;
}

const STDERR_TAIL_CHARS = 2_000;
const STDERR_DRAIN_MS = 200;
const KILL_MS = 30_000;

/** One engine process and its conversation. It runs one prompt at a time. */
export class EngineClient {
  readonly #child: ChildProcessWithoutNullStreams;
  readonly #exited = Promise.withResolvers<void>();
  readonly #pending = new Map<string, PromiseWithResolvers<unknown>>();
  readonly #decoder = new StringDecoder("utf8");
  #partialLine = "";
  #stderrTail = "";
  #nextId = 1;
  #run: ActiveRun | undefined;
  #failure: EngineError | undefined;

  private constructor(launch: EngineLaunch) {
    this.#child = spawn(launch.command, launch.args, { cwd: launch.cwd, env: launch.env, stdio: "pipe", windowsHide: true });
    this.#child.stdout.on("data", (chunk: Buffer) => this.#readChunk(chunk));
    this.#child.stderr.on("data", (chunk: Buffer) => {
      this.#stderrTail = (this.#stderrTail + chunk.toString("utf8")).slice(-STDERR_TAIL_CHARS);
    });
    // A write to a dead engine fails here; the exit handler is the one that reports the cause.
    this.#child.stdin.on("error", () => {});
    this.#child.once("error", (cause) => {
      this.#fail(new EngineError("unavailable", `could not start ${launch.command}: ${cause.message}`, { cause }));
      this.#exited.resolve();
    });
    this.#child.once("exit", (code, signal) => void this.#onExit(code, signal));
  }

  static start(launch: EngineLaunch): EngineClient {
    return new EngineClient(launch);
  }

  get pid(): number | undefined {
    return this.#child.pid;
  }

  async request(command: EngineCommand, deadlineMs: number): Promise<unknown> {
    return withDeadline(this.#send(command), deadlineMs, command.type);
  }

  /** Resolves with every event of the run once the engine will not continue by itself. */
  async run(prompt: EnginePrompt, deadlineMs: number, onEvent?: (event: EngineEvent) => void): Promise<readonly EngineEvent[]> {
    if (this.#run) throw new EngineError("rejected", "a run is already active");
    const run: ActiveRun = { events: [], onEvent, settled: Promise.withResolvers() };
    run.settled.promise.catch(() => {}); // the failure is also delivered through the pending request
    this.#run = run;
    try {
      await withDeadline(this.#execute(prompt, run), deadlineMs, "prompt");
      return run.events;
    } finally {
      this.#run = undefined;
    }
  }

  /**
   * Closing stdin is the engine's orderly shutdown, and it reaches the real engine process behind
   * the launcher. The process tree is killed only when that takes longer than `graceMs`.
   */
  async close(graceMs: number): Promise<"closed" | "killed"> {
    this.#child.stdin.end();
    try {
      await withDeadline(this.#exited.promise, graceMs, "close");
      return "closed";
    } catch {
      await this.#killTree();
      await withDeadline(this.#exited.promise, KILL_MS, "kill");
      return "killed";
    }
  }

  async #execute(prompt: EnginePrompt, run: ActiveRun): Promise<void> {
    const data = await this.#send({ type: "prompt", ...prompt });
    if (isRecord(data) && data["disposition"] === "handled") return;
    await run.settled.promise;
  }

  #send(command: EngineCommand): Promise<unknown> {
    if (this.#failure) return Promise.reject(this.#failure);
    const id = `req-${this.#nextId++}`;
    const reply = Promise.withResolvers<unknown>();
    this.#pending.set(id, reply);
    this.#child.stdin.write(`${JSON.stringify({ id, ...command })}\n`);
    return reply.promise;
  }

  /** Not `readline`: it also splits on U+2028 and U+2029, which are valid inside a JSON string. */
  #readChunk(chunk: Buffer): void {
    const lines = (this.#partialLine + this.#decoder.write(chunk)).split("\n");
    this.#partialLine = lines.pop() ?? "";
    for (const line of lines) this.#readLine(line);
  }

  #readLine(line: string): void {
    let record: EngineEvent | EngineResponse | undefined;
    try {
      record = decodeRecord(line);
    } catch {
      // Neither the line nor the parser's error, which quotes it: both can hold study content.
      this.#fail(new EngineError("protocol", `the engine wrote a line of ${line.length} characters that is not a record`));
      return;
    }
    if (record?.kind === "response") this.#onResponse(record);
    else if (record) this.#onEvent(record);
  }

  #onResponse(response: EngineResponse): void {
    const reply = response.id === undefined ? undefined : this.#pending.get(response.id);
    if (response.id === undefined || !reply) return;
    this.#pending.delete(response.id);
    if (response.outcome.ok) reply.resolve(response.outcome.data);
    else reply.reject(new EngineError("rejected", response.outcome.error));
  }

  #onEvent(event: EngineEvent): void {
    if (!this.#run) return;
    this.#run.events.push(event);
    this.#run.onEvent?.(event);
    if (event.kind === "settled") this.#run.settled.resolve();
  }

  async #onExit(code: number | null, signal: NodeJS.Signals | null): Promise<void> {
    this.#child.stdin.end(); // if only the launcher died, this is what makes the engine behind it leave
    // The cause is usually the last thing written to stderr, and it can arrive after the exit.
    await withDeadline(new Promise((resolve) => this.#child.stderr.once("close", resolve)), STDERR_DRAIN_MS, "stderr").catch(() => {});
    this.#fail(new EngineError("exited", `the engine exited (${signal ?? `code ${code}`}): ${this.#stderrTail.trim()}`));
    this.#exited.resolve();
  }

  /** The first failure is the cause; later ones are its consequences. */
  #fail(error: EngineError): void {
    this.#failure ??= error;
    for (const reply of this.#pending.values()) reply.reject(this.#failure);
    this.#pending.clear();
    this.#run?.settled.reject(this.#failure);
  }

  /** `kill()` alone ends only the launcher and can leave the engine behind it running. */
  async #killTree(): Promise<void> {
    try {
      const behindLauncher = this.#child.pid === undefined ? [] : await descendants(this.#child.pid);
      for (const pid of behindLauncher) killIfAlive(pid);
    } finally {
      this.#child.kill("SIGKILL");
    }
  }
}

function killIfAlive(pid: number): void {
  try {
    process.kill(pid, "SIGKILL");
  } catch {
    // It ended by itself after the listing.
  }
}

async function withDeadline<T>(work: Promise<T>, deadlineMs: number, label: string): Promise<T> {
  const deadline = Promise.withResolvers<never>();
  const timer = setTimeout(
    () => deadline.reject(new EngineError("deadline", `no answer to ${label} within ${deadlineMs} ms`)),
    deadlineMs,
  );
  try {
    return await Promise.race([work, deadline.promise]);
  } finally {
    clearTimeout(timer);
  }
}
