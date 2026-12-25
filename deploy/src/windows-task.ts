import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { Problem, type Home } from "./home.ts";
import { isLate } from "./run.ts";

const system = join(process.env["SystemRoot"] ?? "C:\\Windows", "System32");
const PATIENCE_MS = 60_000;

/** An installation in another folder, as those of tests, never touches the task of the person. */
export function taskName({ folder, isUsual }: Home): string {
  return isUsual ? "Atril" : `Atril de prueba ${createHash("sha256").update(folder.toLowerCase()).digest("hex").slice(0, 8)}`;
}

/**
 * The task that runs Atril without a window. Windows starts it when the person enters or, without a trigger, only when it is asked to. It needs no administrator rights because it is only for that person.
 * `conhost --headless` gives Node a console that is never shown. Windows would also hide it by running the task without a
 * session, but it asks for administrator rights to create that one. Starting again after a fall is for the supervisor: Windows
 * only sees the end of conhost.
 */
export function taskFor({ folder, launcher }: Home, user: string, node: string, startsWithWindows: boolean): string {
  return `<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <RegistrationInfo><Description>Atril: el servicio de estudio de esta computadora.</Description></RegistrationInfo>
  <Triggers>${startsWithWindows ? `<LogonTrigger><Enabled>true</Enabled><UserId>${escaped(user)}</UserId></LogonTrigger>` : ""}</Triggers>
  <Principals>
    <Principal id="Author"><UserId>${escaped(user)}</UserId><LogonType>InteractiveToken</LogonType><RunLevel>LeastPrivilege</RunLevel></Principal>
  </Principals>
  <Settings>
    <MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>
    <DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>
    <StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>
    <ExecutionTimeLimit>PT0S</ExecutionTimeLimit>
    <Priority>5</Priority>
  </Settings>
  <Actions Context="Author">
    <Exec>
      <Command>${escaped(join(system, "conhost.exe"))}</Command>
      <Arguments>${escaped(`--headless "${node}" "${launcher}" supervise`)}</Arguments>
      <WorkingDirectory>${escaped(folder)}</WorkingDirectory>
    </Exec>
  </Actions>
</Task>
`;
}

/** Creates the task, or leaves it as it has to be. */
export function registerTask(home: Home, startsWithWindows: boolean): void {
  const file = join(home.folder, "task.xml");
  // The encoding that Windows expects of these files.
  writeFileSync(file, `\ufeff${taskFor(home, `${process.env["USERDOMAIN"]}\\${process.env["USERNAME"]}`, process.execPath, startsWithWindows)}`, "utf16le");
  try {
    orFail(schtasks("/create", "/tn", taskName(home), "/xml", file, "/f"), "No pude crear la tarea programada de Windows.");
  } finally {
    rmSync(file);
  }
}

export function runTask(home: Home): void {
  orFail(schtasks("/run", "/tn", taskName(home)), "Windows no pudo arrancar la tarea programada.");
}

export function hasTask(home: Home): boolean {
  return schtasks("/query", "/tn", taskName(home)).status === 0;
}

export function deleteTask(home: Home): void {
  if (hasTask(home)) orFail(schtasks("/delete", "/tn", taskName(home), "/f"), "No pude borrar la tarea programada de Windows.");
}

function schtasks(...args: string[]) {
  return spawnSync(join(system, "schtasks.exe"), args, { encoding: "latin1", windowsHide: true, timeout: PATIENCE_MS });
}

function orFail({ status, stderr, error }: ReturnType<typeof schtasks>, what: string): void {
  if (status !== 0) throw new Problem(`${what} ${isLate(error) ? "No contestó en 1 minuto. Probá de nuevo en un rato." : stderr.trim()}`);
}

function escaped(text: string): string {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
