import { noteError } from "./errors.ts";
import { homeFrom } from "./home.ts";
import { supervise } from "./supervisor.ts";

// What the scheduled task runs. It is apart from `cli.ts` because it stays in memory all the time, and the commands need much more.
// Nobody sees what it writes.
const home = homeFrom(process.env);
try {
  process.exitCode = await supervise(home);
} catch (error) {
  noteError(home, error instanceof Error ? error.message : String(error));
  throw error;
}
