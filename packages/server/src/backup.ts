import { closeSync, existsSync, fsyncSync, mkdirSync, openSync, readdirSync, renameSync, rmSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { z } from "zod";
import { holdCopies } from "./data-lock.ts";
import { isInside, volumeOf } from "./folders.ts";
import { checkContents } from "./journal-digest.ts";
import { APPLICATION_ID, MIGRATIONS } from "./personal-schema.ts";
import { Database, StorageError, type StorageErrorCode } from "./storage.ts";

/**
 * How many copies are kept: the last ones, and the last one of each of the last days and months that have any. The last of
 * every year, and those made before a migration, are kept for ever.
 */
const KEPT = { last: 10, days: 14, months: 12 };

const NAME = /^personal-(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z(-before-version-\d+)?\.db$/;
/** What an interrupted copy leaves, and the journal that SQLite may leave next to it. */
const HALF_DONE = /^personal-[\dTZ-]+(?:-before-version-\d+)?\.db\.partial(?:-journal)?$/;

export interface BackupFolders {
  /** Where `personal.db` is. The copies go to `backups`, inside it. */
  dataDirectory: string;
  /** Another folder for the same copies, better on another disk or device. */
  second?: string;
}

export type BackupOutcome =
  | {
      status: "made"; file: string; changes: number;
      /** Old copies that could not be deleted, for example because another program has them open. */
      notDeleted: readonly string[];
      /** How many copies have some change that the study does not have. They are never deleted. */
      apart: number;
    }
  /** The last copy already has everything. */
  | { status: "unchanged"; file: string; changes: number }
  | { status: "nothing-recorded" };

export interface BackupReport {
  main: BackupOutcome;
  /** Null when there is no second folder. */
  second: BackupOutcome | { status: "failed"; code: StorageErrorCode; message: string } | null;
}

export interface CopiesState {
  folder: string;
  /** When the last copy was made, in UTC, according to the clock of that moment. Null when there is none. */
  last: string | null;
  copies: number;
  /** Whether it is on the same volume as the data, so that one failure can take both. */
  sameVolume: boolean;
}

/** The end of a history. Its digest stands for everything before it. */
interface End {
  seq: number;
  digest: string;
}

interface Copy {
  name: string;
  time: string;
  end: End;
  version: number;
}

interface Copies {
  /** Those whose whole history is in the present database, the one with more changes first. The dates do not matter: a clock can be wrong. */
  ours: Copy[];
  /** Those that have something else. */
  apart: Copy[];
}

const endRow = z.object({ seq: z.int(), digest: z.string() });

/** Copies the personal database to its folders, if it is sound and has something new. Fails if the first copy cannot be made. */
export function makeBackups({ dataDirectory, second, now }: BackupFolders & { now: () => number }): BackupReport {
  checkSecond({ dataDirectory, ...(second === undefined ? {} : { second }) });
  const file = join(dataDirectory, "personal.db");
  return withPersonal(file, { recover: true }, (database) => {
    const main = copyInto(database, mainFolder(file), now());
    if (second === undefined) return { main, second: null };
    try {
      return { main, second: copyInto(database, second, now()) };
    } catch (error) {
      if (!(error instanceof StorageError)) throw error;
      return { main, second: { status: "failed", code: error.code, message: error.message } };
    }
  });
}

/** Refuses a second folder that is the first one, or that would be lost with it. */
export function checkSecond({ dataDirectory, second }: BackupFolders): void {
  if (second === undefined || !isInside(second, dataDirectory)) return;
  throw new StorageError("same-folder", `${second} is in the same folder as the data, so it is not a second place. Choose one on another disk or device.`);
}

/**
 * Copies the database as it is before a migration to `version`, next to the other copies. Those copies are never deleted, so
 * a migration that fails each time does not make another of the same data.
 */
export function copyBefore(database: Database, version: number, now: number): void {
  database.checkIntegrity();
  checkContents(database);
  const folder = mainFolder(database.file);
  const suffix = `-before-version-${version}`;
  inCopies(folder, () => {
    const isMade = namesIn(folder).some(({ name }) => name.endsWith(`${suffix}.db`) && orUndefined(() => withPersonal(
      join(folder, name), {}, (copy) => copy.version() === database.version() && endOf(copy)?.digest === endOf(database)?.digest,
    )) === true);
    if (!isMade) copyAs(database, folder, now, suffix);
  });
}

export function backupState({ dataDirectory, second }: BackupFolders): { main: CopiesState; second: CopiesState | null } {
  const file = join(dataDirectory, "personal.db");
  const state = (folder: string): CopiesState => {
    const names = namesIn(folder);
    const newest = orUndefined(() => open(file, { recover: false }, (database) => copiesIn(folder, database).ours[0]));
    return {
      folder, last: newest?.time ?? names[0]?.time ?? null, copies: names.length, sameVolume: volumeOf(folder) === volumeOf(dataDirectory),
    };
  };
  return { main: state(mainFolder(file)), second: second === undefined ? null : state(second) };
}

/** Opens a personal database only to read it, after checking that it is one and that all of it is as it was written. */
export function withPersonal<T>(file: string, { recover = false }, work: (database: Database) => T): T {
  return open(file, { recover }, (database) => {
    database.checkIntegrity();
    checkContents(database);
    return work(database);
  });
}

/** How many changes it has, since they are numbered from 1. */
export function countChanges(database: Database): number {
  return endOf(database)?.seq ?? 0;
}

/** What to do when the personal database is damaged. */
export function howToRestore(file: string): string {
  return `Stop the service, keep the damaged file and put a copy in its place. The copies are in ${mainFolder(file)}.`;
}

/** `2027-01-15T08-01-40-000Z`: a time that can be part of a name and that sorts well. */
export function nameOf(time: number): string {
  return new Date(time).toISOString().replace(/[:.]/g, "-");
}

/** Writes a file to the disk before it takes the place of another. */
export function putInPlace(partial: string, file: string): void {
  const opened = openSync(partial, "r+");
  try {
    fsyncSync(opened);
  } finally {
    closeSync(opened);
  }
  renameSync(partial, file);
}

/** Turns a failure of the file system into a storage error with the same cause. */
export function orCopyFailed<T>(target: string, work: () => T): T {
  try {
    return work();
  } catch (cause) {
    if (!(cause instanceof Error && "syscall" in cause)) throw cause;
    throw new StorageError("copy-failed", `${target} could not be written: ${cause.message}.`, { cause });
  }
}

/** Where the copies of a personal database are. The folder exists only after one was made. */
export function mainFolder(file: string): string {
  return join(dirname(file), "backups");
}

/** With `recover`, SQLite can first finish what a crash interrupted, which is right for the one in use and not for a copy. */
function open<T>(file: string, { recover }: { recover: boolean }, work: (database: Database) => T): T {
  const found = statSync(file, { throwIfNoEntry: false });
  if (found?.isFile() !== true) throw new StorageError("missing-database", `${file} ${found === undefined ? "does not exist" : "is not a file"}.`);
  if (found.size === 0) throw new StorageError("missing-database", `${file} is empty.`);
  const database = Database.open(file, recover ? howToRestore(file) : "Use another copy, and keep this one.", { readOnly: !recover });
  try {
    database.checkApplication(APPLICATION_ID);
    if (database.isEmpty()) throw new StorageError("missing-database", `${file} has nothing.`);
    database.checkVersion(MIGRATIONS.length);
    return work(database);
  } finally {
    database.close();
  }
}

function endOf(database: Database): End | undefined {
  return database.first((row) => endRow.parse(row), "SELECT seq, digest FROM change ORDER BY seq DESC LIMIT 1");
}

/** Whether the history that ends there is the beginning of the one in this database. */
function continues(database: Database, { seq, digest }: End): boolean {
  return database.first(() => true, "SELECT 1 FROM change WHERE seq = ? AND digest = ?", seq, digest) ?? false;
}

function copyInto(database: Database, folder: string, now: number): BackupOutcome {
  const end = endOf(database);
  if (end === undefined) return { status: "nothing-recorded" };
  return inCopies(folder, () => {
    // Not only the first one: a damaged copy of the same changes can have a later date.
    const same = copiesIn(folder, database).ours
      .find((copy) => copy.end.digest === end.digest && copy.version === database.version() && isSound(join(folder, copy.name)));
    if (same !== undefined) return { status: "unchanged", file: same.name, changes: end.seq };
    const { name, changes } = copyAs(database, folder, now);
    const { ours, apart } = copiesIn(folder, database);
    return { status: "made", file: name, changes, notDeleted: rotate(folder, ours, name), apart: apart.length };
  });
}

/** Works in a folder of copies that no other process is changing, without what interrupted copies left. */
function inCopies<T>(folder: string, work: () => T): T {
  return orCopyFailed(folder, () => {
    mkdirSync(folder, { recursive: true });
    const release = holdCopies(folder);
    try {
      for (const name of readdirSync(folder)) if (HALF_DONE.test(name)) deleteIfPossible(join(folder, name));
      return work();
    } finally {
      release();
    }
  });
}

/** Writes aside, reads it back and renames, so that a file with the name of a copy is always a whole one. */
function copyAs(database: Database, folder: string, now: number, suffix = ""): { name: string; changes: number } {
  let time = now;
  while (existsSync(join(folder, `personal-${nameOf(time)}${suffix}.db`))) time += 1;
  const name = `personal-${nameOf(time)}${suffix}.db`;
  const partial = join(folder, `${name}.partial`);
  // Something can be recorded while it copies: the copy has at least what there was before.
  const before = endOf(database);
  try {
    database.copyTo(partial);
    // Its indexes are new, so reading what it says is enough.
    const changes = open(partial, { recover: false }, (copy) => {
      checkContents(copy);
      if (before !== undefined && !continues(copy, before)) throw new StorageError("copy-failed", `${partial} is not what was copied.`);
      return countChanges(copy);
    });
    putInPlace(partial, join(folder, name));
    return { name, changes };
  } finally {
    deleteIfPossible(partial);
  }
}

/** Deletes the copies that are not to be kept. `ours` begins with the one just made. Returns those that it could not delete. */
function rotate(folder: string, ours: readonly Copy[], made: string): string[] {
  const kept = new Set([made, ...ours.slice(0, KEPT.last).map(({ name }) => name)]);
  const keepLastOf = (length: number, limit: number) => {
    const periods = Map.groupBy(ours, ({ time }) => time.slice(0, length));
    for (const [newest] of [...periods.values()].slice(0, limit)) if (newest !== undefined) kept.add(newest.name);
  };
  keepLastOf("2027-01-15".length, KEPT.days);
  keepLastOf("2027-01".length, KEPT.months);
  keepLastOf("2027".length, Infinity);
  return ours.filter(({ name }) => !kept.has(name) && !deleteIfPossible(join(folder, name))).map(({ name }) => name);
}

function deleteIfPossible(file: string): boolean {
  try {
    rmSync(file, { force: true });
    return true;
  } catch (error) {
    if (error instanceof Error && "syscall" in error) return false;
    throw error;
  }
}

/** The copies of a folder, without those made before a migration nor those that cannot be read, which are never deleted. */
function copiesIn(folder: string, database: Database): Copies {
  const copies = namesIn(folder).filter(({ isBeforeMigration }) => !isBeforeMigration).flatMap(({ name, time }): Copy[] => {
    const read = orUndefined(() => open(join(folder, name), { recover: false }, (copy) => ({ end: endOf(copy), version: copy.version() })));
    return read?.end === undefined ? [] : [{ name, time, end: read.end, version: read.version }];
  });
  const { ours = [], apart = [] } = Object.groupBy(copies, ({ end }) => (continues(database, end) ? "ours" : "apart"));
  return { ours: ours.sort((one, other) => other.end.seq - one.end.seq), apart };
}

function isSound(copy: string): boolean {
  return orUndefined(() => withPersonal(copy, {}, () => true)) ?? false;
}

function orUndefined<T>(work: () => T): T | undefined {
  try {
    return work();
  } catch (error) {
    if (error instanceof StorageError) return undefined;
    throw error;
  }
}

/** By the date of their name, the last one first. A folder that does not exist has none. */
function namesIn(folder: string): { name: string; time: string; isBeforeMigration: boolean }[] {
  if (statSync(folder, { throwIfNoEntry: false })?.isDirectory() !== true) return [];
  return readdirSync(folder).sort().reverse().flatMap((name) => {
    const [, day, hours, minutes, seconds, milliseconds, before] = NAME.exec(name) ?? [];
    return day === undefined ? [] : [{ name, time: `${day}T${hours}:${minutes}:${seconds}.${milliseconds}Z`, isBeforeMigration: before !== undefined }];
  });
}
