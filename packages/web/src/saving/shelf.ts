/** What a browser keeps at once and its tabs share, like `localStorage`. Everything in it can fail: without room, or without permission. */
export interface Paper {
  get: (key: string) => string | null;
  set: (key: string, value: string) => void;
  remove: (key: string) => void;
  keys: () => string[];
}

/** What a browser keeps for sure, but takes a moment. It has each key as the paper, and the newest one stays. */
export interface Vault {
  read: () => Promise<ReadonlyMap<string, string>>;
  /** It ends when it is on the disk. Null takes a key away. */
  write: (batch: ReadonlyMap<string, string | null>) => Promise<void>;
}

/** Everything that the application keeps in the browser begins with this. */
export const PREFIX = "atril/";

/** How long the vault remembers that something was taken away, for a paper that comes back older than it was. */
const MEMORY_MS = 7 * 24 * 60 * 60 * 1000;
/** And the paper, for the other tabs. It is read with every letter, so it has to stay small. */
const PAPER_MS = 10 * 60 * 1000;

/** How long to wait for the vault before going on without it. A computer that is very busy can take more. */
const PATIENCE_MS = 3000;
/** After how many times that, it is something to tell. */
const TOO_LONG = 5;
/** How a browser says that it does not let the page keep anything. Then there is nothing to wait for. */
const FORBIDDEN: ReadonlySet<string> = new Set(["SecurityError", "InvalidStateError", "NotSupportedError"]);

/** What a key had, and from when. A null value is that it was taken away. */
interface Note { stamp: number; value: string | null }

/**
 * Keeps things in two places. The paper has them at once, so closing the page right after a letter loses nothing, and the
 * other tabs see them. But a browser that crashes can lose the last minute of it, so the vault has them too. Each value
 * goes with its time: when both places differ, the newest one is right. What is in neither stays in the memory of the page.
 */
export class Shelf {
  readonly #paper: Paper;
  readonly #vault: Vault | null;
  readonly #now: () => number;
  readonly #patienceMs: number;
  /** What the paper did not take. */
  readonly #memory = new Map<string, string>();
  /** The time of what the vault has for sure. */
  readonly #safe = new Map<string, number>();
  readonly #listeners = new Set<() => void>();
  #pending = new Map<string, string | null>();
  #writing: Promise<void> | null = null;
  #isRecovering = false;
  #isSilent = false;

  constructor(paper: Paper, vault: Vault | null, { now = Date.now, patienceMs = PATIENCE_MS }: { now?: () => number; patienceMs?: number } = {}) {
    this.#paper = paper;
    this.#vault = vault;
    this.#now = now;
    this.#patienceMs = patienceMs;
  }

  /** Whether the vault did not say yet what it has: something can be missing. */
  get isRecovering(): boolean {
    return this.#isRecovering;
  }

  /** Whether it takes too long or could not say it. It happens while another process of the browser, which did not end well, has it. */
  get isSilent(): boolean {
    return this.#isSilent;
  }

  /** Puts together what both places have. If the vault takes long it goes on without it, and does it when the vault answers. */
  async recover(): Promise<void> {
    this.#isRecovering = true;
    const reading = (this.#vault?.read() ?? Promise.resolve(new Map<string, string>())).then((kept) => {
      this.#isSilent = false;
      return kept;
    }, (error: unknown) => {
      this.#isSilent = !(error instanceof Error && FORBIDDEN.has(error.name));
      return new Map<string, string>();
    }).then((kept) => {
      this.#putTogether(kept);
      this.#isRecovering = false;
      this.#tell();
    });
    setTimeout(() => {
      if (!this.#isRecovering) return;
      this.#isSilent = true;
      this.#tell();
    }, this.#patienceMs * TOO_LONG);
    await Promise.race([reading, new Promise((resolve) => setTimeout(resolve, this.#patienceMs))]);
  }

  #putTogether(kept: ReadonlyMap<string, string>): void {
    const old = this.#now() - MEMORY_MS;
    for (const key of new Set([...kept.keys(), ...this.#keysOnPaper()])) {
      const [inVault, here] = [read(kept.get(key)), this.#note(key)];
      const newest = inVault !== null && (here === null || inVault.stamp > here.stamp) ? inVault : here;
      if (newest === null) continue;
      if (newest.value === null && newest.stamp < old) {
        this.#takeFromPaper(key);
        this.#putInVault(key, null);
        continue;
      }
      if (inVault !== null) this.#safe.set(key, inVault.stamp);
      if (newest === inVault) this.#putOnPaper(key, write(newest));
      else this.#putInVault(key, write(newest));
    }
    this.sweep();
  }

  /** Takes from the paper the marks of what was taken away a while ago. */
  sweep(): void {
    for (const key of this.#keysOnPaper()) {
      const note = read(this.#onPaper(key) ?? undefined);
      if (note?.value === null && note.stamp < this.#now() - PAPER_MS) this.#takeFromPaper(key);
    }
  }

  /** Tells when something that was only in the memory of the page got to a safe place, or when the vault said what it has. */
  subscribe(listener: () => void): void {
    this.#listeners.add(listener);
  }

  get(key: string): string | null {
    return this.#note(key)?.value ?? null;
  }

  /** The keys that begin so and have something. */
  keys(beginning: string): string[] {
    return [...new Set([...this.#keysOnPaper(), ...this.#memory.keys()])].filter((key) => key.startsWith(beginning) && this.get(key) !== null);
  }

  set(key: string, value: string): void {
    this.#keep(key, value);
  }

  remove(key: string): void {
    this.#keep(key, null);
  }

  /** Whether somebody took it away on purpose. Otherwise, what is missing was deleted from outside. */
  wasRemoved(key: string): boolean {
    return this.#note(key)?.value === null;
  }

  /** Whether it is only in the memory of this page. */
  isAtRisk(key: string): boolean {
    const raw = this.#memory.get(key);
    return raw !== undefined && (this.#safe.get(key) ?? -1) < (read(raw)?.stamp ?? 0);
  }

  #keep(key: string, value: string | null): void {
    const raw = write({ stamp: Math.max(this.#now(), (this.#note(key)?.stamp ?? 0) + 1), value });
    this.#putOnPaper(key, raw);
    this.#putInVault(key, raw);
  }

  #note(key: string): Note | null {
    const [here, there] = [read(this.#onPaper(key) ?? undefined), read(this.#memory.get(key))];
    return here === null || (there !== null && there.stamp > here.stamp) ? there : here;
  }

  #onPaper(key: string): string | null {
    try {
      return this.#paper.get(key);
    } catch {
      return null;
    }
  }

  #keysOnPaper(): string[] {
    try {
      return this.#paper.keys().filter((key) => key.startsWith(PREFIX));
    } catch {
      return [];
    }
  }

  #putOnPaper(key: string, raw: string): void {
    try {
      this.#paper.set(key, raw);
      this.#memory.delete(key);
    } catch {
      this.#memory.set(key, raw);
    }
  }

  #takeFromPaper(key: string): void {
    try {
      this.#paper.remove(key);
    } catch {
      // Then it was not there.
    }
  }

  #putInVault(key: string, raw: string | null): void {
    if (this.#vault === null) return;
    this.#pending.set(key, raw);
    this.#writing ??= this.#fillVault(this.#vault).finally(() => { this.#writing = null; });
  }

  /** One write at a time. What changes meanwhile goes in the next one, so writing fast does not make a queue. */
  async #fillVault(vault: Vault): Promise<void> {
    while (this.#pending.size > 0) {
      const batch = this.#pending;
      this.#pending = new Map();
      try {
        await vault.write(batch);
      } catch {
        // It goes again with the next one. What is on the paper does not need it, except in a crash.
        this.#pending = new Map([...batch, ...this.#pending]);
        return;
      }
      for (const [key, raw] of batch) this.#safe.set(key, read(raw ?? undefined)?.stamp ?? 0);
      if (this.#memory.size > 0) this.#tell();
    }
  }

  #tell(): void {
    for (const listener of this.#listeners) listener();
  }
}

/** The time and a space before what there is, or the time and a hyphen when it was taken away. Before, there was no time. */
function read(raw: string | undefined): Note | null {
  if (raw === undefined) return null;
  const [, stamp, value] = /^(\d+)(?:-$| ([\s\S]*)$)/.exec(raw) ?? [];
  return stamp === undefined ? { stamp: 0, value: raw } : { stamp: Number(stamp), value: value ?? null };
}

function write({ stamp, value }: Note): string {
  return value === null ? `${stamp}-` : `${stamp} ${value}`;
}

/** From when a kept value is, as the shelf writes it. */
export function stampOf(raw: string): number {
  return read(raw)?.stamp ?? 0;
}

/** What a key holds, if it can be read and is what was expected. */
export function readFrom<Value>(shelf: Pick<Shelf, "get">, key: string, isRight: (value: unknown) => value is Value): Value | null {
  try {
    const value: unknown = JSON.parse(shelf.get(key) ?? "null");
    return isRight(value) ? value : null;
  } catch {
    return null;
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
