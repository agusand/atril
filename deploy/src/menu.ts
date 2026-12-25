import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { Problem, type Home } from "./home.ts";
import { isLate, POWERSHELL } from "./run.ts";
import { taskName } from "./windows-task.ts";

// The two things of every day, with a double click in the Start menu of this user. It needs no administrator rights.

export const [OPEN, TURN_OFF] = ["Abrir Atril", "Apagar Atril"];

/** What each one runs. The commands are those of `cli.ts` that leave the window open when something fails. */
const shortcuts = [
  { name: OPEN, command: "open-from-menu", says: "Prende Atril si está apagado, y lo abre" },
  { name: TURN_OFF, command: "stop-from-menu", says: "Hace una copia de lo que anotaste y apaga Atril" },
];

/** An installation in another folder, as those of tests, has another name. */
export function menuOf(home: Home, environment: Readonly<Record<string, string | undefined>> = process.env): string {
  const { APPDATA: roaming } = environment;
  if (roaming === undefined || roaming === "") throw new Problem("Windows no dice dónde está tu menú Inicio (falta APPDATA).");
  return join(roaming, "Microsoft", "Windows", "Start Menu", "Programs", taskName(home));
}

/** Makes them, or leaves them as they have to be. Only this object of Windows can write a shortcut, and what it needs goes apart from the script. */
export function writeMenu(home: Home, menu: string): void {
  mkdirSync(menu, { recursive: true });
  for (const { name, command, says } of shortcuts) {
    const { status, stderr, error } = spawnSync(POWERSHELL, ["-NoProfile", "-NonInteractive", "-Command", SCRIPT], {
      encoding: "latin1", windowsHide: true, timeout: 60_000,
      env: {
        ...process.env, ATRIL_LINK: join(menu, `${name}.lnk`), ATRIL_TARGET: process.execPath, ATRIL_ARGUMENTS: `"${home.launcher}" ${command}`, ATRIL_FOLDER: home.folder, ATRIL_SAYS: says,
      },
    });
    if (status !== 0) throw new Problem(`No pude poner "${name}" en el menú Inicio. ${isLate(error) ? "Windows no contestó en 1 minuto. Probá de nuevo en un rato." : stderr.trim()}`);
  }
}

const SCRIPT = `$ErrorActionPreference = 'Stop'
$link = (New-Object -ComObject WScript.Shell).CreateShortcut($env:ATRIL_LINK)
$link.TargetPath = $env:ATRIL_TARGET
$link.Arguments = $env:ATRIL_ARGUMENTS
$link.WorkingDirectory = $env:ATRIL_FOLDER
$link.Description = $env:ATRIL_SAYS
$link.Save()`;

export function removeMenu(menu: string): void {
  rmSync(menu, { recursive: true, force: true });
}
