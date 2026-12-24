import type { Content, Stage } from "academic-content";
import type { CareerStage, Program } from "../src/study/study-session.ts";
import { buildSession } from "./build-session.ts";
import type { Plan } from "./career.ts";
import { editionOf } from "./catalogue.ts";
import { renderInline } from "./markdown.ts";

/** How many covers `tokens.css` has. */
export const COVERS = 4;

/** What the documents say of each career, by the identifier of the program. */
export type Plans = ReadonlyMap<string, Plan>;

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
    const career = careerOf(content, program.id, stages, plans, warn);
    const placeOf = (title: string): CareerStage | undefined => career.find((stage) => stage.title === title);
    return {
      id: program.id,
      title: program.title,
      description: renderInline(program.description ?? ""),
      career,
      stages: stages.filter(({ steps = [] }) => steps.length > 0).map(({ title, purpose = "", steps = [] }) => ({
        id: placeOf(title)?.id ?? "", number: placeOf(title)?.number ?? 0,
        title,
        purpose: renderInline(purpose),
        steps: steps.map(({ activity: id, optional = false }, i) => {
          const activity = content.activities.get(id);
          if (activity === undefined) throw new Error(`The program "${program.id}" has a step "${id}" that does not exist.`);
          return buildSession(content, activity, {
            place: { stage: title, position: i + 1, steps: steps.length },
            optional, steps: new Set(route), coverOf, warn,
          });
        }),
      })),
    };
  });
}

/** The plan of the career, as long as it has every stage of the content, which says better what it is for. Without a plan, the content. */
function careerOf(content: Content, id: string, written: readonly Stage[], plans: Plans, warn: (message: string) => void): readonly CareerStage[] {
  const plan = plans.get(id)?.career ?? [];
  const missing = written.find(({ title }) => !plan.some((stage) => stage.title === title));
  if (plan.length > 0 && missing === undefined) {
    return plan.map((stage) => {
      const { purpose } = written.find(({ title }) => title === stage.title) ?? {};
      if (purpose === undefined) return stage;
      const said = renderInline(purpose);
      // Both can give the same reason, word by word.
      return { ...stage, purpose: said, why: stage.why.split(/(?<=\.) /).filter((sentence) => !said.includes(sentence)).join(" ") };
    });
  }
  if (plan.length > 0) warn(`${id}: the plan of the career does not have the stage "${missing?.title}", so it is left aside.`);
  return written.map((stage, i): CareerStage => {
    const kind = stage.optional === true ? "branch" : "trunk";
    return {
      id: stage.id, kind, number: written.slice(0, i + 1).filter(({ optional = false }) => optional === (stage.optional ?? false)).length,
      title: stage.title, about: "", purpose: renderInline(stage.purpose ?? ""), why: "", leadsTo: [],
      reading: (stage.resources ?? []).map(({ edition, note = "", verification }) => ({
        book: editionOf(content, edition).work.title, what: "", why: renderInline(note), isChecked: verification?.status === "verified",
      })),
    };
  });
}
