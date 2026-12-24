import { checkContents } from "./journal-digest.ts";
import { CHANGES, changeRow, toEntry } from "./journal-rows.ts";
import { StorageError, type Database, type Row } from "./storage.ts";

// A newer version can record something that this one does not know, such as another detail of a session, in the same tables. The
// digests tell it from damage: what they say to be as it was written is sound, although this version cannot read it.

// The value that it replaced is not there now.
const isEntry = (row: Row): boolean => toEntry(changeRow.parse({ ...row, old_value: null })) !== undefined;

/** Reads something of a personal database. If it cannot be understood but is as it was written, it says that a newer version wrote it. */
export function orNewer<T>(database: Database, work: () => T): T {
  try {
    return work();
  } catch (cause) {
    if (!(cause instanceof StorageError && cause.code === "damaged")) throw cause;
    database.checkIntegrity();
    checkContents(database);
    throw new StorageError(
      "newer-database",
      `${database.file} was written by a newer version of the application: it has something that this one does not know. Update the application. ` +
        "The file was not changed.",
      { cause },
    );
  }
}

/** Fails if this version does not understand something of what there is now. What was undone or replaced does not count. */
export function checkCurrentValues(database: Database): void {
  orNewer(database, () => database.all(isEntry, `${CHANGES} WHERE change.seq IN (SELECT source FROM current_state)`));
}

/** Whether a sound database has now something that this version does not know. */
export function hasNewerValues(database: Database): boolean {
  try {
    checkCurrentValues(database);
    return false;
  } catch (error) {
    if (error instanceof StorageError) return error.code === "newer-database";
    throw error;
  }
}
