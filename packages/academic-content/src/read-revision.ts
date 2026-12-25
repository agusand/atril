import { spawnSync } from "node:child_process";
import { decode, isContentFile, unreadableFile, type Source } from "./load-content.ts";
import type { ContentFile } from "./parse-document.ts";
import type { Problem } from "./problem.ts";

/** Long enough for years of content on a slow disk. */
const GIT_LIMIT = { timeout: 60_000, maxBuffer: 1024 ** 3 };

/** Git could not give the version that was asked for. */
export class RevisionError extends Error {}

/** Reads the files that a directory had in a revision of its repository, with names relative to the directory. */
export function readRevision(directory: string, revision: string): Source {
  const commit = git(directory, ["rev-parse", "--verify", "--quiet", "--end-of-options", `${revision}^{commit}`], `There is no revision "${revision}" in the repository of ${directory}.`)
    .toString("utf8").trim();
  // Run from the directory, it lists only what is in it, with relative names. Links, whose mode is 120000, are not followed.
  const listed = git(directory, ["ls-tree", "-r", "-z", commit]).toString("utf8").split("\0").flatMap((entry) => {
    const [, blob, path] = /^100\d{3} blob ([0-9a-f]+)\t([^]+)$/.exec(entry) ?? [];
    return blob !== undefined && path !== undefined && isContentFile(path) ? [{ blob, path }] : [];
  });
  if (listed.length === 0) throw new RevisionError(`There were no .yaml files in ${directory} at the revision "${revision}".`);

  const files: ContentFile[] = [];
  const unreadable: Problem[] = [];
  const contents = git(directory, ["cat-file", "--batch"], undefined, listed.map(({ blob }) => `${blob}\n`).join(""));
  let at = 0;
  for (const { path } of listed) {
    // Each one is "<name> blob <size>", a line break, that many bytes and another line break.
    const start = contents.indexOf("\n", at) + 1;
    const end = start + Number(contents.toString("utf8", at, start).trim().split(" ").at(-1));
    at = end + 1;
    try {
      files.push({ path, text: decode(contents.subarray(start, end)) });
    } catch (error) {
      unreadable.push(unreadableFile(path, error));
    }
  }
  return { files, unreadable };
}

function git(directory: string, args: readonly string[], ifRefused?: string, input = ""): Buffer {
  const { status, stdout, stderr, error } = spawnSync("git", args, { cwd: directory, input, windowsHide: true, ...GIT_LIMIT });
  if (error !== undefined) throw new RevisionError(`Git could not be run in ${directory}: ${error.message}`);
  if (status !== 0) throw new RevisionError([ifRefused, stderr.toString("utf8").trim()].filter(Boolean).join(" "));
  return stdout;
}
