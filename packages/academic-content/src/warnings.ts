import type { LoadedFile } from "./ledger.ts";
import { Readings } from "./readings.ts";
import { isPlanned, routesOf, type Stretch } from "./route.ts";
import type { Activity } from "./schema/activity.ts";
import type { Exercise } from "./schema/exercise.ts";
import type { Part, Work } from "./schema/work.ts";
import { warnAboutPrerequisites } from "./warn-prerequisites.ts";
import { warnAboutRepeats } from "./warn-repeats.ts";
import { named, warning, type Loaded, type Warning } from "./warning.ts";

/** Looks for what a person would find late, in files that are valid together. */
export function warningsOf(files: readonly LoadedFile[]): Warning[] {
  const activities = new Map<string, { file: string; document: Activity }>();
  const exercises = new Map<string, { file: string; document: Exercise }>();
  const works = new Map<string, Work>();
  const routes: Loaded["routes"][number][] = [];
  for (const { file, document } of files) {
    if (document.kind === "activity") activities.set(document.id, { file, document });
    else if (document.kind === "exercise") exercises.set(document.id, { file, document });
    else if (document.kind === "work") works.set(document.id, document);
    else if (document.kind === "program") routes.push(...routesOf(document).map((route) => ({ ...route, file, program: document.id })));
  }
  const loaded: Loaded = { activities, exercises, routes, readings: new Readings(files) };

  const found = [
    ...warnAboutPrerequisites(loaded), ...warnAboutRepeats(loaded), ...warnAboutUnused(loaded), ...warnAboutPhases(loaded),
    ...warnAboutPlannedWorks(loaded, works),
  ];
  // Two routes can have the same readings.
  return [...new Map(found.map((each) => [`${each.file} ${each.path} ${each.message}`, each])).values()];
}

function warnAboutUnused({ activities, exercises, routes }: Loaded): Warning[] {
  const stretches = routes.flatMap(({ stages }) => stages.flatMap((stage) => stage.stretches));
  const inRoute = new Set(stretches.flatMap(({ steps }) => steps.map(({ activity }) => activity)));
  const used = new Set([
    ...stretches.flatMap(({ phase }) => phase?.closing ?? []),
    ...[...activities.values()].flatMap(({ document }) => document.exercises ?? []),
  ]);
  return [
    ...[...activities.values()].filter(({ document }) => !inRoute.has(document.id)).map(({ file, document }) => warning(
      "unused-activity", file, ["id"], `No route has the activity ${named(document)}.`,
      'Add it to the "steps" of a phase or a stage. If it is no longer wanted, delete it and record it in the ledger of changes.',
    )),
    ...[...exercises.values()].filter(({ document }) => !used.has(document.id)).map(({ file, document }) => warning(
      "unused-problem", file, ["id"], `No phase closes with the problem ${named(document)}, and no activity has it.`,
      'Name it in the "closing" of its phase, or in the "exercises" of an activity. If it is no longer wanted, delete it and record it in the ledger.',
    )),
  ];
}

function warnAboutPhases({ routes }: Loaded): Warning[] {
  return routes.flatMap(({ file, stages }) => stages.flatMap(({ stretches }) => stretches).flatMap(({ phase, steps, path }): Warning[] => {
    if (phase === undefined) return [];
    const missing = missingIn({ phase, steps });
    if (missing.length === 0) return [];
    const list = missing.length === 1 ? missing[0] : `${missing.slice(0, -1).join(", ")} or ${missing.at(-1)}`;
    return [warning(
      "incomplete-phase", file, path, `The phase "${phase.title}" has no ${list}.`,
      'Write what is missing: "objectives", "steps" and "closing". If the phase is only planned, leave it so: the application says it.',
    )];
  }));
}

function missingIn({ phase, steps }: Pick<Stretch, "phase" | "steps">): string[] {
  return [
    ...((phase?.objectives ?? []).length === 0 ? ["objectives"] : []), ...(steps.length === 0 ? ["readings"] : []),
    ...(phase?.closing === undefined ? ["closing problem"] : []),
  ];
}

function warnAboutPlannedWorks({ routes }: Loaded, works: ReadonlyMap<string, Work>): Warning[] {
  const seen = new Set<string>();
  return routes.flatMap(({ file, stages }) => stages.filter(isPlanned).flatMap(({ stage, path }) =>
    (stage.resources ?? []).flatMap(({ edition }, index): Warning[] => {
      const [id = "", editionId] = edition.split("/");
      const work = works.get(id);
      if (work === undefined || seen.has(edition) || isBacked(work, editionId)) return [];
      seen.add(edition);
      return [warning(
        "unchecked-edition", file, [...path, "resources", index, "edition"],
        `The stage "${stage.title}" plans to read ${named({ title: work.title, id: edition })}, and nobody checked that edition against a source.`,
        `Open its title page, its table of contents or the page of its publisher, and record it in the "verification" or the "contentsVerification" of the edition.`,
      )];
    })));
}

/** Whether something of the work, of that edition or of its chapters was checked against a source. */
function isBacked(work: Work, edition: string | undefined): boolean {
  const { verification, contentsVerification, contents = [] } = work.editions.find(({ id }) => id === edition) ?? {};
  return [work.verification, verification, contentsVerification].some((each) => each?.status === "verified") || contents.some(isPartVerified);
}

function isPartVerified({ verification, parts = [] }: Part): boolean {
  return verification?.status === "verified" || parts.some(isPartVerified);
}
