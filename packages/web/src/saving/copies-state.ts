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

/** Whether one failure of a disk would take the study and its copies. */
export function isOnOneDisk({ second }: BackupsAnswer): boolean {
  return second === null || second.sameVolume;
}
