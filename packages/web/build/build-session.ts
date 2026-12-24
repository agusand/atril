import type { Activity, Content, Part, Resource, Work } from "academic-content";
import type { Check, Help, Html, OnPages, Pages, Remark, StudySession, Titled } from "../src/study/study-session.ts";
import { listItems, renderBlock, renderInline } from "./markdown.ts";

/** What the content format cannot say yet about an activity: places and quotations, never new text. */
export interface SessionPlan {
  activity: string;
  /** How long the explanation aloud takes. */
  spokenMinutes: number;
  /** For each question to recall, the concept that answers it and the part of the book that explains it. */
  recallHelp: readonly { concept: string; part: string }[];
  /** Pages of each part of the main resource. */
  sections: Readonly<Record<string, Pages>>;
  /** The question to have in mind on each page: one of the list of `instructions`, or the last one asked before reading. */
  carried: readonly (Pages & { question: number | "prediction" })[];
  /** Where each remark of the main resource applies, in the order of the content. */
  attention: readonly (Pages | { errata: readonly { page: number; words: readonly string[] }[] })[];
  skippable: readonly Pages[];
  /** Pages at whose end it is good to stop. */
  stops: readonly number[];
}

/** The unit opens each block of `instructions` and `debrief` with a name in bold. These are the ones with a meaning. */
const lead = { before: "Antes de leer", during: "Mientras leés", stop: "Dónde parar", closing: "Al cerrar el libro", answers: "Las preguntas" };

interface Block { lead: string; body: string }

/** Turns one activity into the acts of a study session. Throws when the content no longer has what an act needs. */
export function buildSession(content: Content, plan: SessionPlan): StudySession {
  const activity = content.activities.get(plan.activity);
  if (activity === undefined) throw new Error(`There is no activity "${plan.activity}" in the content.`);
  const main = activity.resources?.find(({ role }) => role === undefined || role === "core");
  if (main === undefined) throw new Error(`${activity.id}: a study session needs a core resource.`);

  const instructions = blocksOf(activity, "instructions");
  const debrief = blocksOf(activity, "debrief");
  const questions = listItems(instructions.get(lead.during));
  const before = splitQuestions(instructions.get(lead.before));
  const [opening] = instructions.all;
  const [explained, ...more] = debrief.all.filter((block) => block.lead !== lead.answers);
  if (opening === undefined || explained === undefined) throw new Error(`${activity.id}: instructions and debrief cannot be empty.`);

  const recalled = recallOf(opening);
  return {
    activity: activity.id,
    title: activity.title,
    summary: renderInline(activity.summary ?? ""),
    motivation: renderBlock(activity.motivation ?? ""),
    ...placeOf(content, activity),
    book: bookOf(content, main, plan),
    recall: { ...recalled, help: helpOf(content, main, plan, recalled.questions.length) },
    prediction: { setting: renderInline(before.text), questions: before.questions.map(renderInline) },
    reading: {
      questions: questions.map(renderInline),
      carried: plan.carried.map(({ question, from, to }): OnPages => {
        const text = question === "prediction" ? before.questions.at(-1) : questions[question - 1];
        if (text === undefined) throw new Error(`${activity.id}: there is no question ${question} to carry.`);
        return { from, to, html: renderInline(text) };
      }),
      remarks: remarksOf(activity.id, main, plan, instructions.get(lead.stop)),
    },
    explain: { prompt: renderInline(instructions.get(lead.closing)), spokenMinutes: plan.spokenMinutes },
    compare: {
      prediction: titled(explained),
      answers: answersOf(activity.id, debrief.get(lead.answers), questions.length),
      criteria: (activity.understandingCriteria ?? []).map(renderInline),
      more: more.map(titled),
    },
    reference: {
      objectives: (activity.objectives ?? []).map(renderInline),
      prerequisites: (activity.prerequisites ?? []).map(({ target, relation, note }) => ({
        name: renderInline(nameOf(content, target)), relation, note: renderInline(note ?? ""),
      })),
      checks: checksOf(content, activity),
    },
  };
}

function blocksOf(activity: Activity, field: "instructions" | "debrief"): { all: Block[]; get: (name: string) => string } {
  const text = activity[field] ?? "";
  const starts = [...text.matchAll(/(?<=^|\n\n)\*\*([^*\n]+?)\.\*\*\s*/g)];
  const all = starts.map((start, i) => ({
    lead: start[1] ?? "", body: text.slice(start.index + start[0].length, starts[i + 1]?.index).trim(),
  }));
  const get = (name: string): string => {
    const block = all.find((candidate) => candidate.lead === name);
    if (block === undefined) throw new Error(`${activity.id}: ${field} has no "**${name}.**". Add it, or change build/build-session.ts.`);
    return block.body;
  };
  return { all, get };
}

function titled({ lead: title, body }: Block): Titled {
  return { title, html: renderBlock(body) };
}

/** Separates the questions of a text from what comes before them and after the last one. */
function splitQuestions(text: string): { text: string; questions: string[]; rest: string } {
  const found = [...text.matchAll(/¿[^?]+\?/g)];
  const last = found.at(-1);
  return {
    text: text.slice(0, found[0]?.index).trim(),
    questions: found.map(([question]) => question),
    rest: last === undefined ? "" : text.slice(last.index + last[0].length).trim(),
  };
}

/** The first block asks for what is already known. Whatever follows its first paragraph is there to be consulted. */
function recallOf({ body }: Block): Omit<StudySession["recall"], "help"> {
  const [first = "", ...others] = body.split("\n\n");
  const { questions, rest } = splitQuestions(first);
  return { questions: questions.map(renderInline), advice: renderInline(rest), reference: renderBlock(others.join("\n\n")) };
}

/** What the catalogue says about each question. The person asks for it after trying, so it is not in the activity. */
function helpOf(content: Content, resource: Resource, { activity, recallHelp }: SessionPlan, expected: number): Help[] {
  if (recallHelp.length !== expected) throw new Error(`${activity}: ${expected} questions to recall but help for ${recallHelp.length}.`);
  const { edition } = editionOf(content, resource.edition);
  return recallHelp.map(({ concept: id, part: partId }) => {
    const concept = content.concepts.get(id);
    const part = findPart(edition.contents, partId);
    if (concept?.description === undefined || part === undefined) throw new Error(`${activity}: no description of "${id}" or no part "${partId}".`);
    return { name: renderInline(concept.name), html: renderInline(concept.description), place: titleOf(part) };
  });
}

function titleOf({ number = "", title = "" }: Part): string {
  return `${number} ${title}`.trim();
}

/** The debrief numbers its answers as (1), (2)... A number of an equation, such as (2.18), is not one of them. */
function answersOf(activity: string, text: string, expected: number): Html[] {
  const answers = text.split(/(?:^|\s)\(\d\)\s/).slice(1);
  if (answers.length !== expected) throw new Error(`${activity}: ${expected} questions but ${answers.length} answers in the debrief.`);
  return answers.map(renderInline);
}

function placeOf(content: Content, activity: Activity): Pick<StudySession, "place" | "after"> {
  for (const program of content.programs.values()) for (const stage of program.route?.stages ?? []) {
    const steps = stage.steps ?? [];
    const index = steps.findIndex((step) => step.activity === activity.id);
    if (index === -1) continue;
    const next = content.activities.get(steps[index + 1]?.activity ?? "");
    return {
      place: {
        stage: stage.title,
        position: index + 1,
        steps: steps.map((step) => ({ title: content.activities.get(step.activity)?.title ?? "", optional: step.optional ?? false })),
      },
      after: {
        next: next === undefined ? null : { title: next.title, summary: renderInline(next.summary ?? "") },
        optional: (activity.resources ?? []).filter(({ role }) => role === "supplementary").map((resource) => {
          const { work, edition } = editionOf(content, resource.edition);
          return { name: work.title, note: renderInline(resource.note ?? ""), url: edition.url ?? null };
        }),
      },
    };
  }
  throw new Error(`${activity.id}: no program has it as a step.`);
}

function editionOf(content: Content, path: string): { work: Work; edition: Work["editions"][number] } {
  const [workId = "", editionId] = path.split("/");
  const work = content.works.get(workId);
  const edition = work?.editions.find(({ id }) => id === editionId);
  if (work === undefined || edition === undefined) throw new Error(`There is no edition "${path}".`);
  return { work, edition };
}

function findPart(parts: readonly Part[] | undefined, id: string): Part | undefined {
  for (const part of parts ?? []) {
    const found = part.id === id ? part : findPart(part.parts, id);
    if (found !== undefined) return found;
  }
  return undefined;
}

function bookOf(content: Content, resource: Resource, plan: SessionPlan): StudySession["book"] {
  const { work, edition } = editionOf(content, resource.edition);
  return {
    title: edition.title ?? work.title,
    authors: work.authors ?? [],
    edition: edition.designation ?? "",
    note: renderBlock(edition.note ?? ""),
    sections: (resource.parts ?? []).map((id) => {
      const pages = plan.sections[id];
      if (pages === undefined) throw new Error(`${plan.activity}: the plan has no pages for the part "${id}".`);
      const part = findPart(edition.contents, id);
      return { number: part?.number ?? "", title: part?.title ?? "", ...pages };
    }),
  };
}

function remarksOf(activity: string, resource: Resource, plan: SessionPlan, stop: string): Remark[] {
  const attention = resource.attention ?? [];
  const skippable = resource.skippable ?? [];
  if (attention.length !== plan.attention.length || skippable.length !== plan.skippable.length) {
    throw new Error(`${activity}: the plan does not place every remark of the main resource.`);
  }
  const errata: Remark[] = [];
  const marked: Remark[] = [];
  attention.forEach(({ note }, i) => {
    const place = plan.attention[i];
    if (place === undefined) return;
    if ("from" in place) marked.push({ kind: "attention", ...place, html: renderInline(note) });
    else for (const { page, words } of place.errata) {
      errata.push({ kind: "errata", from: page, to: page, html: renderInline(words.map((part) => quote(activity, note, part)).join(" ")) });
    }
  });
  const skipped = skippable.map(({ note }, i): Remark => ({ kind: "skippable", ...(plan.skippable[i] ?? { from: 0, to: 0 }), html: renderInline(note) }));
  const stops = plan.stops.map((page): Remark => ({ kind: "stop", from: page, to: page, html: renderInline(stop) }));
  return [...errata, ...skipped, ...marked, ...stops];
}

function quote(activity: string, note: string, words: string): string {
  if (!note.replace(/\s+/g, " ").includes(words)) throw new Error(`${activity}: "${words}" is not in the remark that the plan quotes.`);
  return words;
}

function nameOf(content: Content, reference: string): string {
  const [kind, id = ""] = reference.split(":");
  if (kind === "activity") return content.activities.get(id)?.title ?? id;
  if (kind === "concept") return content.concepts.get(id)?.name ?? id;
  const [workId, editionId, partId] = id.split("/");
  if (kind !== "part" && kind !== "edition") return id;
  const { work, edition } = editionOf(content, `${workId}/${editionId}`);
  const part = partId === undefined ? undefined : findPart(edition.contents, partId);
  return part === undefined ? work.title : `${work.title}, ${titleOf(part)}`;
}

function checksOf(content: Content, activity: Activity): Check[] {
  const check = (about: string, verification: Activity["verification"]): Check => ({
    about,
    verified: verification?.status === "verified",
    checkedOn: verification?.status === "verified" ? verification.checkedOn : null,
    note: renderInline(verification?.note ?? ""),
    sources: (verification?.sources ?? []).map(({ citation, locator, url }) => ({
      citation: renderInline(citation), locator: renderInline(locator ?? ""), url: url ?? null,
    })),
  });
  return [
    check(activity.title, activity.verification),
    ...(activity.resources ?? []).map((resource) => check(editionOf(content, resource.edition).work.title, resource.verification)),
  ];
}
