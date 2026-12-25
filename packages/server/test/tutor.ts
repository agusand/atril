import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { TestContext } from "node:test";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import type { ServiceOptions } from "../src/index.ts";
import { answerEvent, conversationAnswer, conversationsAnswer, tutorAnswer } from "../src/protocol.ts";
import { DEVICE, type Files, type Workspace } from "./fixtures.ts";
import { plan } from "./plan.ts";
import { served, type Served } from "./served.ts";

/** The stand-in for Gentle Shell with which the tutor is tested: what is asked selects what it does. */
const LAUNCHER = fileURLToPath(new URL("../../tutor/test/fake-launcher.ts", import.meta.url));

export const force = "activity:physics.what-is-a-force";
export const phase = "phase:career/what-a-force-does";
export const career = "program:career";

export type Event = ReturnType<typeof answerEvent.parse>;
export type Ended = Extract<Event, { kind: "ended" }>;

export interface Tutored extends Served {
  /** Sends a question about the programme "career" and gives the answer as it arrives. */
  live: (question: Record<string, unknown>, signal?: AbortSignal) => Promise<Response>;
  /** Asks and waits until it ends. */
  ask: (text: string, more?: Record<string, unknown>) => Promise<{ conversation: string; events: Event[]; ended: Ended }>;
  tutor: () => Promise<ReturnType<typeof tutorAnswer.parse>>;
  read: (conversation: string) => Promise<ReturnType<typeof conversationAnswer.parse>["conversation"]>;
  list: (query?: string) => Promise<ReturnType<typeof conversationsAnswer.parse>>;
}

export interface TutoredOptions {
  /** What is wrong with the engine: see `fault` in fake-engine.ts. */
  fault?: object;
  limits?: NonNullable<ServiceOptions["tutor"]>["limits"];
  service?: (place: Workspace) => Partial<ServiceOptions>;
}

/** Where the engine of a service is, with a stand-in for it. */
export function fakeTutor({ dataDirectory }: Workspace, { fault, limits }: Pick<TutoredOptions, "fault" | "limits"> = {}): NonNullable<ServiceOptions["tutor"]> {
  const folder = join(dataDirectory, "..", "tutor");
  mkdirSync(join(folder, "installed"), { recursive: true });
  if (fault !== undefined) writeFileSync(join(folder, "installed", "fake.json"), JSON.stringify(fault));
  return {
    folder: join(folder, "engine"), engine: { launcher: LAUNCHER, provider: join(folder, "installed", "provider") }, ...(limits === undefined ? {} : { limits }),
  };
}

export async function tutored(t: TestContext, files: Files = plan, { service: more, ...options }: TutoredOptions = {}): Promise<Tutored> {
  const place = await served(t, files, (own) => ({ tutor: fakeTutor(own, options), ...more?.(own) }));
  const { get, service } = place;
  const live: Tutored["live"] = (question, signal) => fetch(new URL("/api/1/tutor/questions", service.url), {
    method: "POST", headers: { "content-type": "application/json" }, ...(signal === undefined ? {} : { signal }),
    body: JSON.stringify({ conversation: randomUUID(), program: "career", about: force, deviceId: DEVICE, contentFingerprint: service.study.content.fingerprint(), utcOffset: -180, ...question }),
  });
  return {
    ...place, live,
    ask: async (text, question = {}) => {
      const conversation = String(question["conversation"] ?? randomUUID());
      const events = await eventsOf(await live({ text, ...question, conversation }));
      const ended = events.at(-1);
      assert.ok(ended?.kind === "ended", JSON.stringify(ended));
      return { conversation, events, ended };
    },
    tutor: async () => tutorAnswer.parse(await (await get("/api/1/tutor")).json()),
    read: async (conversation) => conversationAnswer.parse(await (await get(`/api/1/conversations/${conversation}`)).json()).conversation,
    list: async (query = "") => conversationsAnswer.parse(await (await get(`/api/1/conversations${query}`)).json()),
  };
}

/** All the events of an answer, once it ended. */
export async function eventsOf(response: Response): Promise<Event[]> {
  if (response.status !== 200) assert.fail(`${response.status} ${await response.text()}`);
  return (await response.text()).split("\n").filter((line) => line !== "").map((line) => answerEvent.parse(JSON.parse(line)));
}

/** Reads an answer until the tutor said "uno ", which is all that it says of those that do not end. Then `rest` gives all of it. */
export async function begun(response: Response): Promise<{ rest: () => Promise<Event[]> }> {
  assert.equal(response.status, 200);
  const reader = response.body?.pipeThrough(new TextDecoderStream()).getReader();
  let arrived = "";
  const more = async (): Promise<boolean> => {
    const { done, value = "" } = await reader?.read() ?? { done: true };
    arrived += value;
    return !done;
  };
  while (!arrived.includes("uno ")) assert.ok(await more(), arrived);
  return { rest: async () => {
    while (await more());
    return eventsOf(new Response(arrived));
  } };
}

/** Waits for something that happens in another process. The limit of the test ends it. */
export async function until(condition: () => boolean | Promise<boolean>): Promise<void> {
  while (!await condition()) await delay(20);
}

/** What went with a question, by its name. */
export function sentIn(events: readonly Event[]): Readonly<Record<string, { text: string; isPrivate: boolean }>> {
  const [sent] = events;
  assert.ok(sent?.kind === "sent");
  return Object.fromEntries(sent.parts.map(({ name, text, isPrivate }) => [name, { text, isPrivate }]));
}

export function isAlive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
}

export const said = (events: readonly Event[]): string => events.map((event) => (event.kind === "text" ? event.text : "")).join("");
