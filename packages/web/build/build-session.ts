import type { Activity, Content, Evaluation as SourceEvaluation, Prompt as SourcePrompt, Resource } from "academic-content";
import { readFigure, type FigureRequest } from "../src/figures/figures.ts";
import { actsOf, piecesOf } from "../src/study/acts.ts";
import type { Evaluation, Html, Moment, Prompt, Step, StudySession } from "../src/study/study-session.ts";
import { bookIdOf } from "../src/study/shelves.ts";
import { bookReading } from "./book-reading.ts";
import { availabilityOf, checksOf, doorsOf, editionOf, helpOf, lastName, nameOf, promptReference, stepOf } from "./catalogue.ts";
import { passages, renderBlock, renderInline } from "./markdown.ts";

/** What a session needs to know of the program around it. */
export interface Surroundings extends Pick<Step, "optional" | "note"> {
  steps: ReadonlySet<string>;
  /** The editions of the readings that come before in the route. */
  met: ReadonlySet<string>;
  warn: (message: string) => void;
}

/** Turns any activity into a session. Throws, naming the place, when the content points to something that is not there. */
export function buildSession(content: Content, activity: Activity, around: Surroundings): StudySession {
  const resources = activity.resources ?? [];
  const { instructions, others } = apart(content, activity);
  const core = resources.filter(({ role }) => role === undefined || role === "core");
  const [intro, ...texts] = core.length > 0 ? [] : textOf(activity);
  const prompts = (role: Moment): Prompt[] => (activity.prompts ?? []).filter((prompt) => prompt.role === role).map((prompt) => promptOf(content, activity, prompt, around));
  const guide = prompts("guide");
  // Without a text of ours, the questions to keep in mind while working still need a place to be asked.
  const ownText = intro !== undefined && (texts.length > 0 || guide.length > 0);

  const session = {
    activity: activity.id,
    title: activity.title,
    lead: renderInline(activity.summary ?? activity.motivation ?? ""),
    note: around.note,
    skipIf: renderInline(activity.skipIf ?? ""),
    summary: renderInline(activity.summary ?? ""),
    motivation: renderBlock(activity.motivation ?? ""),
    optional: around.optional,
    prompts: { recall: prompts("recall"), try: prompts("try"), guide, close: prompts("close") },
    reading: core.length > 0 ? bookReading(content, { ...activity, instructions }, core, around.met) : ownText ? { kind: "text" as const, intro: intro.html, passages: texts } : null,
    // What is said and asked of the reading is already with its main book.
    alternatives: others.map(({ resource, words }) => ({ words: renderBlock(words), reading: bookReading(content, { ...activity, instructions: "", prompts: [] }, [resource], around.met) })),
    instructions: texts.length > 0 ? "" : renderBlock(instructions),
    evaluations: (activity.evaluations ?? []).map((id) => evaluationOf(content, id)),
    deliverables: (activity.deliverables ?? []).map(renderInline),
    criteria: (activity.understandingCriteria ?? []).map(renderInline),
    debrief: passages(activity.debrief ?? ""),
    after: {
      optional: resources.filter(({ role }) => role === "supplementary").map((resource) => {
        const { work, edition } = editionOf(content, resource.edition);
        return { id: bookIdOf(resource.edition), title: edition.title ?? work.title, authors: work.authors ?? [], note: renderInline(resource.note ?? ""), doors: doorsOf(edition, resource.parts), ...availabilityOf(edition) };
      }),
      exercises: (activity.exercises ?? []).map((id) => ({ exercise: id, title: content.exercises.get(id)?.title ?? id })),
    },
    reference: {
      objectives: (activity.objectives ?? []).map(renderInline),
      prerequisites: (activity.prerequisites ?? []).map(({ target, relation, note }) => ({
        name: renderInline(nameOf(content, target)), relation, note: renderInline(note ?? ""), step: stepOf(target, around.steps),
      })),
      checks: checksOf(content, activity),
    },
  };
  return { ...session, acts: actsOf(session), pieces: piecesOf(session) };
}

/**
 * The books that can take the place of the main one, each with the paragraph of the instructions that is only for it: the one that begins
 * "**Si vas con Goldstein,**", as content/README.md asks. The rest of the instructions is for everybody.
 */
function apart(content: Content, { instructions = "", resources = [] }: Activity): { instructions: string; others: { resource: Resource; words: string }[] } {
  const paragraphs = instructions.split(/\n[ \t]*\n/);
  const others = resources.filter(({ role }) => role === "alternative").map((resource) => {
    const { work } = editionOf(content, resource.edition);
    return { resource, words: paragraphs.find((each) => each.startsWith(`**Si vas con ${lastName(work)},**`)) ?? "" };
  });
  return { instructions: paragraphs.filter((each) => !others.some(({ words }) => words === each)).join("\n\n"), others };
}

/** What the index says of a session: nothing that has to be read there, and no answer. */
export function stepOfSession({ activity, title, lead, note, skipIf, optional, acts, pieces, prompts, reading, evaluations }: StudySession): Step {
  const asked = (all: readonly Prompt[]): Step["prompts"]["guide"] => all.map(({ reference, figure }) => ({ reference, figure }));
  return {
    activity, title, lead, note, skipIf, optional, acts, pieces,
    prompts: { recall: asked(prompts.recall), try: asked(prompts.try), guide: asked(prompts.guide), close: asked(prompts.close) },
    reading: reading === null ? null
      : reading.kind === "text" ? { kind: "text", passages: reading.passages.map(({ name }) => ({ name })) }
      : { kind: "book", books: reading.books.map(({ id, title: book, short, authors }) => ({ id, title: book, short, authors })), sections: reading.sections, leaves: reading.leaves, asked: reading.asked },
    evaluations: evaluations.map(({ reference, later, questions }) => ({ reference, later, questions: asked(questions) })),
  };
}

/**
 * A text of ours is the one that its author divided with headings. The first piece is what comes before them. Without
 * headings there is only that one, and only when something is asked while working.
 */
function textOf({ id, instructions = "", prompts = [] }: Activity): ReturnType<typeof passages> {
  const pieces = passages(instructions);
  if (!/^#{2,4} /m.test(instructions)) {
    return prompts.some(({ role }) => role === "guide") ? [{ name: "", title: "", html: renderBlock(instructions) }] : [];
  }
  // The name of a piece is its identity: a second one with the same name could never be opened.
  const repeated = pieces.find(({ name }, i) => pieces.findIndex((each) => each.name === name) !== i);
  if (repeated !== undefined) throw new Error(`${id}: instructions has two parts called "${repeated.name}". Give each one its own name.`);
  return pieces[0]?.name === "" ? pieces : [{ name: "", title: "", html: "" }, ...pieces];
}

function promptOf(content: Content, activity: Activity, prompt: SourcePrompt, { steps, warn }: Surroundings): Prompt {
  const place = `${activity.id}, prompt "${prompt.id}"`;
  return {
    reference: promptReference(activity, prompt.id),
    ...asked(prompt.text),
    answer: prompt.answer === undefined ? null : renderBlock(prompt.answer),
    options: [], criteria: [], mistakes: [], followUps: [],
    help: prompt.revisit === undefined ? null : helpOf(content, prompt.revisit, steps),
    figure: figureOf(prompt, place, warn),
    length: prompt.length ?? null,
  };
}

function figureOf({ figure, role }: SourcePrompt, place: string, warn: (message: string) => void): FigureRequest | null {
  if (figure === undefined) return null;
  if (role !== "try") {
    warn(`${place}: only the prompts to try show a figure, so "${figure.name}" is left out. The question stands alone.`);
    return null;
  }
  try {
    const found = readFigure(figure.name, figure.values ?? {});
    if (found !== "unknown") return found;
    warn(`${place}: there is no figure "${figure.name}" yet. The question stands alone.`);
    return null;
  } catch (error) {
    throw new Error(`${place}: figure "${figure.name}": ${error instanceof Error ? error.message : String(error)}`, { cause: error });
  }
}

function evaluationOf(content: Content, id: string): Evaluation {
  const evaluation: SourceEvaluation | undefined = content.evaluations.get(id);
  if (evaluation === undefined) throw new Error(`There is no evaluation "${id}".`);
  return {
    reference: `evaluation:${id}`,
    title: evaluation.title,
    description: renderBlock(evaluation.description ?? ""),
    later: evaluation.purpose === "retention",
    questions: evaluation.questions.map((question): Prompt => ({
      reference: `question:${id}/${question.id}`,
      ...asked(question.prompt),
      options: optionsOf(question),
      answer: question.answer?.expected === undefined ? rightOption(question) : renderBlock(question.answer.expected),
      criteria: (question.answer?.criteria ?? []).map(({ description }) => renderInline(description)),
      mistakes: (question.answer?.frequentMistakes ?? []).map(renderInline),
      followUps: (question.answer?.followUps ?? []).map(renderInline),
      help: null, figure: null, length: null,
    })),
  };
}

type Question = SourceEvaluation["questions"][number];

/** In alphabetical order, so that the place of the right one says nothing. */
function optionsOf(question: Question): Html[] {
  if (question.type !== "multiple-choice") return [];
  const plain = (text: string): string => text.replace(/[^\p{L}\p{N} ]/gu, "").trim();
  return [...question.correctOptions, ...question.distractors.map(({ text }) => text)]
    .sort((a, b) => plain(a).localeCompare(plain(b), "es")).map(renderInline);
}

/** The answer of a question with choices that has no other: what is right, and what choosing each of the others reveals. */
function rightOption(question: Question): Html | null {
  if (question.type !== "multiple-choice") return null;
  const others = question.distractors.map(({ text, explanation }) => `<li><em>${renderInline(text)}</em> ${renderInline(explanation ?? "")}</li>`);
  return `${question.correctOptions.map((text) => `<p><strong>${renderInline(text)}</strong></p>`).join("")}<ul>${others.join("")}</ul>`;
}

const SHORT = 22;

function asked(text: string): Pick<Prompt, "text" | "long"> {
  return { text: renderInline(text), long: text.trim().split(/\s+/).length > SHORT };
}
