import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { fingerprintOf } from "../../packages/server/src/content-fingerprint.ts";

// The study says with which content each thing was written, by its fingerprint. This list says in which commit of the repository that
// content is, so that in many years one can still read what a question or an answer said. It is next to the study, and not with the
// program, which is replaced and uninstalled. It is only added to.

const FILE = "installed-contents.jsonl";

/** What the fingerprint depends on: the content, its rules, and how they are summed up. All of it has to be in the commit. */
export const NAMED_BY_FINGERPRINT = ["content", "packages/academic-content", "packages/server/src/content-fingerprint.ts"];

/** Before the release is in use: a line too many does no harm, and one that is missing cannot be known later. */
export async function noteContent(dataDirectory: string, { release, folder, commit, now }: { release: string; folder: string; commit: string; now: Date }): Promise<void> {
  const contentFingerprint = await fingerprintOf(join(folder, "content"));
  appendFileSync(join(dataDirectory, FILE), `${JSON.stringify({ installedAt: now.toISOString(), contentFingerprint, commit, release })}\n`, { flush: true });
}
