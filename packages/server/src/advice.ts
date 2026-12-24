import { fileURLToPath } from "node:url";
import type { BackupFolders } from "./backup.ts";
import type { Ahead, NewerCopy } from "./copies.ts";
import { planRecovery, type Recovery } from "./restore.ts";
import type { StorageError } from "./storage.ts";

// What the commands say to do next. A command to recover or to keep is whole, to copy and paste as it is.

export interface Places extends BackupFolders {
  /** What to write to recover, if whoever starts the service gives another command for it. */
  recoverCommand?: string;
}

/** What to add to an error, for the command that found it. */
export function adviceFor({ code }: StorageError, command: string, folders: Places): string {
  switch (code) {
    case "lost-database":
      return `${unlessNoCopy(folders)}\nTo begin again without what there was, add --start-over.`;
    case "missing-database":
      if (command !== "start") return "";
      return unlessNoCopy(folders) || "\nFor the first time, add --create.";
    case "damaged": {
      if (command === "restore") return "";
      const plan = planOrNone(folders);
      // Then it is not the study: the copy of the content says by itself what to do.
      return plan?.status === "not-needed" ? "" : howToRecover(folders, plan);
    }
    case "restore-interrupted":
      return command === "restore" ? "" : howToRecover(folders, planOrNone(folders));
    case "already-exists":
      return command === "restore" ? " Here it is --replace." : "";
    default:
      return "";
  }
}

/** Warns that an older or empty study may have taken the place of the last one, and says what to do in each case. */
export function sayAhead({ file, time, changes, missing, later }: Ahead, folders: Places): string {
  const both = later === 0 ? "" : ` The study has ${later} that the copy does not have.`;
  return `Attention: a copy of ${dateOf(time)}, with ${sayChanges(changes)}, has ${missing} that this study does not have.${both}\n` +
    `If you put an older study back on purpose, run this and it is not said again:\n  ${commandLine(`keep ${file}`, folders)}\n` +
    "If you did not, those changes were lost. To put them back, stop the service and run this. It says what would change, and asks first:\n" +
    `  ${commandToRecover(folders)}`;
}

/** One line for each copy, and what to do. Their `file` has the folder. */
export function sayNewer(newer: readonly NewerCopy[]): string[] {
  if (newer.length === 0) return [];
  return [
    ...newer.map(({ file, time, changes }) =>
      `${file} was made on ${dateOf(time)} by a newer version of Atril${changes === null ? "" : ` and has ${sayChanges(changes)}`}. It is not damaged, but this version cannot read it.`),
    "Update Atril to use what a newer version wrote. Do not delete those copies: they can have texts that are nowhere else.",
  ];
}

export function sayApart(apart: number): string {
  return `Copies with changes that this study does not have: ${apart}. They are never deleted.`;
}

export function sayChanges(count: number): string {
  return count === 1 ? "1 change" : `${count} changes`;
}

/** In the way of the place and the clock of the person. */
export function dateOf(time: string): string {
  return new Date(time).toLocaleString(undefined, { dateStyle: "long", timeStyle: "short" });
}

/** Nothing if it is known that there is no copy to put back. */
function unlessNoCopy(folders: Places): string {
  const plan = planOrNone(folders);
  return plan === undefined || plan.status === "ready" || plan.newer.length > 0 ? howToRecover(folders, plan) : "";
}

function howToRecover(folders: Places, plan: Recovery | undefined): string {
  const newer = sayNewer(plan?.newer ?? []).map((line) => `\n${line}`).join("");
  if (plan?.status === "no-copy" && newer !== "") return newer;
  const which = plan?.status === "ready" ? ` The last good one is of ${dateOf(plan.copy.time)} and has ${sayChanges(plan.copy.changes)}.` : "";
  return `${newer}\nTo put back the last good copy, stop the service and run this. It asks before it changes anything.${which}\n  ${commandToRecover(folders)}`;
}

/** Looking for a copy can fail too, and advice never hides the error that it explains. */
function planOrNone(folders: BackupFolders): Recovery | undefined {
  try {
    return planRecovery(folders);
  } catch {
    return undefined;
  }
}

export function commandToRecover(places: Places): string {
  return places.recoverCommand ?? commandLine("recover", places);
}

/** Works in any folder, in the repository and in a deployed copy. */
function commandLine(command: string, { dataDirectory, second }: BackupFolders): string {
  const cli = fileURLToPath(new URL("cli.ts", import.meta.url));
  return `node ${quoted(cli)} ${command} --data ${quoted(dataDirectory)}${second === undefined ? "" : ` --second ${quoted(second)}`}`;
}

/** On Windows, a backslash before the closing quote would be taken as part of the name: the root of a disk ends with one. */
function quoted(path: string): string {
  return `"${path.replace(/\\+$/, "$&$&")}"`;
}
