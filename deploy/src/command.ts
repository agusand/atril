import { existsSync } from "node:fs";
import { writeWhole, type Home } from "./home.ts";

/** Letters, numbers and signs that mean nothing to the terminals of Windows, so the path needs no quotes. */
const PLAIN = /^[\p{L}\p{N}\\:._~-]+$/u;

/**
 * What the person has to write in a terminal of this computer, to copy as it is. The whole path works in any folder and with the
 * repository in any branch, both in PowerShell and in cmd. With quotes, PowerShell would only repeat the path, so then cmd runs it.
 * Without a release in use, only the repository has the commands.
 */
export function howTo({ command, state }: Home, what: string): string {
  const line = !existsSync(command) || !existsSync(state) ? "npm run atril --" : PLAIN.test(command) ? command : `cmd /c call "${command}"`;
  return `${line} ${what}`;
}

export function writeCommand({ command }: Home): void {
  // `(goto)` ends the file before Node starts, because uninstalling deletes it. The rest of the line still runs, and gives its exit code.
  writeWhole(command, `@(goto) 2>nul & "${process.execPath}" "%~dp0atril.mts" %*\r\n`);
}
