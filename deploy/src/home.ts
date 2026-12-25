import { mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

/** How long it waits for a file that another program is reading. */
const REPLACE_MS = 3000;

/** Something that the person can solve. Its message is in Spanish, and they read it as it is. */
export class Problem extends Error {}

/** Where Atril is installed. The study is somewhere else: see `Config`. */
export interface Home {
  folder: string;
  config: string;
  /** Which release is in use. */
  state: string;
  releases: string;
  /** The last times that the service fell or could not start. */
  errors: string;
  /** Only there when it fell too many times and nothing starts it again. */
  gaveUp: string;
  /** A copy of the study with which a new release is tried. Only there meanwhile. */
  rehearsal: string;
  /** All about the copies in GitHub. Only this user can read it. */
  github: string;
  /** Where the engine of the tutor works. The service makes it when it is first used, and it holds nothing of the study. */
  tutor: string;
  launcher: string;
  command: string;
  /** Whether it is the one of the person, and not one of a test. */
  isUsual: boolean;
}

export interface Releases {
  active: string;
  previous: string | null;
  /** The copy of the study made just before the active one took the place of the previous one. */
  copyBefore: string | null;
}

/** What a release says of itself in `release.json`, the last file to be written. A folder without it is half done. */
export interface Release {
  id: string;
  builtAt: string;
  commit: string;
  hasUncommitted: boolean;
  /** Which tables its service knows. An older service cannot open a study of a newer one. */
  databaseVersion: number;
  /** A digest of the files that each part depends on, to know what changed. */
  sources: Readonly<Record<string, string>>;
  /** The digests with which the tests of each part last passed. A release can be made without testing it. */
  tested: Readonly<Record<string, string>>;
  /** The folder of the repository that made it, to say from where to update. */
  from?: string;
}

/** `ATRIL_HOME` is for tests, and for the launcher, which knows where it is. */
export function homeFrom(environment: Readonly<Record<string, string | undefined>>): Home {
  const local = environment["LOCALAPPDATA"];
  const usual = local === undefined ? undefined : join(local, "Programs", "Atril");
  const folder = environment["ATRIL_HOME"] ?? usual;
  if (folder === undefined) throw new Problem("Windows no dice cuál es tu carpeta de programas (falta LOCALAPPDATA).");
  return {
    folder, config: join(folder, "config.json"), state: join(folder, "releases.json"), releases: join(folder, "releases"),
    errors: join(folder, "errors.json"), gaveUp: join(folder, "gave-up.json"), rehearsal: join(folder, "rehearsal"), github: join(folder, "github"), tutor: join(folder, "tutor"), launcher: join(folder, "atril.mjs"), command: join(folder, "atril.cmd"),
    isUsual: folder === usual,
  };
}

export function readReleases({ state }: Home): Releases | undefined {
  const found = readJson(state);
  if (found === undefined) return undefined;
  const { active, previous, copyBefore } = fieldsOf(found, state);
  if (typeof active !== "string" || !isStringOrNull(previous) || !isStringOrNull(copyBefore)) throw unreadable(state);
  return { active, previous, copyBefore };
}

export function folderOf({ releases }: Home, id: string): string {
  return join(releases, id);
}

export function readRelease(folder: string): Release | undefined {
  const file = join(folder, "release.json");
  const found = readJson(file);
  if (found === undefined) return undefined;
  const { id, builtAt, commit, hasUncommitted, databaseVersion, sources, tested, from } = fieldsOf(found, file);
  if (typeof id !== "string" || typeof builtAt !== "string" || typeof commit !== "string" || typeof hasUncommitted !== "boolean" ||
    typeof databaseVersion !== "number") throw unreadable(file);
  return {
    id, builtAt, commit, hasUncommitted, databaseVersion, sources: digestsFrom(sources, file), tested: digestsFrom(tested, file),
    ...(typeof from === "string" ? { from } : {}),
  };
}

function digestsFrom(value: unknown, file: string): Record<string, string> {
  return Object.fromEntries(Object.entries(fieldsOf(value, file)).filter((entry): entry is [string, string] => typeof entry[1] === "string"));
}

/** The names of the releases, whole or not, the newest first. */
export function releasesIn({ releases }: Home): string[] {
  return orIfMissing(() => readdirSync(releases), []).sort().reverse();
}

export function readJson(file: string): unknown {
  const text = orIfMissing(() => readFileSync(file, "utf8"), undefined);
  if (text === undefined) return undefined;
  try {
    return JSON.parse(text);
  } catch {
    throw unreadable(file);
  }
}

/** It is on the disk before it takes the place of the old one, so a power cut leaves one or the other, and never half of it. */
export function writeWhole(file: string, text: string): void {
  mkdirSync(dirname(file), { recursive: true });
  const partial = `${file}.partial`;
  writeFileSync(partial, text, { flush: true });
  putInPlace(partial, file);
}

/** Windows refuses to replace a file while another program reads it, as `estado` or an antivirus do for a moment. */
function putInPlace(partial: string, file: string): void {
  const limit = Date.now() + REPLACE_MS;
  for (;;) {
    try {
      return renameSync(partial, file);
    } catch (error) {
      const isTaken = error instanceof Error && "code" in error && (error.code === "EPERM" || error.code === "EACCES" || error.code === "EBUSY");
      if (!isTaken || Date.now() > limit) throw error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
    }
  }
}

export function writeJson(file: string, value: unknown): void {
  writeWhole(file, `${JSON.stringify(value, undefined, 2)}\n`);
}

export function fieldsOf(value: unknown, file: string): Readonly<Record<string, unknown>> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) throw unreadable(file);
  return Object.fromEntries(Object.entries(value));
}

export function isStringOrNull(value: unknown): value is string | null {
  return value === null || typeof value === "string";
}

export function unreadable(file: string): Problem {
  return new Problem(`No puedo entender el archivo ${file}.`);
}

function orIfMissing<T, U>(read: () => T, otherwise: U): T | U {
  try {
    return read();
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return otherwise;
    throw error;
  }
}
