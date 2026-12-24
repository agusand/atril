import { closeSync, fsyncSync, openSync, renameSync, rmSync } from "node:fs";
import { StorageError } from "./storage.ts";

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

export function deleteIfPossible(file: string): boolean {
  try {
    rmSync(file, { force: true });
    return true;
  } catch (error) {
    if (error instanceof Error && "syscall" in error) return false;
    throw error;
  }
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
