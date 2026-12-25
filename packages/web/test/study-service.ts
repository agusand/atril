import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import { startService, type Service, type ServiceOptions } from "server";
import { Keeper, type KeeperOptions } from "../src/saving/keeper.ts";
import { serviceAt, type Ask } from "../src/saving/service.ts";
import { Shelf, stampOf, type Paper, type Vault } from "../src/saving/shelf.ts";
import type { Program } from "../src/study/study-session.ts";
import { OWN } from "./repository.ts";

/** The stand-in for Gentle Shell with which the tutor is tested: what is asked selects what it does. */
const LAUNCHER = fileURLToPath(new URL("../../tutor/test/fake-launcher.ts", import.meta.url));

/** What a browser keeps, which its tabs share, and everything that can happen to it. */
export interface Browser {
  paper: Paper;
  vault: Vault | null;
  /** No room, or no permission to keep anything. */
  isFull: boolean;
  isForbidden: boolean;
  /** The vault does not finish what it is writing. */
  isVaultSlow: boolean;
  /** How long the vault takes to say what it has. */
  readingMs: number;
  /** What a crash would leave of the paper from now on: Chrome takes its time to write it to the disk. */
  flush: () => void;
  crash: () => void;
  /** "Delete the data of this site". */
  clear: () => void;
  /** How many changes wait. */
  size: () => number;
}

export function browser(): Browser {
  let [kept, onDisk] = [new Map<string, string>(), new Map<string, string>()];
  const safe = new Map<string, string>();
  const allow = (): void => { if (self.isForbidden) throw new Error("SecurityError"); };
  const self: Browser = {
    isFull: false, isForbidden: false, isVaultSlow: false, readingMs: 0,
    paper: {
      get: (key) => { allow(); return kept.get(key) ?? null; },
      set: (key, value) => { allow(); if (self.isFull) throw new Error("QuotaExceededError"); kept.set(key, value); },
      remove: (key) => { allow(); kept.delete(key); },
      keys: () => { allow(); return [...kept.keys()]; },
    },
    vault: {
      read: async () => {
        await new Promise((resolve) => setTimeout(resolve, self.readingMs));
        return new Map(safe);
      },
      write: async (batch) => {
        await new Promise((resolve) => setTimeout(resolve, 1));
        if (self.isVaultSlow) return new Promise(() => {});
        for (const [key, raw] of batch) {
          if (raw === null) safe.delete(key);
          else if (stampOf(raw) > stampOf(safe.get(key) ?? "")) safe.set(key, raw);
        }
      },
    },
    flush: () => { onDisk = new Map(kept); },
    crash: () => { kept = new Map(onDisk); },
    clear: () => { kept.clear(); safe.clear(); },
    size: () => [...kept].filter(([key, raw]) => key.startsWith("atril/change/") && !/^\d+-$/.test(raw)).length,
  };
  return self;
}

/** How a tab is opened. `wire` is only of this tab. */
interface TabOptions {
  now?: () => number;
  isCut?: () => boolean;
  wire?: Desk["wire"];
  programs?: readonly Program[];
  contentFingerprint?: string | null;
  pauses?: Partial<NonNullable<KeeperOptions["pauses"]>>;
  /** Told each time that it takes its turn to send. */
  onTurn?: () => void;
  /** What to do with it before it opens. */
  before?: (keeper: Keeper) => void;
}

export interface Desk {
  /** Stops the service, and starts it again with the same data in the same address. */
  stop: () => Promise<void>;
  start: (contentDirectory?: string) => Promise<void>;
  service: () => Service;
  /** Keeps the study as it is now, and puts it back later in the place of the last one. The service must be stopped. */
  remember: () => void;
  putBack: () => void;
  /** Opens the application in a browser: a tab. */
  tab: (kept: Browser, options?: TabOptions) => Promise<Keeper>;
  /** What happens to each request, to break it on purpose. */
  wire: { through: (request: () => Promise<Response>, method: string, path: string) => Promise<Response> };
}

/** What is wrong with the stand-in for the engine, as `fault` in fake-engine.ts of the tutor, and how long to wait for it to start. */
export type Fault = Readonly<Record<string, unknown>> & { startMs?: number };

/** Where the engine of the tutor is, with a stand-in for it. */
function fakeTutor(folder: string, { startMs, ...fault }: Fault): NonNullable<ServiceOptions["tutor"]> {
  const installed = join(folder, "installed");
  mkdirSync(installed);
  writeFileSync(join(installed, "fake.json"), JSON.stringify(fault));
  return { folder: join(folder, "engine"), engine: { launcher: LAUNCHER, provider: join(installed, "provider") }, ...(startMs === undefined ? {} : { limits: { startMs } }) };
}

/**
 * The real service, on a free port and with a study of its own in the temporary folder. `content` is the directory from which the programs
 * were made. With a `tutor`, it has one, whose engine is a stand-in.
 */
export async function desk(t: TestContext, programs: readonly Program[], { tutor, content = OWN }: { tutor?: Fault; content?: string } = {}): Promise<Desk> {
  const folder = mkdtempSync(join(tmpdir(), "atril-web-"));
  const contentDirectory = fileURLToPath(new URL(`../../../${content}`, import.meta.url));
  const options = {
    dataDirectory: join(folder, "study"), contentDirectory, webDirectory: folder, log: () => {}, ...(tutor === undefined ? {} : { tutor: fakeTutor(folder, tutor) }),
  };
  let running: Service | undefined = await startService({ ...options, port: 0, create: true });
  const { url } = running;
  const tabs: Keeper[] = [];
  const wire: Desk["wire"] = { through: (request) => request() };
  const stop = async (): Promise<void> => { await running?.stop(); running = undefined; };
  t.after(async () => {
    for (const tab of tabs) tab.stop();
    await stop();
    rmSync(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 });
  });
  const locks = new WeakMap<Browser, Promise<void>>();
  const asked = (isCut: () => boolean, own: Desk["wire"]): Ask => (path, init) => (isCut() ? Promise.reject(new TypeError("fetch failed"))
    : own.through(() => wire.through(() => fetch(new URL(path, url), init), init?.method ?? "GET", path), init?.method ?? "GET", path));
  const [study, older] = [join(folder, "study", "personal.db"), join(folder, "older.db")];
  return {
    stop, wire, remember: () => copyFileSync(study, older), putBack: () => copyFileSync(older, study),
    start: async (contentDirectory = options.contentDirectory) => { running = await startService({ ...options, contentDirectory, port: Number(new URL(url).port) }); },
    service: () => { if (running === undefined) throw new Error("It is stopped."); return running; },
    tab: async (kept, { now = Date.now, isCut = () => false, wire: own = { through: (request: () => Promise<Response>) => request() }, programs: shown = programs, contentFingerprint = null, pauses = {}, onTurn, before } = {}) => {
      const keeper = new Keeper({
        programs: shown, contentFingerprint, shelf: new Shelf(kept.paper, kept.vault, { patienceMs: 100 }), service: serviceAt(asked(isCut, own)), now,
        pauses: { writing: 20, turning: 10, between: [15, 30], checking: 1e6, ...pauses },
        exclusive: (work) => {
          onTurn?.();
          const turn = (locks.get(kept) ?? Promise.resolve()).then(work);
          locks.set(kept, turn.catch(() => {}));
          return turn;
        },
      });
      tabs.push(keeper);
      before?.(keeper);
      await keeper.open();
      return keeper;
    },
  };
}

/** Waits until something is true, or fails saying what was not. */
export async function until(what: string, isTrue: () => boolean): Promise<void> {
  for (let i = 0; i < 400; i++) {
    if (isTrue()) return;
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
  throw new Error(`It did not happen: ${what}`);
}
