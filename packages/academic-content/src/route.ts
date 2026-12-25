import type { Path } from "./problem.ts";
import type { Phase, Program, Stage } from "./schema/program.ts";

export interface Route {
  /** Typed: the program for its main route, or `route:<program>/<id>`. */
  reference: string;
  /** As it is named in a message. */
  name: string;
  stages: readonly PlacedStage[];
}

export interface PlacedStage {
  /** Typed: `stage:<program>/<id>`. */
  reference: string;
  stage: Stage;
  path: Path;
  stretches: readonly Stretch[];
}

/** Steps in a row: those of a phase or, without `phase`, those that a stage has of its own. */
export interface Stretch {
  phase: Phase | undefined;
  steps: readonly { activity: string; path: Path }[];
  /** Place of the phase, or of the stage. */
  path: Path;
}

/** The main route of a program and its alternatives. */
export function routesOf(program: Program): Route[] {
  const { id, route, alternativeRoutes = [] } = program;
  return [
    ...(route === undefined ? [] : [{ reference: `program:${id}`, name: id, stages: placed(route.stages, id, ["route", "stages"]) }]),
    ...alternativeRoutes.map((each, index): Route => ({
      reference: `route:${id}/${each.id}`, name: `${id}/${each.id}`, stages: placed(each.stages, id, ["alternativeRoutes", index, "stages"]),
    })),
  ];
}

function placed(stages: readonly Stage[], program: string, at: Path): PlacedStage[] {
  return stages.map((stage, index) => {
    const path = [...at, index];
    const stretches = stage.phases === undefined
      ? [stretch(undefined, stage.steps, path)]
      : stage.phases.map((phase, position) => stretch(phase, phase.steps, [...path, "phases", position]));
    return { reference: `stage:${program}/${stage.id}`, stage, path, stretches };
  });
}

function stretch(phase: Phase | undefined, steps: Stage["steps"] = [], path: Path): Stretch {
  return { phase, path, steps: steps.map(({ activity }, index) => ({ activity, path: [...path, "steps", index, "activity"] })) };
}

/** Whether some of the readings of a stage are not written yet. */
export function isPlanned({ stretches }: PlacedStage): boolean {
  return stretches.length === 0 || stretches.some(({ steps }) => steps.length === 0);
}
