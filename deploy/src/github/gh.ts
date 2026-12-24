import { spawnSync } from "node:child_process";

export interface GhAnswer {
  isWell: boolean;
  stdout: string;
  stderr: string;
}
/** The program of GitHub, with the account that the person already opened in it. Tests give another one. */
export type Gh = (...args: string[]) => GhAnswer;

export const NOT_INSTALLED = "gh is not installed";
const PATIENCE_MS = 60_000;

export const gh: Gh = (...args) => {
  const { status, stdout, stderr, error } = spawnSync("gh", args, {
    encoding: "utf8", windowsHide: true, timeout: PATIENCE_MS, env: { ...process.env, GH_PROMPT_DISABLED: "1", NO_COLOR: "1" },
  });
  if (error !== undefined) return { isWell: false, stdout: "", stderr: "code" in error && error.code === "ENOENT" ? NOT_INSTALLED : error.message };
  return { isWell: status === 0, stdout, stderr };
};
