import { fork, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { commandToRecover, type Places } from "./advice.ts";
import { backupState, keepStudy, type BackupFolders } from "./backup.ts";
import { aheadCopy, newerCopies, type BackupsAnswer } from "./protocol.ts";
import { readOutside } from "./outside-copy.ts";
import { StorageError, storageErrorCodes } from "./storage.ts";

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;

/** What the process that makes the copies is told. */
export const copyTask = z.strictObject({ dataDirectory: z.string(), second: z.string().optional(), time: z.int(), onlySecond: z.boolean() });

const comparison = { apart: z.int(), ahead: aheadCopy, newer: newerCopies };
const failed = z.strictObject({ status: z.literal("failed"), code: z.enum(storageErrorCodes), message: z.string() });
const outcome = z.discriminatedUnion("status", [
  z.strictObject({ status: z.literal("made"), file: z.string(), changes: z.int(), notDeleted: z.array(z.string()).readonly(), ...comparison }),
  z.strictObject({ status: z.literal("unchanged"), file: z.string(), changes: z.int(), ...comparison }),
  z.strictObject({ status: z.literal("nothing-recorded"), ...comparison }),
]);
const secondOutcome = z.discriminatedUnion("status", [...outcome.options, failed]);
const copyAnswer = z.discriminatedUnion("status", [
  z.strictObject({ status: z.literal("tried"), main: outcome, second: secondOutcome.nullable() }),
  z.strictObject({ status: z.literal("tried-second"), second: secondOutcome }),
  failed,
]);
export type CopyAnswer = z.infer<typeof copyAnswer>;

/** What the last try says of a folder. */
interface Result {
  failure: string | null;
  notDeleted: number;
}
const WELL: Result = { failure: null, notDeleted: 0 };

export interface DailyCopiesOptions extends Places {
  /** Where whoever sends the copies to another place writes how it went. */
  outsideFile?: string;
  now: () => number;
  log: (line: string) => void;
}

/** Makes the copies when it starts and then every day. It looks each hour, because the computer can sleep in between. */
export class DailyCopies {
  readonly #folders: BackupFolders;
  readonly #recoverCommand: string;
  readonly #outsideFile: string | undefined;
  readonly #now: () => number;
  readonly #log: (line: string) => void;
  readonly #timer: NodeJS.Timeout;
  #running: ChildProcess | undefined;
  #isStopped = false;
  #lastTry = 0;
  #results: { main: Result; second: Result } = { main: WELL, second: WELL };

  private constructor({ now, log, outsideFile, ...places }: DailyCopiesOptions) {
    const { dataDirectory, second } = places;
    this.#folders = { dataDirectory, ...(second === undefined ? {} : { second }) };
    this.#recoverCommand = commandToRecover(places);
    this.#outsideFile = outsideFile;
    this.#now = now;
    this.#log = log;
    this.#timer = setInterval(() => void this.#makeIfDue(), HOUR_MS);
  }

  /** Fails if the study is damaged: writing more on it would make it worse. */
  static async start(options: DailyCopiesOptions): Promise<DailyCopies> {
    const copies = new DailyCopies(options);
    const failure = await copies.#make(false);
    if (failure?.code !== "damaged") return copies;
    await copies.stop();
    throw failure;
  }

  state(): BackupsAnswer {
    const { main, second } = backupState(this.#folders);
    return {
      main: { ...main, ...this.#results.main }, second: second === null ? null : { ...second, ...this.#results.second },
      lastTry: new Date(this.#lastTry).toISOString(), recoverCommand: this.#recoverCommand, outside: readOutside(this.#outsideFile),
    };
  }

  /** Keeps the answer that the person knows what the study does not have. False if no copy has that branch. */
  keep(branch: string): boolean {
    return keepStudy(this.#folders, (copy) => copy.branch?.digest === branch);
  }

  /** What an interrupted copy leaves is deleted by the next one. */
  async stop(): Promise<void> {
    this.#isStopped = true;
    clearInterval(this.#timer);
    const running = this.#running;
    if (running === undefined) return;
    const ended = once(running, "exit");
    if (running.exitCode === null && running.signalCode === null && running.kill()) await ended;
  }

  /** After a failure it tries again each hour: the other disk may be back. */
  async #makeIfDue(): Promise<void> {
    if (this.#running !== undefined) return;
    const passed = this.#now() - this.#lastTry;
    // A clock that was ahead and is corrected goes back. It cannot be known how long ago the last one was, so it makes another.
    const isDue = passed < 0 || passed >= DAY_MS || this.#results.main.failure !== null;
    if (isDue || this.#results.second.failure !== null) await this.#make(!isDue);
  }

  /** Never fails: what goes wrong is in the log and in the state, so that the learner can see it. */
  async #make(onlySecond: boolean): Promise<StorageError | undefined> {
    if (!onlySecond) this.#lastTry = this.#now();
    const answer = await this.#ask(onlySecond);
    if (this.#isStopped) return undefined;
    if (answer.status === "failed") {
      this.#results = { ...this.#results, main: { failure: answer.code, notDeleted: 0 } };
      this.#log(`The copy failed. ${answer.message}`);
      return new StorageError(answer.code, answer.message);
    }
    const main = answer.status === "tried" ? this.#resultOf("copy", answer.main) : this.#results.main;
    this.#results = { main, second: answer.second === null ? WELL : this.#resultOf("second copy", answer.second) };
    return undefined;
  }

  async #ask(onlySecond: boolean): Promise<CopyAnswer> {
    const task: z.infer<typeof copyTask> = { ...this.#folders, time: this.#now(), onlySecond };
    // Without the options of this process, which are not for that one, and without opening a window. One that hangs, for example on a
    // disk that does not answer, is ended after an hour, so that it counts as a failure and is tried again.
    const child = fork(fileURLToPath(new URL("backup-process.ts", import.meta.url)), [JSON.stringify(task)], {
      execArgv: [], windowsHide: true, silent: true, timeout: HOUR_MS,
    });
    this.#running = child;
    let said = "";
    child.stderr?.setEncoding("utf8").on("data", (text: string) => { said += text; });
    let answer: unknown;
    child.on("message", (message) => { answer = message; });
    try {
      await Promise.all([once(child, "close"), once(child, "disconnect")]);
      if (answer === undefined) return { status: "failed", code: "failed", message: `The process that makes it ended without an answer. ${said}` };
      return copyAnswer.parse(answer);
    } catch (error) {
      return { status: "failed", code: "failed", message: error instanceof Error ? error.message : String(error) };
    } finally {
      this.#running = undefined;
    }
  }

  #resultOf(name: string, tried: z.infer<typeof secondOutcome>): Result {
    if (tried.status === "failed") {
      this.#log(`The ${name} failed. ${tried.message}`);
      return { failure: tried.code, notDeleted: 0 };
    }
    if (tried.apart > 0) this.#log(`Next to the ${name} there are ${tried.apart} with changes that this study does not have. They are never deleted.`);
    if (tried.newer.length > 0) this.#log(`Next to the ${name} there are ${tried.newer.length} of a newer version of Atril, which this one cannot read. They are never deleted.`);
    if (tried.status !== "made" || tried.notDeleted.length === 0) return WELL;
    this.#log(`After the ${name}, these old ones could not be deleted: ${tried.notDeleted.join(", ")}.`);
    return { failure: null, notDeleted: tried.notDeleted.length };
  }
}
