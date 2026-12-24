/**
 * One activity turned into data for a study session. It is made from `content/` when developing or building, so the
 * browser never parses YAML, Markdown or TeX.
 */
export interface StudySession {
  activity: string;
  title: string;
  summary: Html;
  motivation: Html;
  place: { stage: string; position: number; steps: readonly { title: string; optional: boolean }[] };
  book: Book;
  recall: { questions: readonly Html[]; advice: Html; reference: Html; help: readonly Help[] };
  prediction: { setting: Html; questions: readonly Html[] };
  reading: { questions: readonly Html[]; carried: readonly OnPages[]; remarks: readonly Remark[] };
  explain: { prompt: Html; spokenMinutes: number };
  compare: { prediction: Titled; answers: readonly Html[]; criteria: readonly Html[]; more: readonly Titled[] };
  after: { next: { title: string; summary: Html } | null; optional: readonly { name: string; note: Html; url: string | null }[] };
  reference: {
    objectives: readonly Html[];
    prerequisites: readonly { name: Html; relation: Relation; note: Html }[];
    checks: readonly Check[];
  };
}

/** Markup rendered from the content of this repository. */
export type Html = string;
export type RemarkKind = "attention" | "skippable" | "errata" | "stop";
export type Relation = "strict" | "recommended" | "acquired-during" | "deepened-later" | "review";

/** What to go back to when a question to recall does not come out. */
export interface Help { name: Html; html: Html; place: string }
export interface Titled { title: string; html: Html }
export interface Pages { from: number; to: number }
export interface OnPages extends Pages { html: Html }
export interface Remark extends OnPages { kind: RemarkKind }

export interface Book {
  title: string;
  authors: readonly string[];
  edition: string;
  note: Html;
  sections: readonly Section[];
}

export interface Section extends Pages { number: string; title: string }

export interface Check {
  about: string;
  verified: boolean;
  checkedOn: string | null;
  note: Html;
  sources: readonly { citation: Html; locator: Html; url: string | null }[];
}
