import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import {
  checkTitles, compare, containedIn, contains, copiesIn, endOf, isSound, mainFolder, namesIn, openPersonal, orUndefined, stateOf, withPersonal,
  type Comparison, type CopiesState, type Copy,
} from "./copies.ts";
import { holdCopies } from "./data-lock.ts";
import { deleteIfPossible, nameOf, orCopyFailed, putInPlace } from "./files.ts";
import { isInside } from "./folders.ts";
import { checkContents } from "./journal-digest.ts";
import { forgetBranches, knownBranches, rememberBranch } from "./known-branches.ts";
import { StorageError, type Database, type StorageErrorCode } from "./storage.ts";

/**
 * How many copies are kept: the last ones, and the last one of each of the last days and months that have any. The last of
 * every year, and those made before a migration, are kept for ever.
 */
const KEPT = { last: 10, days: 14, months: 12 };

/** What an interrupted copy leaves, and the journal that SQLite may leave next to it. */
const HALF_DONE = /^personal-[\dTZ-]+(?:-before-version-\d+)?\.db\.partial(?:-journal)?$/;

export interface BackupFolders {
  /** Where `personal.db` is. The copies go to `backups`, inside it. */
  dataDirectory: string;
  /** Another folder for the same copies, better on another disk or device. */
  second?: string;
}

export type BackupOutcome = Comparison & (
  | {
      status: "made"; file: string; changes: number;
      /** Old copies that could not be deleted, for example because another program has them open. */
      notDeleted: readonly string[];
    }
  /** A copy already has everything. */
  | { status: "unchanged"; file: string; changes: number }
  | { status: "nothing-recorded" }
);

export interface FailedCopy {
  status: "failed";
  code: StorageErrorCode;
  message: string;
}

export interface BackupReport {
  main: BackupOutcome;
  /** Null when there is no second folder. */
  second: BackupOutcome | FailedCopy | null;
}

/** Copies the personal database to its folders, if it is sound and has something new. Fails if the first copy cannot be made. */
export function makeBackups({ dataDirectory, second, now }: BackupFolders & { now: () => number }): BackupReport {
  checkSecond({ dataDirectory, ...(second === undefined ? {} : { second }) });
  const file = join(dataDirectory, "personal.db");
  return withPersonal(file, { recover: true }, (database) => {
    checkTitles(database, mainFolder(file));
    forgetBranches(dataDirectory, (branch) => contains(database, branch));
    const main = copyInto(database, mainFolder(file), now());
    return { main, second: second === undefined ? null : orFailed(() => copyInto(database, second, now())) };
  });
}

/** Tries again only the second folder. While it is not there, nothing else is read. */
export function makeSecondBackup({ dataDirectory, second, now }: Required<BackupFolders> & { now: () => number }): BackupOutcome | FailedCopy {
  return orFailed(() => {
    orCopyFailed(second, () => mkdirSync(second, { recursive: true }));
    return withPersonal(join(dataDirectory, "personal.db"), { recover: true }, (database) => copyInto(database, second, now()));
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
  const known = knownBranches(dataDirectory);
  const state = (folder: string) => stateOf(folder, dataDirectory, known);
  return { main: state(mainFolder(join(dataDirectory, "personal.db"))), second: second === undefined ? null : state(second) };
}

/**
 * Keeps the answer that the person knows that the study does not have what a copy has: it was put back on purpose. False if
 * no copy is that one.
 */
export function keepStudy({ dataDirectory, second }: BackupFolders, isThatOne: (copy: Copy) => boolean): boolean {
  const personal = join(dataDirectory, "personal.db");
  const folders = [mainFolder(personal), ...(second === undefined ? [] : [second])];
  const found = openPersonal(personal, { recover: true }, (study) => folders.flatMap((folder) => copiesIn(folder, study, []).copies))
    .find((copy) => copy.branch !== null && isThatOne(copy));
  if (!found?.branch) return false;
  rememberBranch(dataDirectory, found.branch);
  return true;
}

function copyInto(database: Database, folder: string, now: number): BackupOutcome {
  const find = () => copiesIn(folder, database, knownBranches(dirname(database.file)));
  const end = endOf(database);
  if (end === undefined) return { status: "nothing-recorded", ...compare(database, find()) };
  return inCopies(folder, () => {
    // Not only the first one: a damaged copy of the same changes can have a later date.
    const before = find();
    const same = rotating(before.copies)
      .find((copy) => copy.end.digest === end.digest && copy.version === database.version() && isSound(join(folder, copy.name)));
    if (same !== undefined) return { status: "unchanged", file: same.name, changes: end.seq, ...compare(database, before) };
    const { name, changes } = copyAs(database, folder, now);
    const found = find();
    return { status: "made", file: name, changes, notDeleted: rotate(folder, rotating(found.copies), name), ...compare(database, found) };
  });
}

/** Those that can be deleted when there are many. The ones made before a migration are not among them. */
function rotating(copies: readonly Copy[]): Copy[] {
  return containedIn(copies.filter(({ isBeforeMigration }) => !isBeforeMigration));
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
    const changes = openPersonal(partial, {}, (copy) => {
      checkContents(copy);
      if (before !== undefined && !contains(copy, before)) throw new StorageError("copy-failed", `${partial} is not what was copied.`);
      return endOf(copy)?.seq ?? 0;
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

function orFailed(work: () => BackupOutcome): BackupOutcome | FailedCopy {
  try {
    return work();
  } catch (error) {
    if (!(error instanceof StorageError)) throw error;
    return { status: "failed", code: error.code, message: error.message };
  }
}
