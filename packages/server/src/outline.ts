import type { Activity, Area, Program, Resource, Stage } from "academic-content";
import type { ProgramOutline } from "./protocol.ts";

type OutlineStage = ProgramOutline["stages"][number];
type ActivityOf = (id: string) => Activity | undefined;

/** The route, the organization and the titles of a program. `titles` has what it covers, in order of study. */
export function outlineOf(program: Program, titles: readonly { reference: string; title: string }[], activityOf: ActivityOf): ProgramOutline {
  const stageOf = (stage: Stage) => outlineStage(stage, activityOf);
  const { id, version, title, description = null } = program;
  return {
    id, version, title, description,
    stages: (program.route?.stages ?? []).map(stageOf),
    alternativeRoutes: (program.alternativeRoutes ?? []).map((route) =>
      ({ id: route.id, title: route.title, useWhen: route.useWhen ?? null, stages: route.stages.map(stageOf) })),
    areas: (program.areas ?? []).map(areaOf),
    titles: [...titles],
  };
}

function outlineStage(stage: Stage, activityOf: ActivityOf): OutlineStage {
  const { id, title, summary = null, purpose = null, whyHere = null, optional = false, destination = false } = stage;
  const steps = stepsOf(stage.steps, activityOf);
  const phases = (stage.phases ?? []).map((phase) => {
    const own = stepsOf(phase.steps, activityOf);
    return {
      id: phase.id, title: phase.title, outcome: phase.outcome ?? null, isPlanned: own.length === 0, steps: own,
      closing: phase.closing === undefined ? null : `exercise:${phase.closing}`,
    };
  });
  const isPlanned = steps.length === 0 && phases.every((phase) => phase.isPlanned);
  return { id, title, summary, purpose, whyHere, optional, destination, isPlanned, steps, phases, resources: resourcesOf(stage.resources) };
}

function stepsOf(steps: Stage["steps"], activityOf: ActivityOf): OutlineStage["steps"] {
  return (steps ?? []).map(({ activity, optional = false, note = null }) => {
    const { skipIf = null, resources } = activityOf(activity) ?? {};
    return { activity: `activity:${activity}`, optional, note, skipIf, resources: resourcesOf(resources) };
  });
}

function resourcesOf(resources: readonly Resource[] = []): OutlineStage["resources"] {
  return resources.map(({ edition, parts = [], role = "core", note = null }) =>
    ({ edition: `edition:${edition}`, parts: parts.map((part) => `part:${edition}/${part}`), role, note }));
}

function areaOf({ id, title, level, activities = [], areas = [] }: Area): ProgramOutline["areas"][number] {
  return { id, title, level: level ?? null, activities: activities.map((activity) => `activity:${activity}`), areas: areas.map(areaOf) };
}
