/**
 * What the person has on the screen and near it, in the words with which Atril shows it. The study service writes it from its own
 * content and records: a page says where it is, never what the tutor is told.
 */
export interface StudyContext {
  readonly programme: string;
  readonly stage?: string;
  readonly phase?: string;
  /** The step of the programme that is open. */
  readonly reading?: string;
  /** The book with its chapter or section. */
  readonly chapter?: string;
  /** As printed. */
  readonly page?: string;
  readonly progress?: string;
  readonly lookFor?: readonly string[];
  /** "Lo que tenés que saber al terminar": the `objectives` of the reading and those of its phase. */
  readonly readingGoals?: readonly string[];
  readonly phaseGoals?: readonly string[];
  /** A text of Atril that is open. Never that of a book: Atril does not have it. */
  readonly textInView?: string;
  readonly notes?: readonly string[];
  readonly doubts?: readonly string[];
  readonly problem?: ProblemInView;
}

export interface ProblemInView {
  readonly title: string;
  /** Absent when the problem is in a book. */
  readonly statement?: string;
  /** What the person wrote about it. */
  readonly attempts?: readonly string[];
  readonly openedHints?: readonly string[];
  readonly closedHints?: readonly string[];
  readonly isSolutionOpened?: boolean;
  readonly solution?: string;
}
