import { findCycles } from "./cycles.ts";
import type { LoadedFile } from "./ledger.ts";
import { formatPath, type Path, type Problem } from "./problem.ts";
import { routesOf } from "./route.ts";
import { describeReference } from "./schema/common.ts";
import type { Activity } from "./schema/activity.ts";
import type { Program } from "./schema/program.ts";

/** Rejects an order that nobody can follow: what has to come before itself, and an activity twice in the same route. */
export function checkOrder(files: readonly LoadedFile[]): Problem[] {
  return [
    ...findRequirementCycles(files),
    ...files.flatMap(({ file, document }) => (document.kind === "program" ? findRepeatedSteps(file, document) : [])),
  ];
}

interface Requirement {
  from: string;
  target: string;
  file: string;
  path: Path;
}

function findRequirementCycles(files: readonly LoadedFile[]): Problem[] {
  const requirements = new Map<string, Map<string, Requirement>>();
  for (const requirement of files.flatMap(requirementsIn)) {
    const { from, target } = requirement;
    const known = requirements.get(from) ?? new Map<string, Requirement>();
    if (!known.has(target)) known.set(target, requirement);
    requirements.set(from, known);
  }

  return findCycles(requirements.keys(), (reference) => requirements.get(reference)?.keys() ?? []).flatMap((cycle): Problem[] => {
    const [first = ""] = cycle;
    const closing = requirements.get(cycle.at(-1) ?? "")?.get(first);
    if (closing === undefined) return [];
    return [{
      code: "requirement-cycle", file: closing.file, path: formatPath(closing.path),
      message: cycle.length === 1
        ? `The ${describeReference(first)} requires itself.`
        : `These requirements form a cycle: ${[...cycle, first].join(" -> ")}.`,
      remedy: first.startsWith("concept:") && closing.from.startsWith("concept:")
        ? "Remove one of them, so that one of the concepts can be stated first."
        : 'Remove one of them, or make it "recommended" if it is not needed before starting. If only a part needs it, split what needs it.',
    }];
  });
}

/** What each thing needs before it can start. The rest of the relations do not ask for an order. */
function requirementsIn({ file, document }: LoadedFile): Requirement[] {
  const strict = (from: string, list: Activity["prerequisites"] = [], at: Path) =>
    list.flatMap(({ target, relation }, index) => (relation === "strict" ? [{ from, target, file, path: [...at, index, "target"] }] : []));
  switch (document.kind) {
    case "activity":
      return strict(`activity:${document.id}`, document.prerequisites, ["prerequisites"]);
    case "concepts":
      return document.concepts.flatMap(({ id, dependsOn = [] }, index) =>
        dependsOn.map((concept, at) => ({ from: `concept:${id}`, target: `concept:${concept}`, file, path: ["concepts", index, "dependsOn", at] })));
    case "program":
      return routesOf(document).flatMap(({ stages }) =>
        stages.flatMap(({ reference, stage, path }) => strict(reference, stage.prerequisites, [...path, "prerequisites"])));
    default:
      return [];
  }
}

function findRepeatedSteps(file: string, program: Program): Problem[] {
  return routesOf(program).flatMap(({ stages }) => {
    const first = new Map<string, Path>();
    return stages.flatMap(({ stretches }) => stretches.flatMap(({ steps }) => steps)).flatMap(({ activity, path }): Problem[] => {
      const before = first.get(activity);
      if (before === undefined) {
        first.set(activity, path);
        return [];
      }
      return [{
        code: "repeated-step", file, path: formatPath(path),
        message: `The activity "${activity}" is already in this route, at ${formatPath(before)}. Progress is kept with the activity, so both would be done at once.`,
        remedy: "Remove one of them. To come back to the subject, write another activity.",
      }];
    });
  });
}
