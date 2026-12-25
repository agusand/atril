import type { Activity, Exercise, Phase, Program } from "academic-content";
import type { StudyContext } from "tutor";
import { askerOf } from "./journal-rows.ts";
import { kindNames, statusNames } from "./names.ts";
import type { ProgramStudy, Study, Writing } from "./study.ts";

// What the tutor is told about what is open. A page only names the place: all of this comes from the content and from what is recorded, so
// nothing that a page says can pass for the words of Atril.

export interface TutorPlace {
  program: string;
  /** A reading, a problem, a phase or the programme. */
  about: string;
}

/** Undefined when the content does not have the programme, or that is of others and not of this one. */
export function studyContext({ program: id, about }: TutorPlace, study: Study): StudyContext | undefined {
  const { content } = study;
  const program = content.program(id);
  if (program === undefined || ![...content.scopeOf(id), ...content.outsidePrograms()].includes(about)) return undefined;
  const recorded = study.studyOf(id);
  if (recorded === undefined) return undefined;
  const { stage, phase } = whereIn(program, about, study);
  const here = recorded.writings.filter(({ shownAt }) => (askerOf(shownAt) ?? shownAt) === about);
  const [kind, name = ""] = about.split(":");
  const activity = kind === "activity" ? content.activity(name) : undefined;
  const problem = kind === "exercise" ? content.exercise(name) : undefined;
  return {
    programme: program.title, ...(stage === undefined ? {} : { stage: stage.title }), ...(phase === undefined ? {} : { phase: phase.title }),
    ...(phase?.objectives === undefined ? {} : { phaseGoals: phase.objectives }),
    doubts: here.flatMap(({ value }) => (value.kind === "doubt" ? [value.resolved ? `(Resuelta) ${value.text}` : value.text] : [])),
    notes: here.filter(({ value }) => value.kind !== "doubt" && (problem === undefined || value.kind === "note")).map((text) => sayText(text, study)),
    ...(activity !== undefined ? ofReading(activity, about, recorded, study) : problem !== undefined ? ofProblem(problem, about, recorded, here, study)
      : ofRoute(program, phase, recorded, study)),
  };
}

/** The first place of the route that has it. What is only in an area has none. */
function whereIn({ id, route, alternativeRoutes = [] }: Program, about: string, { content }: Study): { stage?: { title: string }; phase?: Phase } {
  const has = ({ activity }: { activity: string }) =>
    about === `activity:${activity}` || content.activity(activity)?.exercises?.some((exercise) => about === `exercise:${exercise}`) === true;
  for (const stage of [route, ...alternativeRoutes].flatMap((each) => each?.stages ?? [])) {
    const phase = stage.phases?.find((each) => about === `phase:${id}/${each.id}` || about === `exercise:${each.closing}` || each.steps?.some(has));
    if (phase !== undefined) return { stage, phase };
    if (stage.steps?.some(has)) return { stage };
  }
  return {};
}

function ofReading(activity: Activity, about: string, recorded: ProgramStudy, { content }: Study): Partial<StudyContext> {
  const { title, objectives, summary, motivation, instructions, prompts = [], resources = [] } = activity;
  const used = resources.map((resource) => ({ ...resource, references: (resource.parts ?? []).map((part) => `part:${resource.edition}/${part}`) }));
  const placesOf = (some: typeof used) => some.flatMap(({ edition, references: parts }) => (parts.length === 0 ? [`edition:${edition}`] : parts));
  const references = placesOf(used);
  const titles = content.titlesOf([...references, ...used.map(({ edition }) => `edition:${edition}`)]);
  const said = (some: typeof used) => placesOf(some).map((reference) => titles.get(reference) ?? reference).join("; ");
  // Another book for the same reading: the person goes with one of the two, and only they know with which.
  const [main, others] = [used.filter(({ role }) => role !== "alternative"), used.filter(({ role }) => role === "alternative")];
  const { value, restartedAt } = recorded.activities.find(({ reference }) => reference === about) ?? { value: null, restartedAt: null };
  const parts = recorded.parts.filter(({ reference, value: read }) => read !== null && references.includes(reference));
  const pageOf = (read: (typeof parts)[number]["value"]) => (read !== null && "page" in read ? read.page : undefined);
  // Where the session is says more than how each chapter is.
  const session = recorded.sessions.flatMap((each) => (each.detail === "place" && each.reference === about && each.occurredAt > (restartedAt ?? 0) ? [each.value?.page] : []));
  const page = [...session, ...parts.map((part) => pageOf(part.value))].find((each) => each !== undefined);
  const progress = [`La lectura: ${value === null ? "sin empezar" : statusNames[value.status]}.`, ...parts.flatMap(({ reference, value: read }) => {
    const at = pageOf(read);
    return read === null ? [] : [`${titles.get(reference)}: ${statusNames[read.status]}${at === undefined ? "" : `, página ${at}`}.`];
  })];
  const asks = prompts.length === 0 ? [] : [`Lo que pregunta:\n${numbered(prompts.map(({ text }) => text.trim()))}`];
  return {
    reading: title, chapter: `${said(main)}${others.length === 0 ? "" : `. O, en su lugar, si va con ese libro: ${said(others)}`}`, ...(page === undefined ? {} : { page }), progress: progress.join(" "),
    lookFor: used.flatMap(({ attention = [], role, edition }) => attention.map(({ note, pages }) =>
      `${role === "alternative" ? `Si va con ${titles.get(`edition:${edition}`)}: ` : ""}${pages === undefined ? "" : `Páginas ${pages.from} a ${pages.to}: `}${note}`)),
    ...(objectives === undefined ? {} : { readingGoals: objectives }),
    textInView: paragraphs(summary, motivation, instructions, ...asks),
  };
}

/** What was opened before the problem was begun again is hidden on the screen, so here it is private too. */
function ofProblem({ title, statement, source, hints = [], solution }: Exercise, about: string, recorded: ProgramStudy, here: readonly Writing[], { content }: Study): Partial<StudyContext> {
  const { value, restartedAt } = recorded.problems.find(({ reference }) => reference === about) ?? { value: null, restartedAt: null };
  const since = restartedAt ?? 0;
  const opened = recorded.sessions.filter(({ reference, occurredAt }) => reference === about && occurredAt > since);
  const openedHints = new Set(opened.flatMap((each) => (each.detail === "hint" && each.value !== null ? [each.value.hint] : [])));
  const book = source?.edition === undefined ? source?.citation : content.titlesOf([source.part === undefined ? `edition:${source.edition}` : `part:${source.edition}/${source.part}`]).values().next().value;
  const chapter = [book, source?.locator].filter((each) => each !== undefined).join(", ");
  return {
    ...(chapter === "" ? {} : { chapter }), progress: `El problema: ${value === null ? "sin empezar" : statusNames[value.status]}.`,
    problem: {
      title, ...(statement === undefined ? {} : { statement }),
      attempts: here.flatMap(({ value: text, occurredAt }) => (text.kind !== "answer" ? [] : [occurredAt > since ? text.text : `(De antes de empezarlo de nuevo) ${text.text}`])),
      openedHints: hints.filter((_, index) => openedHints.has(index + 1)), closedHints: hints.filter((_, index) => !openedHints.has(index + 1)),
      isSolutionOpened: opened.some(({ detail }) => detail === "answer"),
      ...(solution === undefined ? {} : { solution: paragraphs(solution.answer, solution.reasoning) }),
    },
  };
}

/** A phase or the whole programme. */
function ofRoute({ id, description, route, alternativeRoutes = [] }: Program, phase: Phase | undefined, recorded: ProgramStudy, { content }: Study): Partial<StudyContext> {
  // What left the route is not of the programme any more.
  const covered = new Set(content.scopeOf(id));
  const statuses = new Map(recorded.activities.filter(({ reference }) => covered.has(reference)).map(({ reference, value }) => [reference, value?.status]));
  const activities = phase === undefined ? [...statuses.keys()] : (phase.steps ?? []).map(({ activity }) => `activity:${activity}`);
  const titles = content.titlesOf(activities);
  const steps = phase?.steps ?? [route, ...alternativeRoutes].flatMap((each) => each?.stages ?? []).flatMap((stage) => [...stage.steps ?? [], ...(stage.phases ?? []).flatMap((each) => each.steps ?? [])]);
  const optional = new Set(steps.flatMap((step) => (step.optional === true ? [`activity:${step.activity}`] : [])));
  // Without numbers: the plan has its own, and nobody calls a reading by its place here.
  const readings = activities.map((reference) => {
    const status = statuses.get(reference);
    return `- ${titles.get(reference)}${status === undefined ? "" : ` (${statusNames[status]})`}${optional.has(reference) ? " (optativa)" : ""}`;
  });
  const list = phase === undefined ? `Etapas:\n${numbered((route?.stages ?? []).map(({ title }) => title))}` : `Lecturas, en orden:\n${readings.join("\n")}`;
  const count = (some: readonly string[]) => `${some.filter((reference) => statuses.get(reference) === "completed").length} de ${some.length}`;
  const apart = activities.filter((reference) => optional.has(reference));
  return {
    progress: `Lecturas completadas: ${count(activities.filter((reference) => !optional.has(reference)))}.${apart.length === 0 ? "" : ` Optativas: ${count(apart)}.`}`,
    textInView: paragraphs(phase === undefined ? description : phase.outcome, list),
  };
}

function sayText({ shownAt, value }: Writing, { content }: Study): string {
  if (value.kind === "note") return value.text;
  const asked = askerOf(shownAt) === undefined ? undefined : content.titlesOf([shownAt]).get(shownAt);
  return `${kindNames[value.kind]}${asked === undefined ? "" : `, a «${asked}»`}: ${value.text}`;
}

function paragraphs(...texts: readonly (string | undefined)[]): string {
  return texts.flatMap((text) => (text === undefined ? [] : [text.trim()])).join("\n\n");
}

function numbered(items: readonly string[]): string {
  return items.map((item, index) => `${index + 1}. ${item}`).join("\n");
}
