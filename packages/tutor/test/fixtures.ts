import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { TestContext } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { conversationsInMemory, Tutor, type AnswerEvent, type ConversationStore, type StudyContext, type TutorMessage, type TutorOptions } from "../src/index.ts";
import type { Script } from "./fake-engine.ts";

export const LAUNCHER = fileURLToPath(new URL("fake-launcher.ts", import.meta.url));

export const context: StudyContext = { programme: "Física y Matemática", chapter: "Feynman I, capítulo 12" };

interface AskInTest {
  readonly context?: StudyContext;
  readonly conversation?: string;
  readonly signal?: AbortSignal;
  readonly onEvent?: (event: AnswerEvent) => void;
}

export interface Desk {
  readonly tutor: Tutor;
  readonly conversations: ConversationStore;
  /** That of the engine is inside it. */
  readonly folder: string;
  /** In the conversation "c", unless told otherwise. */
  ask(text: string, options?: AskInTest): Promise<TutorMessage>;
}

export interface DeskOptions {
  /** What is wrong with the engine: see `fault` in fake-engine.ts. */
  readonly fault?: object;
  readonly limits?: TutorOptions["limits"];
  readonly conversations?: ConversationStore;
}

export function desk(t: TestContext, { fault, limits, conversations = conversationsInMemory() }: DeskOptions = {}): Desk {
  const folder = mkdtempSync(join(tmpdir(), "atril-tutor-"));
  mkdirSync(join(folder, "installed"));
  if (fault !== undefined) writeFileSync(join(folder, "installed", "fake.json"), JSON.stringify(fault));
  const tutor = new Tutor({
    folder: join(folder, "engine"),
    conversations,
    engine: { launcher: LAUNCHER, provider: join(folder, "installed", "provider") },
    ...(limits === undefined ? {} : { limits }),
  });
  t.after(async () => {
    await tutor.close();
    rmSync(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  });
  return {
    tutor, conversations, folder,
    ask: (text, { context: screen = context, conversation = "c", ...options } = {}) =>
      tutor.ask({ conversation, about: "activity:physics.newtons-laws", text, context: screen }, options),
  };
}

/** A question that makes the engine send these records. */
export function script(what: Script): string {
  return `guion ${JSON.stringify(what)}`;
}

export interface EngineSeen {
  readonly pid: number;
  readonly cwd: string;
  readonly args: readonly string[];
  readonly environmentNames: readonly string[];
  /** Which question it is for this process, from 1. */
  readonly question: number;
}

export async function look({ ask }: Pick<Desk, "ask">): Promise<EngineSeen> {
  return JSON.parse((await ask("quién sos")).text);
}

export function isAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

/** Waits for something that happens in another process. The limit of the test ends it. */
export async function until(condition: () => boolean): Promise<void> {
  while (!condition()) await delay(20);
}
