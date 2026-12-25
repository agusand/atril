import type { Content, Stage as SourceStage } from "academic-content";
import { bookIdOf } from "../src/study/shelves.ts";
import type { Outside, Phase, Program, Stage, StageKind, StudySession, WholeProblem, Work } from "../src/study/study-session.ts";
import { buildProblem, problemOfWhole } from "./build-problem.ts";
import { buildSession, stepOfSession, type Surroundings } from "./build-session.ts";
import { editionOf, isNumberChecked, nameOfPart, partOf, shortNameOf } from "./catalogue.ts";
import { renderBlock, renderInline } from "./markdown.ts";

/** The index of the programs, and what is loaded of each activity and each problem when it is opened, by its identifier. */
export interface Built { programs: Program[]; sessions: ReadonlyMap<string, StudySession>; problems: ReadonlyMap<string, WholeProblem> }

type SourceProgram = Content["programs"] extends ReadonlyMap<string, infer Each> ? Each : never;

export function buildPrograms(content: Content, warn: (message: string) => void): Built {
  // Two programs can share an activity. The words are the same, and its address opens it in the first one.
  const sessions = new Map<string, StudySession>();
  const problems = new Map<string, WholeProblem>();
  const programs = [...content.programs.values()].map((source): Program => {
    const stages = source.route?.stages ?? [];
    const route = stages.flatMap((stage) => stretchesOf(stage).flatMap(({ steps = [] }) => steps.map(({ activity }) => activity)));
    const steps = new Set(route);
    const met = new Set<string>();
    const phases = new Map(stages.map((stage) => [stage.id, phasesOf(content, source, stage, { steps, met, warn })]));
    for (const session of [...phases.values()].flatMap((all) => all.flatMap((phase) => phase.sessions))) if (!sessions.has(session.activity)) sessions.set(session.activity, session);
    const closings = stages.flatMap((stage) => stretchesOf(stage).flatMap(({ closing }) => closing ?? []));
    const own = [...new Set([...closings, ...route.flatMap((id) => content.activities.get(id)?.exercises ?? [])])];
    for (const id of own) if (!problems.has(id)) problems.set(id, buildProblem(content, id, steps));
    return {
      id: source.id, title: source.title, description: renderInline(source.description ?? ""),
      stages: stages.map((stage, i): Stage => ({
        ...stageOf(source.id, stages, i), works: worksOf(content, stage),
        phases: (phases.get(stage.id) ?? []).map(({ sessions: read, ...phase }) => ({ ...phase, steps: read.map(stepOfSession) })),
      })),
      problems: own.flatMap((id) => problems.get(id) ?? []).map(problemOfWhole),
      outside: { steps: [], problems: [] },
    };
  });
  const [first, ...others] = programs;
  if (first === undefined) return { programs, sessions, problems };
  // Nothing in the content says of which program it was, and an address opens it in the first one that has it.
  const outside = outsideOf(content, sessions, problems, warn);
  return { programs: [{ ...first, outside }, ...others], sessions, problems };
}

/** What no route has, as it would be in one. It adds its words to those of the others. */
function outsideOf(content: Content, sessions: Map<string, StudySession>, problems: Map<string, WholeProblem>, warn: (message: string) => void): Outside {
  const route = new Set(sessions.keys());
  const steps = [...content.activities.values()].filter(({ id }) => !route.has(id)).map((activity) => buildSession(content, activity, { steps: route, met: new Set(), warn, optional: false, note: "" }));
  const left = [...content.exercises.keys()].filter((id) => !problems.has(id)).map((id) => buildProblem(content, id, route));
  for (const step of steps) sessions.set(step.activity, step);
  for (const problem of left) problems.set(problem.exercise, problem);
  return { steps: steps.map(stepOfSession), problems: left.map(problemOfWhole) };
}

/** What a stage says of itself, and what the others say of it. */
function stageOf(program: string, stages: readonly SourceStage[], at: number): Omit<Stage, "phases" | "works"> {
  const stage = stages[at];
  if (stage === undefined) throw new Error(`The program "${program}" has no stage ${at}.`);
  const kind = kindOf(stage);
  const target = `stage:${program}/${stage.id}`;
  return {
    id: stage.id, kind, number: stages.slice(0, at + 1).filter((each) => kindOf(each) === kind).length, title: stage.title,
    about: renderInline(stage.summary ?? ""), purpose: renderBlock(stage.purpose ?? ""), why: renderBlock(stage.whyHere ?? ""),
    leadsTo: stages.filter(({ prerequisites = [] }) => prerequisites.some((each) => each.target === target)).map(({ id }) => id),
  };
}

function kindOf({ destination = false, optional = false }: SourceStage): StageKind {
  return destination ? "destination" : optional ? "branch" : "trunk";
}

type Stretch = Omit<NonNullable<SourceStage["phases"]>[number], "id"> & { id: string | null };

/** One with steps of its own is a single stretch, without a name. */
function stretchesOf({ phases = [], steps }: SourceStage): Stretch[] {
  return steps === undefined ? phases : [{ id: null, title: "", steps }];
}

function phasesOf(content: Content, program: SourceProgram, stage: SourceStage, around: Pick<Surroundings, "steps" | "warn"> & { met: Set<string> }): (Omit<Phase, "steps"> & { sessions: StudySession[] })[] {
  return stretchesOf(stage).map(({ id, title, outcome = "", objectives = [], steps: read = [], closing = null }) => ({
    id, title, outcome: renderInline(outcome), objectives: objectives.map(renderInline), closing,
    sessions: read.map(({ activity: name, optional = false, note = "" }) => {
      const activity = content.activities.get(name);
      if (activity === undefined) throw new Error(`The program "${program.id}" has a step "${name}" that does not exist.`);
      const session = buildSession(content, activity, { ...around, optional, note: renderInline(note) });
      // What is only for whoever wants more is not a reading of the route.
      for (const { edition, role = "core" } of activity.resources ?? []) if (role === "core" || role === "alternative") around.met.add(edition);
      return session;
    }),
  }));
}

function worksOf(content: Content, { resources = [] }: SourceStage): Work[] {
  return resources.map(({ edition: path, parts = [], role = "core", note = "", skippable = [], attention = [], verification }) => {
    const { work, edition } = editionOf(content, path);
    const named = (ids: readonly string[] = []): Work["parts"] => ids.map((id) => nameOfPart(partOf(edition, id)));
    const remarks = ([["skippable", skippable], ["attention", attention]] as const)
      .flatMap(([kind, all]) => all.map((remark) => ({ kind, parts: named(remark.parts), note: renderInline(remark.note) })));
    return {
      book: bookIdOf(path), title: edition.title ?? work.title, short: shortNameOf(content, work), parts: named(parts), note: renderInline(note), isToConsult: role === "reference", remarks,
      isChecked: parts.every((id) => isNumberChecked(edition, id)), doubt: verification?.status === "unverified" ? renderInline(verification.note ?? "") : "",
    };
  });
}
