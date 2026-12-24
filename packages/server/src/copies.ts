import { readdirSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { z } from "zod";
import { volumeOf } from "./folders.ts";
import { checkContents, digestOfTitle } from "./journal-digest.ts";
import { hasNewerValues } from "./newer-values.ts";
import { APPLICATION_ID, MIGRATIONS } from "./personal-schema.ts";
import { Database, StorageError } from "./storage.ts";

// Reads personal databases and folders of copies, and compares their histories. It never changes them.

const NAME = /^personal-(\d{4}-\d{2}-\d{2})T(\d{2})-(\d{2})-(\d{2})-(\d{3})Z(-before-version-\d+)?\.db$/;

const pointRow = z.object({ seq: z.int(), digest: z.string() });
const titleRow = z.object({ reference: z.string(), title: z.string(), digest: z.string() });

/** A place in a history: a change and its digest, which stands for everything before it too. */
export interface Point {
  seq: number;
  digest: string;
}

export interface Copy {
  name: string;
  /** When it was made, in UTC, according to the clock of that moment. */
  time: string;
  end: Point;
  version: number;
  isBeforeMigration: boolean;
  /** Up to which change it is the same as the study. 0 when they share nothing, or there is no study to compare with. */
  common: number;
  /** Its first change that the study does not have. Null when the study has all of it, or there is none to compare with. */
  branch: Point | null;
  /** Whether the person already said that what this copy has and the study does not is not missed. */
  isKnown: boolean;
}

/** A copy with changes that the study does not have, and that the person did not say to know about. */
export interface Ahead {
  file: string;
  time: string;
  changes: number;
  /** How many of them the study does not have. */
  missing: number;
  /** How many the study has that the copy does not. */
  later: number;
  /** Names what is missing, to say that one knows about it. */
  branch: string;
}

/** A copy that a newer version of the application wrote. It is not damaged, but this version cannot read it. */
export interface NewerCopy {
  file: string;
  time: string;
  /** Null when its history is not where this version knows. */
  changes: number | null;
}

/** The copies of a folder. Those that cannot be read, and are not of a newer version, are left out. */
export interface Found {
  copies: Copy[];
  newer: NewerCopy[];
}

/** How the copies of a folder compare with the study. */
export interface Comparison {
  /** How many have some change that the study does not have. They are never deleted. */
  apart: number;
  /** The one to put back first, if they were lost. An older or empty study may have taken the place of the last one. */
  ahead: Ahead | null;
  /** Those of a newer version, which cannot be compared. They are never deleted. */
  newer: readonly NewerCopy[];
}

export interface CopiesState extends Comparison {
  folder: string;
  /** When the last copy was made, in UTC, according to the clock of that moment. Null when there is none. */
  last: string | null;
  copies: number;
  /** Whether it is on the same volume as the data, so that one failure can take both. */
  sameVolume: boolean;
}

/** Where the copies of a personal database are. The folder exists only after one was made. */
export function mainFolder(file: string): string {
  return join(dirname(file), "backups");
}

/** What to do when the personal database is damaged. */
export function howToRestore(file: string): string {
  return `Stop the service, keep the damaged file and put a copy in its place. The copies are in ${mainFolder(file)}.`;
}

/** Opens a personal database only to read it, after checking that it is one and that all of it is as it was written. */
export function withPersonal<T>(file: string, { recover = false }, work: (database: Database) => T): T {
  return openPersonal(file, { recover }, (database) => {
    database.checkIntegrity();
    checkContents(database);
    return work(database);
  });
}

/**
 * Opens a personal database only to read it, and checks only what kind of file it is. With `recover`, SQLite can first finish
 * what a crash interrupted, which is right for the one in use and not for a copy.
 */
export function openPersonal<T>(file: string, { recover = false }, work: (database: Database) => T): T {
  return openAnyVersion(file, { recover }, (database) => {
    database.checkVersion(MIGRATIONS.length);
    return work(database);
  });
}

function openAnyVersion<T>(file: string, { recover = false }, work: (database: Database) => T): T {
  const found = statSync(file, { throwIfNoEntry: false });
  if (found?.isFile() !== true) throw new StorageError("missing-database", `${file} ${found === undefined ? "does not exist" : "is not a file"}.`);
  if (found.size === 0) throw new StorageError("missing-database", `${file} is empty.`);
  const database = Database.open(file, recover ? howToRestore(file) : "Use another copy, and keep this one.", { readOnly: !recover });
  try {
    database.checkApplication(APPLICATION_ID);
    if (database.isEmpty()) throw new StorageError("missing-database", `${file} has nothing.`);
    return work(database);
  } finally {
    database.close();
  }
}

export function endOf(database: Database): Point | undefined {
  return database.first((row) => pointRow.parse(row), "SELECT seq, digest FROM change ORDER BY seq DESC LIMIT 1");
}

export function pointAt(database: Database, seq: number): Point | undefined {
  return database.first((row) => pointRow.parse(row), "SELECT seq, digest FROM change WHERE seq = ?", seq);
}

/** Fails if some place of a history cannot be read, so that it cannot be compared. */
export function checkPoints(database: Database): void {
  database.all((row) => pointRow.parse(row), "SELECT seq, digest FROM change ORDER BY seq");
}

/** Whether the history until there is the beginning of the one in this database. */
export function contains(database: Database, { seq, digest }: Point): boolean {
  return pointAt(database, seq)?.digest === digest;
}

/** The last change until which two histories are the same. If one is the same at some point, it is the same before it too. */
export function lastInCommon(one: Database, other: Database): number {
  const isSame = (seq: number) => {
    const point = pointAt(one, seq);
    return point !== undefined && contains(other, point);
  };
  let different = Math.min(endOf(one)?.seq ?? 0, endOf(other)?.seq ?? 0);
  // Most times one of them is the beginning of the other.
  if (different === 0 || isSame(different)) return different;
  let same = 0;
  while (different - same > 1) {
    const middle = Math.floor((same + different) / 2);
    if (isSame(middle)) same = middle;
    else different = middle;
  }
  return same;
}

/** The copies of a folder, by the date of their name, the last one first. `known` has the branches that the person knows about. */
export function copiesIn(folder: string, study: Database | undefined, known: readonly Point[]): Found {
  const found: Found = { copies: [], newer: [] };
  for (const { name, time, isBeforeMigration } of namesIn(folder)) {
    orUndefined(() => openAnyVersion(join(folder, name), {}, (copy) => {
      const version = copy.version();
      if (version > MIGRATIONS.length) {
        // Its digests can be made in another way, so only the file is checked.
        copy.checkIntegrity();
        found.newer.push({ file: name, time, changes: orUndefined(() => endOf(copy)?.seq ?? 0) ?? null });
        return;
      }
      const end = endOf(copy);
      if (end === undefined) return;
      const common = study === undefined ? 0 : lastInCommon(copy, study);
      const branch = study === undefined ? null : pointAt(copy, common + 1) ?? null;
      // A copy whose whole history is in the study is not needed. Of any other, all that it has now must be readable: the study can
      // have replaced since then what they share.
      if ((study === undefined || branch !== null) && hasNewerValues(copy)) {
        found.newer.push({ file: name, time, changes: end.seq });
        return;
      }
      const isKnown = known.some((point) => (study === undefined ? contains(copy, point) : point.digest === branch?.digest));
      found.copies.push({ name, time, isBeforeMigration, end, version, common, branch, isKnown });
    }));
  }
  return found;
}

/** Those whose whole history is in the study, the one with more changes first. The dates do not matter: a clock can be wrong. */
export function containedIn(copies: readonly Copy[]): Copy[] {
  return copies.filter(({ branch }) => branch === null).sort((one, other) => other.end.seq - one.end.seq);
}

export function compare(study: Database, { copies, newer }: Found): Comparison {
  const apart = copies.filter(({ branch }) => branch !== null);
  const [first] = apart.filter(({ isKnown }) => !isKnown).sort(byWhatIsSaved);
  if (!first?.branch) return { apart: apart.length, ahead: null, newer };
  const { name: file, time, end, common, branch } = first;
  return {
    apart: apart.length, newer,
    ahead: { file, time, changes: end.seq, missing: end.seq - common, later: (endOf(study)?.seq ?? 0) - common, branch: branch.digest },
  };
}

/**
 * Which copy to put back first: the one that has more of the study. Then those that the person did not leave behind on purpose,
 * and the one with more changes. Dates do not count.
 */
export function byWhatIsSaved(one: Copy, other: Copy): number {
  return (other.common - one.common) || (Number(one.isKnown) - Number(other.isKnown)) || (other.end.seq - one.end.seq);
}

/** What a copy is, after reading all of it. */
export function kindOf(copy: string): "readable" | "newer" | "damaged" {
  return orUndefined(() => openAnyVersion(copy, {}, (database) => {
    database.checkIntegrity();
    // The digests of a newer version can be made in another way, so only the file is checked.
    if (database.version() > MIGRATIONS.length) return "newer";
    checkContents(database);
    return hasNewerValues(database) ? "newer" : "readable";
  })) ?? "damaged";
}

export function isSound(copy: string): boolean {
  return orUndefined(() => withPersonal(copy, {}, () => true)) ?? false;
}

/**
 * Titles are never deleted, so the study has all those of its copies. The journal does not say which ones there were: only a
 * copy can tell that some are gone.
 */
export function checkTitles(study: Database, folder: string): void {
  const [newest] = containedIn(copiesIn(folder, study, []).copies);
  if (newest === undefined) return;
  const known = new Set(titlesOf(study).keys());
  const before = orUndefined(() => openPersonal(join(folder, newest.name), {}, titlesOf)) ?? new Map<string, string>();
  if ([...before.keys()].some((reference) => !known.has(reference))) study.failAsDamaged(`Some titles that ${newest.name} has are gone.`);
}

/** What each thing was called when something was last recorded about it. One that is damaged is left out. */
export function titlesOf(database: Database): Map<string, string> {
  const rows = database.all((row) => titleRow.parse(row), "SELECT reference, title, digest FROM title");
  return new Map(rows.filter(({ reference, title, digest }) => digestOfTitle(reference, title) === digest).map(({ reference, title }) => [reference, title]));
}

export function stateOf(folder: string, dataDirectory: string, known: readonly Point[]): CopiesState {
  const names = namesIn(folder);
  const read = orUndefined(() => openPersonal(join(dataDirectory, "personal.db"), {}, (study) => {
    const found = copiesIn(folder, study, known);
    return { ...compare(study, found), newest: containedIn(found.copies)[0]?.time };
  }));
  return {
    folder, last: read?.newest ?? names[0]?.time ?? null, copies: names.length, sameVolume: volumeOf(folder) === volumeOf(dataDirectory),
    apart: read?.apart ?? 0, ahead: read?.ahead ?? null, newer: read?.newer ?? copiesIn(folder, undefined, known).newer,
  };
}

/** By the date of their name, the last one first. A folder that does not exist has none. */
export function namesIn(folder: string): Pick<Copy, "name" | "time" | "isBeforeMigration">[] {
  if (statSync(folder, { throwIfNoEntry: false })?.isDirectory() !== true) return [];
  return readdirSync(folder).sort().reverse().flatMap((name) => {
    const [, day, hours, minutes, seconds, milliseconds, before] = NAME.exec(name) ?? [];
    return day === undefined ? [] : [{ name, time: `${day}T${hours}:${minutes}:${seconds}.${milliseconds}Z`, isBeforeMigration: before !== undefined }];
  });
}

export function orUndefined<T>(work: () => T): T | undefined {
  try {
    return work();
  } catch (error) {
    if (error instanceof StorageError) return undefined;
    throw error;
  }
}
