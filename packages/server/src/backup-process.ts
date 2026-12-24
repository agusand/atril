import { makeBackups, makeSecondBackup } from "./backup.ts";
import { copyTask, type CopyAnswer } from "./daily-copies.ts";
import { StorageError } from "./storage.ts";

// Makes the copies in a process of its own, so that the service goes on answering: reading a whole study takes seconds.

process.send?.(answer(process.argv[2] ?? ""), () => process.disconnect());

function answer(text: string): CopyAnswer {
  try {
    const { dataDirectory, second, time, onlySecond } = copyTask.parse(JSON.parse(text));
    const now = () => time;
    if (onlySecond && second !== undefined) return { status: "tried-second", second: makeSecondBackup({ dataDirectory, second, now }) };
    return { status: "tried", ...makeBackups({ dataDirectory, now, ...(second === undefined ? {} : { second }) }) };
  } catch (error) {
    if (!(error instanceof StorageError)) throw error;
    return { status: "failed", code: error.code, message: error.message };
  }
}
