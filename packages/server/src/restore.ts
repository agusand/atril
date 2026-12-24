import { chmodSync, copyFileSync, existsSync, mkdirSync, readdirSync, renameSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { BackupFolders } from "./backup.ts";
import {
  byWhatIsSaved, checkPoints, checkTitles, contains, copiesIn, endOf, kindOf, lastInCommon, mainFolder, namesIn, openPersonal, orUndefined, pointAt,
  withPersonal, type NewerCopy, type Point,
} from "./copies.ts";
import { holdData } from "./data-lock.ts";
import { deleteIfPossible, nameOf, orCopyFailed, putInPlace } from "./files.ts";
import { forgetBranches, knownBranches, rememberBranch } from "./known-branches.ts";
import { checkCurrentValues } from "./newer-values.ts";
import { StorageError, type Database } from "./storage.ts";

/** Only there while a restore has not ended. */
const HALF_DONE = "restoring.partial";

export interface RestoreOptions {
  /** The copy. It is only read. */
  file: string;
  /** Where the study will be. It is created if it does not exist. */
  dataDirectory: string;
  /** Confirms that the database that is there can be put aside. */
  replace?: boolean;
  /** The person already said yes to losing what the study has and the copy does not, so it is not asked about again. */
  isLossKnown?: boolean;
  now: () => number;
}

export interface Restored {
  /** How many changes the copy has. */
  changes: number;
  /** New names, in the data folder, of what was there. */
  kept: string[];
  /** How many changes of what was there the copy does not have. They stay only there. Null when it cannot be read. */
  later: number | null;
}

export interface GoodCopy {
  file: string;
  /** When it was made, in UTC, according to the clock of that moment. */
  time: string;
  changes: number;
  /** How many of them the study does not have. Null when the study cannot be read. */
  missing: number | null;
  /** How many the study has and it does not. Null when the study cannot be read. */
  later: number | null;
}

/** `newer` has the copies that a newer version wrote, which updating lets one use. Their `file` has its folder. */
export type Recovery = { newer: NewerCopy[] } & (
  /** The study is as it was written, and has everything that the other copies have. `known` counts those that the person said to know about. */
  | { status: "not-needed"; known: number }
  /** `damaged` has the names of the copies that cannot be used. */
  | { status: "no-copy"; damaged: string[] }
  | { status: "ready"; copy: GoodCopy; damaged: string[] }
);

/** Puts a copy in the place of the personal database. What was there is renamed and never deleted. */
export function restoreBackup({ file, dataDirectory, replace = false, isLossKnown = false, now }: RestoreOptions): Restored {
  const changes = withPersonal(file, {}, (copy) => {
    checkCurrentValues(copy);
    return endOf(copy)?.seq ?? 0;
  });
  orCopyFailed(dataDirectory, () => mkdirSync(dataDirectory, { recursive: true }));
  const release = holdData(dataDirectory);
  try {
    const personal = join(dataDirectory, "personal.db");
    if ((statSync(personal, { throwIfNoEntry: false })?.size ?? 0) > 0 && !replace) {
      throw new StorageError("already-exists", `${personal} already exists. To put it aside and use the backup, confirm it with replace.`);
    }
    const partial = join(dataDirectory, HALF_DONE);
    const hadStudyOrSign = existsSync(partial) || existsSync(personal);
    try {
      return orCopyFailed(personal, () => {
        // One that was interrupted can have left it only to read, like its copy, and then it could not be written again.
        if (existsSync(partial)) chmodSync(partial, 0o600);
        copyFileSync(file, partial);
        // A copy can be only to read, and the study is not.
        chmodSync(partial, 0o600);
        const lost = withPersonal(partial, {}, (copy) => inStudy(personal, (study) => lostWith(study, copy)));
        const kept = putAside(dataDirectory, nameOf(now()));
        try {
          putInPlace(partial, personal);
        } catch (error) {
          putBack(kept);
          throw error;
        }
        const branch = lost?.branch;
        // What the study has again is no longer left behind.
        orUndefined(() => openPersonal(personal, {}, (study) => forgetBranches(dataDirectory, (known) => contains(study, known))));
        // It is already restored. If the answer cannot be kept, it is only asked again.
        if (isLossKnown && branch !== undefined) orUndefined(() => rememberBranch(dataDirectory, branch));
        return { changes, kept: kept.map(({ name }) => name), later: lost?.later ?? null };
      });
    } finally {
      // The sign stays while the study is missing and there was one, or a sign from before: this one may have put it aside and
      // not been able to put it back. It is written again, because a copy that fails can delete it.
      if (hadStudyOrSign && !existsSync(personal)) orUndefined(() => orCopyFailed(partial, () => writeFileSync(partial, "")));
      else deleteIfPossible(partial);
    }
  } finally {
    release();
  }
}

/**
 * Finds the copy to put back, in both folders: the one that has more of the study and, among those, more changes. If the study
 * is sound, it has to have something that the study does not. If it cannot be read, only the changes count, and never the dates.
 */
export function planRecovery({ dataDirectory, second }: BackupFolders): Recovery {
  const personal = join(dataDirectory, "personal.db");
  const folders = [mainFolder(personal), ...(second === undefined ? [] : [second])];
  const known = knownBranches(dataDirectory);
  const find = (study: Database | undefined) => {
    const present = study && (endOf(study)?.seq ?? 0);
    const found = folders.map((folder) => ({ folder, ...copiesIn(folder, study, known) }));
    return {
      all: found.flatMap(({ folder, copies }) => copies.map((copy) => ({ ...copy, file: join(folder, copy.name), present }))),
      newer: found.flatMap(({ folder, newer: list }) => list.map((copy) => ({ ...copy, file: join(folder, copy.file) }))),
    };
  };
  checkCanBeJudged(personal);
  const { all, newer: written } = inStudy(personal, (study) => {
    checkPoints(study);
    return find(study);
  }) ?? find(undefined);
  const isWhole = orUndefined(() => withPersonal(personal, { recover: true }, (study) => { checkTitles(study, mainFolder(personal)); return true; })) ?? false;
  // A sound study is never changed for something that it already has.
  const candidates = all.filter(({ branch, isKnown }) => !isWhole || (branch !== null && !isKnown)).sort(byWhatIsSaved);
  const newer = written.filter(({ file }) => kindOf(file) === "newer");
  if (isWhole && candidates.length === 0) return { status: "not-needed", known: all.filter(({ isKnown }) => isKnown).length, newer };

  // First those that could not even be opened. One made before a migration can have no changes, and it is not damaged.
  const damaged = folders.flatMap((folder) => namesIn(folder).map(({ name }) => join(folder, name)))
    .filter((file) => ![...all, ...newer].some((copy) => copy.file === file) && kindOf(file) === "damaged");
  for (const { file, time, end, common, present } of candidates) {
    const kind = kindOf(file);
    if (kind === "newer") newer.push({ file, time, changes: end.seq });
    if (kind === "damaged") damaged.push(file);
    if (kind !== "readable") continue;
    const [missing, later] = present === undefined ? [null, null] : [end.seq - common, present - common];
    return { status: "ready", copy: { file, time, changes: end.seq, missing, later }, damaged, newer };
  }
  return { status: "no-copy", damaged, newer };
}

/** Fails if the study may be sound and only cannot be opened now, or is of a newer version: nothing should take its place. */
function checkCanBeJudged(personal: string): void {
  try {
    openPersonal(personal, { recover: true }, (study) => checkCurrentValues(study));
  } catch (error) {
    if (!(error instanceof StorageError) || ["newer-database", "locked", "cannot-open", "read-only"].includes(error.code)) throw error;
  }
}

/** What restores left in a folder: signs that there was a study. */
export function leftByRestore(dataDirectory: string): string[] {
  return [...databasesPutAside(dataDirectory), join(dataDirectory, HALF_DONE)];
}

/** The databases that a restore put aside in a folder, the oldest first. */
function databasesPutAside(dataDirectory: string): string[] {
  if (statSync(dataDirectory, { throwIfNoEntry: false })?.isDirectory() !== true) return [];
  return readdirSync(dataDirectory).filter((name) => /^replaced-.+-personal\.db$/.test(name)).sort().map((name) => join(dataDirectory, name));
}

/** Opens a study. If its database is missing, says what a restore left in the folder. */
export function orExplainRestore<T>(dataDirectory: string, open: () => T): T {
  try {
    const opened = open();
    // A restore that was interrupted before it changed anything leaves it. It would say something false if the study is lost later.
    deleteIfPossible(join(dataDirectory, HALF_DONE));
    return opened;
  } catch (cause) {
    if (!(cause instanceof StorageError && cause.code === "missing-database")) throw cause;
    const aside = databasesPutAside(dataDirectory).at(-1);
    if (existsSync(join(dataDirectory, HALF_DONE))) {
      const before = aside === undefined ? "" : ` What was there before it is in ${aside}.`;
      throw new StorageError("restore-interrupted", `A restore did not end, so ${join(dataDirectory, "personal.db")} is missing. Do it again.${before}`, { cause });
    }
    if (aside === undefined) throw cause;
    throw new StorageError(
      "missing-database", `${cause.message} ${aside} is only what the last restore put aside: it does not have what was recorded after it.`, { cause },
    );
  }
}

/** Reads the study if it can be read, even if part of it is damaged. */
function inStudy<T>(personal: string, work: (study: Database) => T): T | undefined {
  return orUndefined(() => openPersonal(personal, { recover: true }, work));
}

/** What the study has and a copy does not. */
function lostWith(study: Database, copy: Database): { later: number; branch: Point | undefined } {
  const common = lastInCommon(copy, study);
  return { later: (endOf(study)?.seq ?? 0) - common, branch: pointAt(study, common + 1) };
}

interface Moved {
  name: string;
  from: string;
  to: string;
}

/** A journal goes with its database, both because it may be needed and because SQLite would apply it to the new one. */
function putAside(dataDirectory: string, time: string): Moved[] {
  const moved: Moved[] = [];
  try {
    for (const old of ["personal.db", "personal.db-journal"]) {
      const name = `replaced-${time}-${old}`;
      const one = { name, from: join(dataDirectory, old), to: join(dataDirectory, name) };
      if (!existsSync(one.from)) continue;
      if (existsSync(one.to)) throw new StorageError("already-exists", `${one.to} already exists.`);
      renameSync(one.from, one.to);
      moved.push(one);
    }
    return moved;
  } catch (error) {
    putBack(moved);
    throw error;
  }
}

function putBack(moved: readonly Moved[]): void {
  for (const { from, to } of moved) renameSync(to, from);
}
