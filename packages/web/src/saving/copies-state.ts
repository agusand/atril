import type { BackupsAnswer } from "server/protocol";

/** What went wrong the last time. That the study is damaged matters more than any folder. */
export function failureOf({ main, second }: BackupsAnswer): { code: string; where: "main" | "second" } | null {
  const failures = ([["main", main], ["second", second]] as const).flatMap(([where, copies]) => (copies?.failure == null ? [] : [{ code: copies.failure, where }]));
  return failures.find(({ code }) => code === "damaged") ?? failures[0] ?? null;
}

/** The newest copy of any folder. */
export function lastCopyOf({ main, second }: BackupsAnswer): string | null {
  return [main.last, second?.last ?? null].filter((time) => time !== null).sort().at(-1) ?? null;
}

/** The copies that a newer version of Atril wrote, the last one first. The same one can be in both folders. */
export function newerOf({ main, second }: BackupsAnswer): BackupsAnswer["main"]["newer"] {
  const all = [...main.newer, ...second?.newer ?? []];
  return all.filter(({ file }, i) => all.findIndex((other) => other.file === file) === i).sort((a, b) => (a.time < b.time ? 1 : -1));
}

/** What is known of the copy outside of the computer. `time` is when the one that is there was made. */
export type Away =
  | { kind: "kept" | "behind"; time: string }
  | { kind: "failed"; time: string | null }
  | { kind: "none" | "public" | "unknown" };

/**
 * Null when nothing is known of it but there is a copy on another disk, which is enough. It is sent from the main folder, so only
 * with that one is it compared: the same copy can have a later date in the second.
 */
export function awayOf({ main, second, outside }: BackupsAnswer): Away | null {
  if (outside === null) return second === null || second.sameVolume ? { kind: "unknown" } : null;
  const time = outside.last?.time ?? null;
  if (outside.isPublic) return { kind: "public" };
  if (outside.hasFailed) return { kind: "failed", time };
  if (time === null) return { kind: "none" };
  return { kind: main.last !== null && time < main.last ? "behind" : "kept", time };
}
