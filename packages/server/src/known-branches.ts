import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { z } from "zod";
import type { Point } from "./copies.ts";
import { orCopyFailed, putInPlace } from "./files.ts";

// The answers "I know, I restored an older one". Each names a branch of the history by its first change that the study does
// not have. That change is in the copy that was asked about, in those of the same branch before it and in what follows it.
// They are in a file of their own, because an answer kept inside the study would go away with the study that is replaced.

const known = z.strictObject({ branches: z.array(z.strictObject({ seq: z.int(), digest: z.string() })) });

/** None if the file is missing or cannot be read: the worst outcome is to be asked again. */
export function knownBranches(dataDirectory: string): Point[] {
  try {
    return known.parse(JSON.parse(readFileSync(fileIn(dataDirectory), "utf8"))).branches;
  } catch {
    return [];
  }
}

export function rememberBranch(dataDirectory: string, branch: Point): void {
  const others = knownBranches(dataDirectory).filter(({ digest }) => digest !== branch.digest);
  write(dataDirectory, [...others, { seq: branch.seq, digest: branch.digest }]);
}

/** Once the study has a branch again, losing it another time is something new. */
export function forgetBranches(dataDirectory: string, isInStudy: (branch: Point) => boolean): void {
  const before = knownBranches(dataDirectory);
  const left = before.filter((branch) => !isInStudy(branch));
  if (left.length < before.length) write(dataDirectory, left);
}

function write(dataDirectory: string, branches: readonly Point[]): void {
  const file = fileIn(dataDirectory);
  orCopyFailed(file, () => {
    writeFileSync(`${file}.partial`, JSON.stringify({ branches }));
    putInPlace(`${file}.partial`, file);
  });
}

function fileIn(dataDirectory: string): string {
  return join(dataDirectory, "known-branches.json");
}
