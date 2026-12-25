import type { Path } from "./problem.ts";
import type { Readings } from "./readings.ts";
import { isPlanned } from "./route.ts";
import type { Activity } from "./schema/activity.ts";
import { describeReference, parseReference } from "./schema/common.ts";
import { named, warning, type Loaded, type Warning } from "./warning.ts";

type Prerequisites = NonNullable<Activity["prerequisites"]>;

/** A moment of a route: what it needs, and what one has after it. References are typed. */
interface Moment {
  name: string;
  file: string;
  path: Path;
  prerequisites: Prerequisites;
  covers: readonly string[];
}

/** Looks for what is needed before it comes, or never comes, in each route. */
export function warnAboutPrerequisites(loaded: Loaded): Warning[] {
  return loaded.routes.flatMap((route) => {
    const moments = momentsOf(route, loaded);
    const firstWith = firstMomentWith(moments, loaded.readings);
    // What the first one lacks, the next ones lack for the same reason.
    const said = new Set<string>();
    const elsewhere = new Set(loaded.routes.filter(({ program }) => program !== route.program).flatMap(({ stages }) =>
      stages.flatMap(({ reference, stretches }) => [reference, ...stretches.flatMap(({ steps }) => steps.map(({ activity }) => `activity:${activity}`))])));

    return moments.flatMap(({ name, file, path, prerequisites }, now) => prerequisites.flatMap(({ target, relation }, index): Warning[] => {
      const when = firstWith(target);
      if (relation !== "strict" || when < now || elsewhere.has(target) || said.has(target)) return [];
      said.add(target);
      const [at, needs] = [[...path, index, "target"], `The ${name} needs the ${describeReference(target)} before starting`];
      const later = when > now ? moments[when] : undefined;
      if (later !== undefined) {
        return [warning(
          "prerequisite-later", { file, program: route.program }, at, `${needs}, but in the route "${route.name}" it comes later, with the ${later.name}.`,
          'Change the order, or make it "recommended" if one can start without it.',
        )];
      }
      return [warning(
        "prerequisite-uncovered", { file, program: route.program }, at, `${needs}, and nothing in the route "${route.name}" covers it before.`, remedyFor(target),
      )];
    }));
  });
}

function remedyFor(target: string): string {
  const { kind } = parseReference(target);
  const cover = kind === "concept" ? 'Name it in the "concepts" of the earlier activity that teaches it'
    : kind === "activity" ? "Put that activity earlier in the route"
    : kind === "stage" ? "Put that stage earlier in the route"
    : "Add a reading of it earlier in the route";
  return `${cover}. If it is known from before the program, say it at the first stage with the relation "review". If one can start without it, make it "recommended".`;
}

function momentsOf({ stages, file }: Loaded["routes"][number], { activities, exercises, readings }: Loaded): Moment[] {
  const problems = (ids: readonly string[] = []) => ids.flatMap((id): Moment[] => {
    const found = exercises.get(id);
    if (found === undefined) return [];
    return [{ name: `problem ${named(found.document)}`, file: found.file, path: ["prerequisites"], prerequisites: found.document.prerequisites ?? [], covers: [] }];
  });
  return stages.flatMap((placed): Moment[] => {
    const { reference, stage, path, stretches } = placed;
    const name = `stage ${named({ title: stage.title, id: parseReference(reference).id })}`;
    const { prerequisites = [], resources = [] } = stage;
    return [
      { name, file, path: [...path, "prerequisites"], prerequisites, covers: readings.saidToBeKnown(prerequisites) },
      ...stretches.flatMap(({ steps, phase }) => [
        ...steps.flatMap(({ activity }): Moment[] => {
          const found = activities.get(activity);
          if (found === undefined) return [];
          const { document } = found;
          return [
            { name: `activity ${named(document)}`, file: found.file, path: ["prerequisites"], prerequisites: document.prerequisites ?? [], covers: coveredBy(document, readings) },
            ...problems(document.exercises),
          ];
        }),
        ...problems(phase?.closing === undefined ? [] : [phase.closing]),
      ]),
      // What is planned counts: its readings are still to be written, and its books are already chosen.
      { name, file, path, prerequisites: [], covers: [reference, ...(isPlanned(placed) ? resources.flatMap((resource) => readings.of(resource)) : [])] },
    ];
  });
}

function coveredBy({ id, resources = [], concepts = [], prerequisites = [] }: Activity, readings: Readings): string[] {
  return [
    `activity:${id}`, ...resources.flatMap((resource) => readings.of(resource)), ...concepts.map(({ concept }) => `concept:${concept}`),
    ...prerequisites.filter(({ relation }) => relation === "acquired-during").map(({ target }) => target), ...readings.saidToBeKnown(prerequisites),
  ];
}

/** Since which moment one has something, or infinity. A chapter is covered too when all that the catalogue names inside it is. */
function firstMomentWith(moments: readonly Moment[], readings: Readings): (reference: string) => number {
  const first = new Map<string, number>();
  for (const [index, { covers }] of moments.entries()) for (const reference of covers) if (!first.has(reference)) first.set(reference, index);
  const find = (reference: string): number => {
    const inside = readings.inside(reference);
    return Math.min(first.get(reference) ?? Infinity, inside.length === 0 ? Infinity : Math.max(...inside.map(find)));
  };
  return find;
}
