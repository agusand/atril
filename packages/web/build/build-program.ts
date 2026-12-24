import type { Content } from "academic-content";
import type { Program } from "../src/study/study-session.ts";
import { buildSession } from "./build-session.ts";
import { renderInline } from "./markdown.ts";

/** How many covers `tokens.css` has. */
const COVERS = 4;

/** Every program of the content with the steps that are written. */
export function buildPrograms(content: Content, warn: (message: string) => void): Program[] {
  return [...content.programs.values()].map((program) => {
    const stages = program.route?.stages ?? [];
    const route = stages.flatMap(({ steps = [] }) => steps.map(({ activity }) => activity));
    const covers: string[] = [];
    const coverOf = (title: string): number => {
      if (!covers.includes(title)) covers.push(title);
      return covers.indexOf(title) % COVERS;
    };
    return {
      title: program.title,
      stages: stages.filter(({ steps = [] }) => steps.length > 0).map(({ title, purpose = "", steps = [] }) => ({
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
