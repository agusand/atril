import type { FigureRequest } from "../figures/figures.ts";

/**
 * The programs as data for the screen. They are made from `content/` when developing or building, so the browser never
 * parses YAML, Markdown or TeX, and nothing here or in the screens knows about a particular activity.
 */
export interface Program {
  id: string;
  title: string;
  description: Html;
  /** The stages that have something to study. */
  stages: readonly Stage[];
  /** Every stage of the career, in order, also those without anything written yet. */
  career: readonly CareerStage[];
}

/** One with something to study. `id` and `number` are those of the career. */
export interface Stage { id: string; number: number; title: string; purpose: Html; steps: readonly StudySession[] }

/** The trunk is read in order, the destinations go on from it, and the branches are for whoever wants them. */
export const stageKinds = ["trunk", "destination", "branch"] as const;
export type StageKind = (typeof stageKinds)[number];

/** What the plan says of a stage. What it does not say is empty. */
export interface CareerStage {
  id: string;
  kind: StageKind;
  /** Its place among those of its kind, from 1. */
  number: number;
  title: string;
  /** Its subjects, in a few words. */
  about: string;
  purpose: Html;
  /** Why it comes at this point. */
  why: Html;
  /** The stages that it prepares. */
  leadsTo: readonly string[];
  /** What is read, in order. `isChecked` is whether somebody opened the index of the book. */
  reading: readonly { book: string; what: Html; why: Html; isChecked: boolean }[];
}

/** A book of the library, which all the programs share. */
export interface LibraryBook {
  id: string;
  /** Null when the plan does not say it. */
  title: string | null;
  authors: readonly string[];
  /** The edition and printing that the programs assume. */
  edition: Html;
  note: Html;
  cover: number;
  /** Whether some step reads it. If not, only a plan names it. */
  isWritten: boolean;
  /** How sure are the chapters that a plan gives. Null when the catalogue has them. */
  chapters: "checked" | "partly" | "second-hand" | "unchecked" | null;
  /** That the person has it, what is known of their copy, and what to look at in it. */
  own: { isSure: boolean; known: Html; check: Html } | null;
  errata: readonly Erratum[];
  /** The stages that read it. None if it is only to consult. */
  shelves: readonly { program: string; stage: string }[];
}

export interface Erratum { page: number | null; section: string; says: Html | null; correction: Html; printings: Remark["printings"] }

/** One activity, as what there is to do in it. */
export interface StudySession {
  /** Identifier of the activity. */
  activity: string;
  title: string;
  summary: Html;
  motivation: Html;
  optional: boolean;
  place: { stage: string; position: number; steps: number };
  prompts: Readonly<Record<Moment, readonly Prompt[]>>;
  reading: BookReading | TextReading | null;
  /** How to work, or what to have at hand. Empty when the text to read is in it. */
  instructions: Html;
  evaluations: readonly Evaluation[];
  deliverables: readonly Html[];
  criteria: readonly Html[];
  debrief: readonly Passage[];
  after: { optional: readonly { name: string; note: Html; url: string | null }[]; exercises: readonly string[] };
  reference: {
    objectives: readonly Html[];
    prerequisites: readonly { name: Html; relation: Relation; note: Html; step: string | null }[];
    checks: readonly Check[];
  };
}

/** Markup rendered from the content of this repository. */
export type Html = string;
export type Moment = "recall" | "try" | "guide" | "close";
export type Relation = "strict" | "recommended" | "acquired-during" | "deepened-later" | "review";
export type RemarkKind = "opening" | "errata" | "skippable" | "omitted" | "attention" | "stop";

/** Something asked. What the person writes is kept with its reference: `prompt:<activity>/<id>` or `question:<evaluation>/<id>`. */
export interface Prompt {
  reference: string;
  text: Html;
  /** Whether it needs a smaller letter to fit where a short one goes. */
  long: boolean;
  /** The choices of a question that has them, in an order that does not say which one is right. */
  options: readonly Html[];
  answer: Html | null;
  /** What a good answer has. */
  criteria: readonly Html[];
  /** How an answer usually falls short. */
  mistakes: readonly Html[];
  /** Questions that go further. */
  followUps: readonly Html[];
  help: Help | null;
  figure: FigureRequest | null;
  length: { amount: number; unit: "minutes" | "lines" | "words" | "pages" } | null;
}

/** What to go back to when a question to recall does not come out. */
export interface Help {
  concepts: readonly { name: Html; html: Html }[];
  /** `step` is the activity to open, when it is one of the program. */
  places: readonly { name: Html; step: string | null }[];
}

/**
 * A piece of a long text, which is read one at a time. `name` is its title as the author wrote it: it identifies the
 * piece and names it in plain text. `title` is the same one, drawn.
 */
export interface Passage { name: string; title: Html; html: Html }

export interface Evaluation { reference: string; title: string; description: Html; later: boolean; questions: readonly Prompt[] }

/** Reading with the book on the desk. Positions are of `leaves`, which holds only the pages to be read. */
export interface BookReading {
  kind: "book";
  books: readonly Book[];
  sections: readonly Section[];
  leaves: readonly Leaf[];
  remarks: readonly Remark[];
  /** Where each question belongs. */
  asked: readonly (Span & { prompt: string })[];
}

/** Reading a text of ours, on the screen. */
export interface TextReading { kind: "text"; intro: Html; passages: readonly Passage[] }

export interface Span { from: number; to: number }
/**
 * `page` is null in what has no pages: there a leaf is a whole section. `ends` is the number of the section that ends
 * on the page, when another one begins there.
 */
export interface Leaf { id: string; section: number; page: number | null; ends: string | null }
/** `reference` is what it is in the catalogue, to record how far one read. */
export interface Section extends Span { reference: string; book: number; number: string; title: string }
/** `id` is the one that it has in the library. */
export interface Book { id: string; title: string; authors: readonly string[]; edition: string; note: Html; cover: number }

export interface Remark extends Span {
  kind: RemarkKind;
  html: Html;
  /** The section it speaks of, when it is not evident from the page. */
  section: string | null;
  /** Only for an erratum: what is printed. */
  says: Html | null;
  /** The printings in which it holds, both included, or null when it holds in all of them. */
  printings: { from: number | null; to: number | null } | null;
}

export interface Check {
  about: string;
  verified: boolean;
  checkedOn: string | null;
  note: Html;
  sources: readonly { citation: Html; locator: Html; url: string | null }[];
}
