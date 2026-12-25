import type { FigureRequest } from "../figures/figures.ts";
import type { Act, Piece } from "./acts.ts";

/**
 * The programs as data for the screen. They are made from `content/` when developing or building, so the browser never
 * parses YAML, Markdown or TeX, and nothing here or in the screens knows about a particular activity.
 *
 * It comes in two parts. The index has every program with its stages, phases, readings and problems, and of each reading and
 * problem only what is needed to find it and to record what one does (`Step`, `Problem`). The rest of each one
 * (`StudySession`, `WholeProblem`) is loaded when it is opened.
 */
export interface Program {
  id: string;
  title: string;
  description: Html;
  /** Every stage, in order, also those without anything written yet. */
  stages: readonly Stage[];
  /** The problems that close its phases and those of its activities. */
  problems: readonly Problem[];
  /** What is written and no route has: what left it. It is only to find what the person did with it, and it counts for nothing else. */
  outside: Outside;
}

export interface Outside { steps: readonly Step[]; problems: readonly Problem[] }

/** The trunk is read in order, the destinations go on from it, and the branches are for whoever wants them. */
export const stageKinds = ["trunk", "destination", "branch"] as const;
export type StageKind = (typeof stageKinds)[number];

/** What the content does not say is empty. */
export interface Stage {
  id: string;
  kind: StageKind;
  /** Its place among those of its kind, from 1. */
  number: number;
  title: string;
  /** Its subjects, in a few words. */
  about: Html;
  purpose: Html;
  /** Why it comes at this point. */
  why: Html;
  /** The stages that ask for this one. */
  leadsTo: readonly string[];
  /** What is written. A stage whose steps have no phases is a single one, without a name. */
  phases: readonly Phase[];
  /** Its main works, in the order in which they are read. One that is taken up again appears again. */
  works: readonly Work[];
}

/** Without steps, it is only planned. */
export interface Phase {
  id: string | null;
  title: string;
  /** What one can do afterwards. */
  outcome: Html;
  /** What one must know at the end, point by point. It joins its readings and does not repeat what each one asks. */
  objectives: readonly Html[];
  steps: readonly Step[];
  /** The problem that closes it, or null while it is not written. */
  closing: string | null;
}

/** What a stage reads of a book. Without parts, it is the whole of it. */
export interface Work {
  /** The one that it has in the library. */
  book: string;
  title: string;
  /** What one calls it: "Feynman I". */
  short: string;
  parts: readonly PartName[];
  note: Html;
  /** It is only for whoever needs it. */
  isToConsult: boolean;
  remarks: readonly { kind: "skippable" | "attention"; parts: readonly PartName[]; note: Html }[];
  /** Whether somebody compared the numbers of its parts with the index of the book. */
  isChecked: boolean;
  /** What is not certain about what was chosen. */
  doubt: Html;
}

/** A chapter, a section, a lecture or an appendix as the book calls it. */
export interface PartName { type: "chapter" | "section" | "lecture" | "appendix"; number: string; title: string }

/** A book of the library, which all the programs share. */
export interface LibraryBook {
  id: string;
  title: string;
  /** What one calls it: "Feynman I". */
  short: string;
  /** Whether somebody still has to look at the title page. */
  isTitleUnsure: boolean;
  authors: readonly string[];
  /** The edition and printing that the programs assume. */
  edition: Html;
  note: Html;
  /** Whether some reading that is written uses it. If not, only a plan names it. */
  isWritten: boolean;
  isFree: boolean;
  language: string | null;
  /** Where anybody can open it, and with which licence or conditions. */
  url: string | null;
  terms: Html;
  /** That the person has it, what is known of their copy, and what to look at in it. */
  own: { isSure: boolean; known: Html; check: Html } | null;
  errata: readonly Erratum[];
}

export interface Erratum { page: number | null; section: string; says: Html | null; correction: Html; printings: Remark["printings"] }

/** Something that one does and that is recorded: an activity, or a problem. */
export type Subject = Step | Problem;

/** A phase, as somewhere to write notes. It asks nothing, and it has no state of its own. */
export interface PhaseNotes { phase: string; title: string; prompts: Step["prompts"]; reading: null; evaluations: readonly [] }
/** Everything that has what the person wrote. */
export type Notebook = Subject | PhaseNotes;

/** An activity in the route, without its words. */
export interface Step {
  /** Identifier of the activity. */
  activity: string;
  title: string;
  /** What it is about or, if it does not say it, what for. */
  lead: Html;
  /** Why it comes at this point of the route. */
  note: Html;
  /** When it can be skipped, after "you can skip it if". */
  skipIf: Html;
  optional: boolean;
  /** The moments of its session, and what there is to compare with. */
  acts: readonly Act[];
  pieces: readonly Piece[];
  prompts: Readonly<Record<Moment, readonly Asked[]>>;
  reading: BookLayout | TextLayout | null;
  evaluations: readonly Examination[];
}

/** What is needed to record something about a question, or to show its figure. */
export interface Asked { reference: string; figure: FigureRequest | null }
export interface Examination { reference: string; later: boolean; questions: readonly Asked[] }

/** A problem on paper, without its words: a statement, a hint or a title of a section can give something away. */
export interface Problem {
  /** Identifier of the exercise. */
  exercise: string;
  title: string;
  /** How many hints it has. */
  hints: number;
  /** What came out is written as the answer of a single question, which is the problem itself. */
  prompts: Step["prompts"];
  reading: null;
  evaluations: readonly [];
}

export interface WholeProblem extends Problem {
  /** Empty when the text is protected. Then `source` says where it is. */
  statement: Html;
  source: Html;
  materials: readonly Html[];
  time: Html;
  /** What it brings together. It gives something away, like all that follows. */
  prerequisites: readonly { name: Html; note: Html; step: string | null }[];
  clues: readonly Html[];
  solution: { answer: Html; reasoning: Html; check: Check } | null;
  criteria: readonly Html[];
  mistakes: readonly Html[];
  further: { question: Html; answer: Html } | null;
}

/** One activity whole, as what there is to do in it. */
export interface StudySession extends Step {
  summary: Html;
  motivation: Html;
  prompts: Readonly<Record<Moment, readonly Prompt[]>>;
  reading: BookReading | TextReading | null;
  /** The same reading with other books, each of which can take the place of its own, and what its author says of going with it. Nothing is recorded of them. */
  alternatives: readonly { words: Html; reading: BookReading }[];
  /** How to work, or what to have at hand. Empty when the text to read is in it. */
  instructions: Html;
  evaluations: readonly Evaluation[];
  deliverables: readonly Html[];
  criteria: readonly Html[];
  debrief: readonly Passage[];
  after: { optional: readonly ExtraBook[]; exercises: readonly { exercise: string; title: string }[] };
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
export interface Prompt extends Asked {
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

export interface Evaluation extends Examination { title: string; description: Html; questions: readonly Prompt[] }

/** Reading with the book on the desk. Positions are of `leaves`, which holds only the pages to be read. */
export interface BookLayout {
  kind: "book";
  books: readonly Book[];
  sections: readonly Section[];
  leaves: readonly Leaf[];
  /** Where each question belongs. */
  asked: readonly (Span & { prompt: string })[];
}
export interface BookReading extends BookLayout { books: readonly BookInHand[]; remarks: readonly Remark[] }

/** Reading a text of ours, on the screen. */
export interface TextLayout { kind: "text"; passages: readonly Pick<Passage, "name">[] }
export interface TextReading extends TextLayout { intro: Html; passages: readonly Passage[] }

export interface Span { from: number; to: number }
/**
 * `page` is null in what has no pages: there a leaf is a whole section. `ends` is the number of the section that ends
 * on the page, when another one begins there.
 */
export interface Leaf { id: string; section: number; page: number | null; ends: string | null }
/** `reference` is what it is in the catalogue, to record how far one read. */
export interface Section extends Span, PartName { reference: string; book: number }
/** `id` is the one that it has in the library. */
export interface Book { id: string; title: string; short: string; authors: readonly string[] }
/** Whether anybody can read an edition without paying, and its language, as the catalogue says them. */
export interface Availability { isFree: boolean; language: string | null }
/** An address of a book, with the parts of the reading that are there. */
export interface Door { url: string; parts: readonly PartName[] }
/** `note` is about the edition, and `use` about what is read of it here. `isFirst` is whether no reading before this one has it. */
export interface BookInHand extends Book, Availability { edition: string; note: Html; use: Html; isFirst: boolean; doors: readonly Door[] }
/** A book for whoever wants more. */
export interface ExtraBook extends Availability { id: string; title: string; authors: readonly string[]; note: Html; doors: readonly Door[] }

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
