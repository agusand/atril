import type { Content, Exercise } from "academic-content";
import type { Problem, WholeProblem } from "../src/study/study-session.ts";
import { checkOf, editionOf, nameOf, partOf, stepOf, titleOf } from "./catalogue.ts";
import { renderBlock, renderInline } from "./markdown.ts";

/** An exercise as a problem to solve on paper. What gives something away comes with it, and the screen asks before showing it. */
export function buildProblem(content: Content, id: string, steps: ReadonlySet<string>): WholeProblem {
  const exercise = content.exercises.get(id);
  if (exercise === undefined) throw new Error(`There is no exercise "${id}".`);
  const { title, hints = [], solution, further, criteria = [], frequentMistakes = [], prerequisites = [], materials = [], time = "", statement = "" } = exercise;
  return {
    exercise: id, title, hints: hints.length,
    prompts: { recall: [], try: [], guide: [{ reference: `exercise:${id}`, figure: null }], close: [] }, reading: null, evaluations: [],
    statement: renderBlock(statement), source: statement === "" ? renderInline(placeOf(content, exercise.source)) : "",
    materials: materials.map(renderInline), time: renderInline(time),
    prerequisites: prerequisites.map(({ target, note = "" }) => ({ name: renderInline(nameOf(content, target)), note: renderInline(note), step: stepOf(target, steps) })),
    clues: hints.map(renderBlock),
    solution: solution === undefined ? null : { answer: renderBlock(solution.answer), reasoning: renderBlock(solution.reasoning ?? ""), check: checkOf(title, solution.verification) },
    criteria: criteria.map(({ description }) => renderInline(description)), mistakes: frequentMistakes.map(renderInline),
    further: further === undefined ? null : { question: renderBlock(further.question), answer: renderBlock(further.answer ?? "") },
  };
}

/** Where a protected text is. */
function placeOf(content: Content, source: Exercise["source"]): string {
  if (source === undefined) return "";
  const { citation, edition: path, part, locator } = source;
  if (path === undefined) return [citation, locator].filter(Boolean).join(", ");
  const { work, edition } = editionOf(content, path);
  return [work.title, part === undefined ? undefined : titleOf(partOf(edition, part)), locator].filter(Boolean).join(", ");
}

/** What the index says of a problem. */
export function problemOfWhole({ exercise, title, hints, prompts, reading, evaluations }: WholeProblem): Problem {
  return { exercise, title, hints, prompts, reading, evaluations };
}
