import { appendFileSync, existsSync, renameSync, statSync } from "node:fs";
import { dirname } from "node:path";

/** The log of before is kept apart when the present one reaches this size, so it takes at most twice as much. */
const LONGEST_LOG = 1024 * 1024;

/** Never fails: what cannot be written in the file goes to the error output, which a scheduled start may keep. */
export function sayInFile(file: string): (line: string) => void {
  const say = (line: string) => {
    // Without a folder there is nowhere to write: starting fails by itself and says so on the screen.
    if (!existsSync(dirname(file))) return;
    try {
      if ((statSync(file, { throwIfNoEntry: false })?.size ?? 0) > LONGEST_LOG) orTell(() => renameSync(file, `${file}.before`));
      appendFileSync(file, `${new Date().toISOString()} ${line}\n`);
    } catch (error) {
      console.error(`${file} could not be written: ${error instanceof Error ? error.message : String(error)}\n${line}`);
    }
  };
  // It only listens: the process still ends as it would.
  process.on("uncaughtExceptionMonitor", (error) => say(error.stack ?? error.message));
  return say;
}

/** A log that cannot be put aside goes on growing, which is better than losing what it says. */
function orTell(work: () => void): void {
  try {
    work();
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
  }
}
