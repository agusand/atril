import type { Activity } from "./schema/activity.ts";
import { parseReference } from "./schema/common.ts";
import type { Readings } from "./readings.ts";
import { named, warning, type Loaded, type Warning } from "./warning.ts";

/** Looks for chapters that two readings of the same route have, unless the second one says that it is on purpose. */
export function warnAboutRepeats({ activities, routes, readings }: Loaded): Warning[] {
  return routes.flatMap(({ program, stages }) => {
    /** Each part, with the first activity of the route that reads it. */
    const readBy = new Map<string, Activity>();
    return stages.flatMap(({ stretches }) => stretches.flatMap(({ steps }) => steps)).flatMap(({ activity: id }) => {
      const found = activities.get(id);
      if (found === undefined) return [];
      const { file, document } = found;
      const known = new Set(readings.saidToBeKnown(document.prerequisites));
      const warnings = (document.resources ?? []).flatMap((resource, index) => {
        const repeated = new Map<Activity, Set<string>>();
        for (const part of readings.of(resource)) {
          const first = readBy.get(part);
          if (first === undefined || known.has(part) || known.has(`activity:${first.id}`)) continue;
          repeated.set(first, (repeated.get(first) ?? new Set()).add(part));
        }
        return [...repeated].map(([first, parts]) => warning(
          "repeated-reading", { file, program }, ["resources", index],
          `${named(document)} reads ${describe(parts, readings)}, which was already read in ${named(first)}.`,
          `If it is a mistake, take it out of one of them. If it is read again on purpose, say it with a prerequisite of this activity: ` +
            `{ target: activity:${first.id}, relation: review, note: <why it is worth reading again> }.`,
        ));
      });
      for (const part of (document.resources ?? []).flatMap((resource) => readings.of(resource))) {
        if (!readBy.has(part)) readBy.set(part, document);
      }
      return warnings;
    });
  });
}

/** Names the largest pieces: a chapter, and not each one of its sections. */
function describe(parts: ReadonlySet<string>, readings: Readings): string {
  const byEdition = new Map<string, string[]>();
  const whole: string[] = [];
  for (const reference of parts) {
    if (parts.has(readings.ownerOf(reference) ?? "")) continue;
    const { kind, id } = parseReference(reference);
    if (kind === "edition") whole.push(`all of ${id}`);
    else {
      const separator = id.lastIndexOf("/");
      const edition = id.slice(0, separator);
      byEdition.set(edition, [...(byEdition.get(edition) ?? []), `"${id.slice(separator + 1)}"`]);
    }
  }
  return [...whole, ...[...byEdition].map(([edition, ids]) => `${ids.join(", ")} of ${edition}`)].join(" and ");
}
