import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { delimiter, join } from "node:path";
import { fileURLToPath } from "node:url";
import { TutorProblem } from "../problem.ts";
import type { EngineLaunch } from "./client.ts";
import { REPORT_TOOL } from "./locks.ts";

/** Where Gentle Shell is, and its connection with the Claude subscription of the person. */
export interface EngineFiles {
  readonly launcher: string;
  readonly provider: string;
}

/**
 * The npm shim in PATH is a `.cmd` file, which Node does not start without a shell, so the script beside it is run with this Node.
 */
export function findEngine(path = process.env["PATH"] ?? "", home = homedir()): EngineFiles {
  const launcher = path.split(delimiter).map((folder) => join(folder, "node_modules", "gentle-pi", "bin", "gentle-shell.mjs")).find((file) => existsSync(file));
  const provider = join(home, ".gentle-shell", "agent", "npm", "node_modules", "pi-claude-bridge");
  if (launcher === undefined || !existsSync(provider)) throw new TutorProblem("not-installed");
  return { launcher, provider };
}

/**
 * Only what Windows, Node and the engine's own sign-in need. A list of what is allowed keeps out the keys of any provider, and the
 * variables of an agent session that Atril was started from.
 */
const INHERITED_VARIABLES = [
  "APPDATA", "COMSPEC", "HOMEDRIVE", "HOMEPATH", "LOCALAPPDATA", "PATH", "PATHEXT", "PROGRAMDATA",
  "PROGRAMFILES", "SYSTEMDRIVE", "SYSTEMROOT", "TEMP", "TMP", "USERNAME", "USERPROFILE", "WINDIR",
];

/**
 * The connection with Claude puts the instructions of Claude Code before ours and reads the settings and hooks of the person,
 * unless told otherwise. The sign-in is not one of those settings.
 */
const PROVIDER_SETTINGS = {
  provider: { systemPromptPreset: false, userSettings: false, disableAllHooks: true, strictMcpConfig: true, autoMemoryEnabled: false },
};

/** Without retries of its own: an answer that begins again would repeat what is already on the screen. */
const ENGINE_SETTINGS = { retry: { enabled: false } };

export interface TutorLaunch extends EngineLaunch {
  /** What the engine has to have as its only instructions. */
  readonly instructions: string;
}

/** `folder` is only for the engine: its settings, apart from those of the person, and an empty place to work. */
export function engineLaunch({ launcher, provider }: EngineFiles, folder: string): TutorLaunch {
  const instructionsFile = beside("tutor-prompt.md");
  const instructions = readInstructions(instructionsFile);
  const home = join(folder, "home");
  const workspace = join(folder, "work");
  mkdirSync(home, { recursive: true });
  mkdirSync(workspace, { recursive: true });
  // Written each time, so that nothing that changed them in between counts.
  writeFileSync(join(home, "claude-bridge.json"), JSON.stringify(PROVIDER_SETTINGS));
  writeFileSync(join(home, "settings.json"), JSON.stringify(ENGINE_SETTINGS));
  const inherited = Object.entries(process.env).filter(([name]) => INHERITED_VARIABLES.includes(name.toUpperCase()));
  return {
    command: process.execPath,
    // There is no `--model`: Gentle Shell can override it, so it is set and checked before each question.
    args: [
      launcher, "--home", home, "--",
      ...["--mode", "rpc", "--offline", "--no-session"],
      ...["--no-extensions", "--no-mcp", "--no-skills", "--no-prompt-templates", "--no-context-files", "--no-approve"],
      ...["--extension", provider], // `--no-extensions` drops it too.
      ...["--extension", beside("extension.ts")],
      ...["--tools", REPORT_TOOL],
      ...["--system-prompt", instructionsFile],
    ],
    cwd: workspace,
    env: {
      ...Object.fromEntries(inherited),
      GENTLE_SHELL_NO_AUTO_SETUP: "1",
      GENTLE_PI_CONFIG_HOME: join(folder, "config"),
      // Claude Code would keep each question, with the private solution, among the conversations of the person.
      CLAUDE_CODE_SKIP_PROMPT_HISTORY: "1",
      // It would open the files that a text names with "@". It is a second lock: see `inert` in engine-message.ts.
      CLAUDE_CODE_DISABLE_ATTACHMENTS: "1",
    },
    instructions,
  };
}

/** The engine takes the name of a file that does not exist as if it were the instructions, and answers. */
function readInstructions(file: string): string {
  let text = "";
  try {
    text = readFileSync(file, "utf8");
  } catch (cause) {
    throw new TutorProblem("could-not-start", { cause });
  }
  if (text.trim() === "") throw new TutorProblem("could-not-start", { cause: new Error(`${file} is empty`) });
  return text;
}

function beside(file: string): string {
  return fileURLToPath(new URL(file, import.meta.url));
}
