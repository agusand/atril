import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { delimiter, join } from "node:path";
import { fileURLToPath } from "node:url";
import { EngineError, type EngineLaunch } from "./engine-client.ts";

const LAUNCHER = join("node_modules", "gentle-pi", "bin", "gentle-shell.mjs");

/** The developer's configured provider: Claude Code's own sign-in, no API key. */
const PROVIDER_EXTENSION = join(homedir(), ".gentle-shell", "agent", "npm", "node_modules", "pi-claude-bridge");

/**
 * Only what Windows, Node and the engine's own sign-in need. An allowlist keeps provider keys and
 * the variables of a surrounding agent session (`PI_*`, `GENTLE_*`, `CLAUDE*`) out of the tutor.
 */
const INHERITED_VARIABLES = [
  "APPDATA", "COMSPEC", "HOMEDRIVE", "HOMEPATH", "LOCALAPPDATA", "PATH", "PATHEXT", "PROGRAMDATA",
  "PROGRAMFILES", "SYSTEMDRIVE", "SYSTEMROOT", "TEMP", "TMP", "USERNAME", "USERPROFILE", "WINDIR",
];

export interface SessionPlace {
  /** Recorded in the session: reopening it needs this folder to exist. */
  readonly workspace: string;
  readonly sessionDir: string;
  /** Opens this session, or creates it when it does not exist. */
  readonly sessionId: string;
}

/**
 * The npm shim on PATH is a `.cmd` file, which Node refuses to start without a shell, so the
 * launcher script beside it is run with this Node.
 */
export function findLauncher(path: string): string {
  const launcher = path.split(delimiter).map((directory) => join(directory, LAUNCHER)).find((file) => existsSync(file));
  if (!launcher) throw new EngineError("unavailable", "Gentle Shell was not found: no folder in PATH contains its npm package");
  return launcher;
}

/** There is no `--model` here: Gentle Shell's active profile overrides it, so set it after the start. */
export function tutorLaunch(launcher: string, place: SessionPlace, studyContext: string): EngineLaunch {
  return engineLaunch(launcher, place, { TUTOR_STUDY_CONTEXT: studyContext }, [
    ...["--no-extensions", "--no-mcp", "--no-skills", "--no-prompt-templates", "--no-context-files", "--no-approve"],
    ...["--extension", PROVIDER_EXTENSION], // `--no-extensions` drops the provider too
    ...["--extension", localFile("../tutor/extension.ts")],
    ...["--tools", "study_context"],
    ...["--system-prompt", localFile("../tutor/system-prompt.md")],
  ]);
}

/** What the developer's own agent would load. For inspection only: never send it a prompt. */
export function defaultLaunch(launcher: string, place: SessionPlace): EngineLaunch {
  return engineLaunch(launcher, place, {}, []);
}

function engineLaunch(launcher: string, place: SessionPlace, env: NodeJS.ProcessEnv, profile: readonly string[]): EngineLaunch {
  const inherited = Object.entries(process.env).filter(([name]) => INHERITED_VARIABLES.includes(name.toUpperCase()));
  return {
    command: process.execPath,
    args: [
      launcher, "--",
      ...["--mode", "rpc", "--offline", "--session-dir", place.sessionDir, "--session-id", place.sessionId],
      ...profile,
    ],
    cwd: place.workspace,
    env: { ...Object.fromEntries(inherited), GENTLE_SHELL_NO_AUTO_SETUP: "1", ...env },
  };
}

function localFile(relative: string): string {
  return fileURLToPath(new URL(relative, import.meta.url));
}
