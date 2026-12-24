import { join } from "node:path";
import { Database, StorageError } from "./storage.ts";

/**
 * Takes a data folder for this process until the function it returns is called. Backing up and exporting do not need it.
 */
export function holdData(dataDirectory: string): () => void {
  return hold(join(dataDirectory, "in-use.lock"), `${dataDirectory} is in use by the study service. Stop it first.`);
}

/** Takes a folder of copies while one is made, so that whatever is half done in it is known to be abandoned. */
export function holdCopies(folder: string): () => void {
  return hold(join(folder, "copying.lock"), `Another copy is being made in ${folder}. Try again when it ends.`);
}

/** The system lets the file go if the process ends in any way, so nothing is left taken after a crash. */
function hold(file: string, ifTaken: string): () => void {
  const lock = Database.open(file, "Delete it.");
  try {
    lock.hold();
  } catch (cause) {
    lock.close();
    throw cause instanceof StorageError && cause.code === "locked" ? new StorageError("in-use", ifTaken, { cause }) : cause;
  }
  return () => lock.close();
}
