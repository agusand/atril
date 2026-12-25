import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { join } from "node:path";
import { text } from "node:stream/consumers";

// How a command waits for another program, or for anything else that may never come, without waiting for ever.

export const POWERSHELL = join(process.env["SystemRoot"] ?? "C:\\Windows", "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
const ENDING_MS = 60_000;

export interface Ended {
  status: number | null;
  stdout: string;
  stderr: string;
}

/** Fails with `late` if something does not come in time. It does not end it: that is for whoever started it. */
export async function within<T>(limitMs: number, work: Promise<T>, late: () => Error): Promise<T> {
  const { promise, reject } = Promise.withResolvers<never>();
  const limit = setTimeout(() => { reject(late()); }, limitMs);
  try {
    return await Promise.race([work, promise]);
  } finally {
    clearTimeout(limit);
  }
}

/** Whether a program that was started with a limit was ended by it. */
export function isLate(error: Error | undefined): boolean {
  return error !== undefined && "code" in error && error.code === "ETIMEDOUT";
}

/** Runs a program until it ends. When the signal says so, it ends it with all that it started, and fails with the reason of the signal. */
export async function run(program: string, args: readonly string[], { signal, input = "", env = process.env }: { signal: AbortSignal; input?: string; env?: NodeJS.ProcessEnv }): Promise<Ended> {
  signal.throwIfAborted();
  const child = spawn(program, args, { env, windowsHide: true, stdio: "pipe" });
  // One that ends without reading what it is told.
  child.stdin.on("error", () => undefined);
  child.stdin.end(input);
  const { promise: cut, reject } = Promise.withResolvers<never>();
  let ending: Promise<void> | undefined;
  const end = () => {
    ending = endTree(child);
    void ending.then(() => { reject(signal.reason); });
  };
  signal.addEventListener("abort", end, { once: true });
  try {
    const [, stdout, stderr] = await Promise.race([Promise.all([once(child, "close"), text(child.stdout), text(child.stderr)]), cut]);
    return { status: child.exitCode, stdout, stderr };
  } finally {
    signal.removeEventListener("abort", end);
    // It closes before the last of its programs ends.
    await ending;
    signal.throwIfAborted();
  }
}

/** Ends a process of this one and those that it started. Nothing is waited for longer than a limit, also if Windows cannot say which they are. */
async function endTree(child: ChildProcess): Promise<void> {
  const helper = spawn(POWERSHELL, ["-NoProfile", "-NonInteractive", "-Command", END_TREE], {
    windowsHide: true, stdio: "ignore", timeout: ENDING_MS, env: { ...process.env, ATRIL_ROOT: String(child.pid), ATRIL_PARENT: String(process.pid) },
  });
  await once(helper, "exit").catch(() => undefined);
  child.kill("SIGKILL");
  child.stdout?.destroy();
  child.stderr?.destroy();
  child.unref();
}

/**
 * Windows does not end the children with the parent, and gives the number of a process that ended to another one. So a child counts only if
 * it began after its parent: Atril, which is running, must never be taken for one of these. It looks again until there are no new ones.
 */
const END_TREE = `$known = @()
do {
  $all = @(Get-CimInstance Win32_Process)
  $new = @($all | Where-Object { $known.Count -eq 0 -and $_.ProcessId -eq [uint32]$env:ATRIL_ROOT -and $_.ParentProcessId -eq [uint32]$env:ATRIL_PARENT })
  $ended = $known.Count
  $known += $new
  for ($i = 0; $i -lt $known.Count; $i++) {
    $one = $known[$i]
    $known += @($all | Where-Object { $_.ParentProcessId -eq $one.ProcessId -and $_.CreationDate -ge $one.CreationDate -and $known.ProcessId -notcontains $_.ProcessId })
  }
  for ($i = $ended; $i -lt $known.Count; $i++) { Stop-Process -Id $known[$i].ProcessId -Force -ErrorAction SilentlyContinue }
} while ($known.Count -gt $ended)`;
