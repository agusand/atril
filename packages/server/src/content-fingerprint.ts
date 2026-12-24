import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { buildJsonSchemas } from "academic-content";

/**
 * Raise it when something else changes in what is stored, or when academic-content starts to reject what it accepted, unless
 * its schemas show it. The content is then built again, and the one stored before is served until that succeeds.
 */
const RULES_VERSION = 3;

/** Files open at the same time. Opening them one by one takes five times longer on Windows. */
const FILES_AT_ONCE = 32;

/**
 * Summary of what the content depends on: the name and the bytes of every file, whatever its type, because the loader
 * decides which ones it reads, and the rules that validated them. The service and what builds the application get the same from the
 * same files. Who reads them to show them takes it before and after, and uses it only if both are equal. Otherwise it is left out: the
 * service would keep, as sure, words that were not on screen.
 */
export async function fingerprintOf(directory: string): Promise<string> {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  const paths = entries.filter((entry) => entry.isFile()).map((entry) => join(entry.parentPath, entry.name)).sort();
  const summary = createHash("sha256").update(`${RULES_VERSION} ${JSON.stringify(buildJsonSchemas())}`);
  for (let start = 0; start < paths.length; start += FILES_AT_ONCE) {
    const batch = paths.slice(start, start + FILES_AT_ONCE);
    const digests = await Promise.all(batch.map(digestOf));
    for (const [index, path] of batch.entries()) {
      summary.update(`\n${JSON.stringify(relative(directory, path).split(sep).join("/"))} ${digests[index]}`);
    }
  }
  return summary.digest("hex");
}

async function digestOf(path: string): Promise<string> {
  try {
    return createHash("sha256").update(await readFile(path)).digest("hex");
  } catch {
    // If the loader needs this file, it reports the problem.
    return "unreadable";
  }
}
