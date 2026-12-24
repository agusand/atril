import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { alone } from "../control.ts";
import type { Home } from "../home.ts";
import { readConnection, readSendState, writeSendState } from "./connection.ts";
import { whyWarn } from "./due.ts";

/** Tells the person, when the copies stopped arriving, with a notice of Windows: nobody opens `estado` if all seems well. */
export async function warnIfNeeded(home: Home, now: Date, notify: (text: string) => boolean = notifyInWindows): Promise<void> {
  await alone(home, () => {
    const connection = readConnection(home);
    if (connection === undefined) return Promise.resolve();
    const state = readSendState(home);
    const why = whyWarn(state, connection.connectedAt, now);
    if (why !== undefined && notify(why)) writeSendState(home, { ...state, warnedAt: now.toISOString() });
    return Promise.resolve();
  }, "copies");
}

/**
 * PowerShell is the only program of Windows that can show one without installing anything, so the notice carries its name. The text
 * goes in the environment, and never as part of the script.
 */
export function noticeScript(isSilent = false): string {
  return `$ErrorActionPreference = 'Stop'
[void][Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime]
$xml = [Windows.UI.Notifications.ToastNotificationManager]::GetTemplateContent([Windows.UI.Notifications.ToastTemplateType]::ToastText02)
$texts = $xml.GetElementsByTagName('text')
[void]$texts.Item(0).AppendChild($xml.CreateTextNode('Atril'))
[void]$texts.Item(1).AppendChild($xml.CreateTextNode($env:ATRIL_NOTICE))
$toast = [Windows.UI.Notifications.ToastNotification]::new($xml)
$toast.Tag = 'atril'${isSilent ? "\n$toast.SuppressPopup = $true" : ""}
$app = '{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\\WindowsPowerShell\\v1.0\\powershell.exe'
[Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($app).Show($toast)`;
}

function notifyInWindows(text: string): boolean {
  const program = join(process.env["SystemRoot"] ?? "C:\\Windows", "System32", "WindowsPowerShell", "v1.0", "powershell.exe");
  const { status } = spawnSync(program, ["-NoProfile", "-NonInteractive", "-Command", noticeScript()], { windowsHide: true, timeout: 60_000, stdio: "ignore", env: { ...process.env, ATRIL_NOTICE: text } });
  return status === 0;
}
