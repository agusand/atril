/** Refusals that can be accepted later without changing anything. The rest are never sent again by themselves. */
const FOR_NOW: ReadonlySet<string> = new Set(["read-only", "newer-database", "content-unavailable", "disk-full", "implausible-time", "unknown-reference", "unknown-successor", "unknown-change"]);

export function isForNow(code: string): boolean {
  return FOR_NOW.has(code);
}
