import type { Area, Program, Stage } from "academic-content";
import type { ProgramOutline } from "./protocol.ts";

/** The route, the organization and the titles of a program. `titles` has what it covers, in order of study. */
export function outlineOf(program: Program, titles: readonly { reference: string; title: string }[]): ProgramOutline {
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

function stageOf({ id, title, purpose, optional = false, steps = [] }: Stage): ProgramOutline["stages"][number] {
  return {
    id, title, purpose: purpose ?? null, optional,
    steps: steps.map((step) => ({ activity: `activity:${step.activity}`, optional: step.optional ?? false, note: step.note ?? null })),
  };
}

function areaOf({ id, title, level, activities = [], areas = [] }: Area): ProgramOutline["areas"][number] {
  return { id, title, level: level ?? null, activities: activities.map((activity) => `activity:${activity}`), areas: areas.map(areaOf) };
}
