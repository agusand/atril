import type { Activity, Area, Content, Part, Program, Resource, Stage } from "academic-content";

/**
 * A program, its phases, its activities and their evaluations, its problems, the editions and parts they use and the concepts they treat or need,
 * as typed references and in order of study. What an activity only connects with is not included: it belongs to other moments or programs.
 */
export function scopeOf(program: Program, content: Content): string[] {
  const scope = new Set([`program:${program.id}`]);
  const concepts = (ids: readonly string[] = []) => ids.forEach((id) => scope.add(`concept:${id}`));
  const needs = (list: Activity["prerequisites"] = []) =>
    list.filter(({ target }) => target.startsWith("concept:")).forEach(({ target }) => scope.add(target));
  const parts = (list: readonly Resource[] = []) =>
    list.flatMap((resource) => partsOf(resource, content)).forEach((reference) => scope.add(reference));

  const problem = (id: string) => {
    scope.add(`exercise:${id}`);
    concepts(content.exercises.get(id)?.concepts?.map(({ concept }) => concept));
    needs(content.exercises.get(id)?.prerequisites);
  };
  const activity = (id: string) => {
    const found = content.activities.get(id);
    if (found === undefined || scope.has(`activity:${id}`)) return;
    scope.add(`activity:${id}`);
    parts(found.resources);
    for (const { where, revisit = [] } of found.prompts ?? []) {
      // What an activity asks to go back to can be another activity or a stage, which belong where the route puts them.
      for (const target of [where, ...revisit]) if (target !== undefined && /^(?:concept|part|edition):/.test(target)) scope.add(target);
    }
    concepts(found.concepts?.map(({ concept }) => concept));
    needs(found.prerequisites);
    found.exercises?.forEach(problem);
    for (const evaluation of found.evaluations ?? []) {
      scope.add(`evaluation:${evaluation}`);
      concepts(content.evaluations.get(evaluation)?.concepts);
      for (const question of content.evaluations.get(evaluation)?.questions ?? []) concepts(question.concepts);
    }
  };
  const stage = ({ resources, prerequisites, steps = [], phases = [] }: Stage) => {
    parts(resources);
    needs(prerequisites);
    for (const step of steps) activity(step.activity);
    for (const phase of phases) {
      scope.add(`phase:${program.id}/${phase.id}`);
      for (const step of phase.steps ?? []) activity(step.activity);
      if (phase.closing !== undefined) problem(phase.closing);
    }
  };
  const area = ({ activities = [], areas = [] }: Area) => {
    activities.forEach(activity);
    areas.forEach(area);
  };

  program.route?.stages.forEach(stage);
  for (const route of program.alternativeRoutes ?? []) route.stages.forEach(stage);
  program.areas?.forEach(area);
  return [...scope];
}

/** The edition of a resource and the parts it names, or all of them if it names none, with everything inside them. */
function partsOf({ edition: path, parts: named }: Resource, content: Content): string[] {
  const [work = "", id] = path.split("/");
  const contents = content.works.get(work)?.editions.find((edition) => edition.id === id)?.contents ?? [];
  const chosen = named === undefined ? contents : withDescendants(contents).filter((part) => named.includes(part.id));
  return [`edition:${path}`, ...withDescendants(chosen).map((part) => `part:${path}/${part.id}`)];
}

function withDescendants(parts: readonly Part[]): Part[] {
  return parts.flatMap((part) => [part, ...withDescendants(part.parts ?? [])]);
}
