import { join } from "node:path";
import { endOf, lastInCommon, namesIn, openPersonal, orUndefined } from "../../packages/server/src/copies.ts";

/** A copy that an older release can read. */
export interface OlderCopy {
  file: string;
  /** In UTC. */
  time: string;
  changes: number;
  /** How many changes the study has and it does not. Null when it cannot be known. */
  lost: number | null;
}

/**
 * The copy made before the study was changed to newer tables: the one that was written down or, if the service already deleted it,
 * the last of those that the service makes before a migration and never deletes. It only reads.
 */
export function findOlderCopy(dataDirectory: string, named: string | null, version: number): OlderCopy | undefined {
  const folder = join(dataDirectory, "backups");
  const all = namesIn(folder);
  for (const { name, time } of [...all.filter(({ name }) => join(folder, name) === named), ...all.filter(({ isBeforeMigration }) => isBeforeMigration)]) {
    const file = join(folder, name);
    const found = orUndefined(() => openPersonal(file, {}, (copy) => {
      if (copy.version() > version) return undefined;
      const lost = orUndefined(() => openPersonal(join(dataDirectory, "personal.db"), {}, (study) => (endOf(study)?.seq ?? 0) - lastInCommon(copy, study)));
      return { file, time, changes: endOf(copy)?.seq ?? 0, lost: lost ?? null };
    }));
    if (found !== undefined) return found;
  }
  return undefined;
}
