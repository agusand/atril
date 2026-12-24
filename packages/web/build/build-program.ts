import type { Content } from "academic-content";
import type { Program } from "../src/study/study-session.ts";
import { buildSession } from "./build-session.ts";
import { renderInline } from "./markdown.ts";

/** How many covers `tokens.css` has. */
const COVERS = 4;

/** The stages of each career as its map names them, by the identifier of the program. */
export type Plans = ReadonlyMap<string, readonly string[]>;

/** Every program of the content with the steps that are written. */
export function buildPrograms(content: Content, warn: (message: string) => void, plans: Plans = new Map()): Program[] {
  return [...content.programs.values()].map((program) => {
    const stages = program.route?.stages ?? [];
    const route = stages.flatMap(({ steps = [] }) => steps.map(({ activity }) => activity));
    const covers: string[] = [];
    const coverOf = (title: string): number => {
      if (!covers.includes(title)) covers.push(title);
      return covers.indexOf(title) % COVERS;
    };
    const career = careerOf(program.id, stages.map(({ title }) => title), plans, warn);
    return {
      id: program.id,
      title: program.title,
      description: renderInline(program.description ?? ""),
      career,
      stages: stages.filter(({ steps = [] }) => steps.length > 0).map(({ title, purpose = "", steps = [] }) => ({
        number: career.indexOf(title) + 1,
        title,
        purpose: renderInline(purpose),
        steps: steps.map(({ activity: id, optional = false }, i) => {
          const activity = content.activities.get(id);
          if (activity === undefined) throw new Error(`The program "${program.id}" has a step "${id}" that does not exist.`);
          return buildSession(content, activity, {
            place: { stage: title, position: i + 1, steps: steps.length },
            optional, next: route[route.indexOf(id) + 1] ?? null, steps: new Set(route), coverOf, warn,
          });
        }),
      })),
    };
  });
}

/** The plan of the career when it is longer than the content, as long as it has every stage of the content. */
function careerOf(id: string, written: readonly string[], plans: Plans, warn: (message: string) => void): readonly string[] {
  const plan = plans.get(id) ?? [];
  const missing = written.filter((title) => !plan.includes(title));
  if (plan.length > 0 && missing.length > 0) warn(`${id}: the map of the career does not have the stage "${missing[0]}", so it is left aside.`);
  return missing.length === 0 ? plan : written;
}
