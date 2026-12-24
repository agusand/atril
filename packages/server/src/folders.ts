import { realpathSync, statSync } from "node:fs";
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from "node:path";

/** Whether a folder is another one or is inside it, after following links. */
export function isInside(folder: string, parent: string): boolean {
  const path = relative(realPath(parent), realPath(folder));
  return path === "" || (path !== ".." && !path.startsWith(`..${sep}`) && !isAbsolute(path));
}

/** The volume where a folder is or would be. Two volumes can be on the same disk. */
export function volumeOf(folder: string): number | undefined {
  for (let current = resolve(folder); ; current = dirname(current)) {
    const found = statSync(current, { throwIfNoEntry: false });
    if (found !== undefined) return found.isDirectory() ? found.dev : undefined;
    if (dirname(current) === current) return undefined;
  }
}

/** Follows links in the part of a path that exists. */
function realPath(path: string): string {
  const full = resolve(path);
  try {
    return realpathSync.native(full);
  } catch {
    return dirname(full) === full ? full : join(realPath(dirname(full)), basename(full));
  }
}
