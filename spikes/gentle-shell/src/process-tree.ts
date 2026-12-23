import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { isRecord } from "./engine-records.ts";

export interface ProcessRow {
  readonly pid: number;
  readonly parentPid: number;
  readonly startedAtMs: number;
}

const LIST_PROCESSES =
  "Get-CimInstance Win32_Process | Where-Object CreationDate | Select-Object ProcessId, ParentProcessId, " +
  "@{ n = 'StartedAtMs'; e = { ([DateTimeOffset]$_.CreationDate).ToUnixTimeMilliseconds() } } | ConvertTo-Json -Compress";

/** Windows only. Ids of every live process started, directly or not, by `rootPid`. */
export async function descendants(rootPid: number): Promise<readonly number[]> {
  return descendantsOf(rootPid, await listProcesses());
}

export async function stillAlive(pids: readonly number[]): Promise<readonly number[]> {
  const live = new Set((await listProcesses()).map((row) => row.pid));
  return pids.filter((pid) => live.has(pid));
}

export function descendantsOf(rootPid: number, processes: readonly ProcessRow[]): readonly number[] {
  const found: ProcessRow[] = processes.filter((row) => row.pid === rootPid);
  for (const parent of found) {
    // Windows reuses process ids: an older process only has the id of a parent that died long ago.
    found.push(...processes.filter((row) => row.parentPid === parent.pid && row.startedAtMs >= parent.startedAtMs && !found.includes(row)));
  }
  return found.slice(1).map((row) => row.pid);
}

async function listProcesses(): Promise<readonly ProcessRow[]> {
  const options = { timeout: 20_000, windowsHide: true, maxBuffer: 10_000_000 };
  const { stdout } = await promisify(execFile)("powershell", ["-NoProfile", "-Command", LIST_PROCESSES], options);
  const rows: unknown = JSON.parse(stdout);
  if (!Array.isArray(rows)) throw new TypeError("expected a list of processes");
  return rows.filter(isRecord).map((row) => ({
    pid: Number(row["ProcessId"]),
    parentPid: Number(row["ParentProcessId"]),
    startedAtMs: Number(row["StartedAtMs"]),
  }));
}
