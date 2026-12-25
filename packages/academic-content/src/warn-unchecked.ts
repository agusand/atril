import type { Part, Work } from "./schema/work.ts";
import { isPlanned } from "./route.ts";
import { named, warning, type Loaded, type Warning } from "./warning.ts";

type Edition = Work["editions"][number];

/** What an activity uses of an edition. Without `parts`, the whole of it. */
interface Use {
  program: string;
  edition: string;
  parts: readonly string[] | undefined;
}

/** Looks for editions and chapters that nobody compared with a source: those that the readings use, and those that are only planned. */
export function warnAboutUnchecked(loaded: Loaded): Warning[] {
  return [...warnAboutReadWorks(loaded), ...warnAboutPlannedWorks(loaded)];
}

/** One for each edition of each program, because one look at the table of contents settles all its chapters. */
function warnAboutReadWorks(loaded: Loaded): Warning[] {
  const uses = Map.groupBy(usesIn(loaded), ({ program, edition }) => `${program} ${edition}`);
  return [...uses.values()].flatMap(([first, ...rest]): Warning[] => {
    if (first === undefined) return [];
    const { program, edition: reference } = first;
    const [id = "", editionId] = reference.split("/");
    const found = loaded.works.get(id);
    const index = found?.document.editions.findIndex((each) => each.id === editionId) ?? -1;
    const edition = found?.document.editions[index];
    if (found === undefined || edition === undefined) return [];

    const unchecked = new Set(uncheckedParts(edition.contents, edition.contentsVerification));
    const isBacked = isEditionBacked(found.document, edition);
    const doubtful = new Set([first, ...rest].flatMap(({ parts }) => parts?.filter((part) => unchecked.has(part)) ?? (isBacked ? [] : ["all"])));
    if (doubtful.size === 0) return [];
    return [warning(
      "unchecked-reading", { file: found.file, program }, ["editions", index],
      `The program "${program}" uses ${[...doubtful].join(", ")} of ${named({ title: found.document.title, id: reference })}, and nobody checked it against a source.`,
      'Open its table of contents, and record it in the "contentsVerification" of the edition, or in the "verification" of a part that has its own. ' +
        'For a whole work, its title page and the "verification" of the edition are enough. If you cannot open it, say in a "note" what is from memory.',
    )];
  });
}

function usesIn({ activities, routes }: Loaded): Use[] {
  return routes.flatMap(({ program, stages }) => stages.flatMap(({ stretches }) => stretches).flatMap(({ steps }) => steps).flatMap(({ activity }) =>
    (activities.get(activity)?.document.resources ?? []).map(({ edition, parts }) => ({ program, edition, parts }))));
}

function warnAboutPlannedWorks({ routes, works }: Loaded): Warning[] {
  const seen = new Set<string>();
  return routes.flatMap(({ file, program, stages }) => stages.filter(isPlanned).flatMap(({ stage, path }) =>
    (stage.resources ?? []).flatMap(({ edition }, index): Warning[] => {
      const [id = "", editionId] = edition.split("/");
      const work = works.get(id)?.document;
      const key = `${program} ${edition}`;
      if (work === undefined || seen.has(key) || isEditionBacked(work, work.editions.find((each) => each.id === editionId))) return [];
      seen.add(key);
      return [warning(
        "unchecked-edition", { file, program }, [...path, "resources", index, "edition"],
        `The stage "${stage.title}" plans to read ${named({ title: work.title, id: edition })}, and nobody checked that edition against a source.`,
        `Open its title page, its table of contents or the page of its publisher, and record it in the "verification" or the "contentsVerification" of the edition.`,
      )];
    })));
}

/** Whether something of the work, of that edition or of its chapters was checked against a source. */
function isEditionBacked(work: Work, { verification, contentsVerification, contents = [] }: Partial<Edition> = {}): boolean {
  return [work.verification, verification, contentsVerification].some((each) => each?.status === "verified") || contents.some(isPartVerified);
}

function isPartVerified({ verification, parts = [] }: Part): boolean {
  return verification?.status === "verified" || parts.some(isPartVerified);
}

/** Each part has its own state or, without it, that of what contains it. */
function uncheckedParts(parts: readonly Part[] = [], inherited: Part["verification"]): string[] {
  return parts.flatMap(({ id, verification = inherited, parts: inside }) => [
    ...(verification?.status === "verified" ? [] : [id]), ...uncheckedParts(inside, verification),
  ]);
}
