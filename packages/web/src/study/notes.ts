import { everyNotebookOf } from "./route.ts";
import { keyOf, referenceOf, type Studies } from "./studies.ts";
import type { Notebook, Program } from "./study-session.ts";

/** A note, a doubt, what one answered to something that a session asks, what came out of a problem, or something from before beginning again. */
export type NoteKind = "note" | "doubt" | "answer" | "result" | "earlier";
/**
 * Something that the person wrote. `place` is where of the reading it was, if it is known. `isOpenDoubt` follows the rule of the service: a
 * doubt from before beginning again is still open, and its kind says that it is from before.
 */
export interface Note { subject: Notebook; kind: NoteKind; text: string; at: number; place: string | null; isOpenDoubt: boolean }

/** Everything that the person wrote in some programs, as this page has it. The last one goes first. */
export function notesOf(programs: readonly Program[], studies: Studies): Note[] {
  return everyNotebookOf(programs).flatMap((subject): Note[] => {
    const state = studies[keyOf(subject)];
    if (state === undefined) return [];
    const { notes, doubts, written, writtenAt, others, earlier } = state;
    const kindOf = (about: string): NoteKind => (about === referenceOf(subject) ? "result" : "answer");
    return [
      ...notes.map(({ text, at }): Note => ({ subject, kind: "note", text, at, place: null, isOpenDoubt: false })),
      ...doubts.map(({ place, text, at }): Note => ({ subject, kind: "doubt", text, at, place, isOpenDoubt: true })),
      ...Object.entries(written).map(([about, text]): Note => ({ subject, kind: kindOf(about), text, at: writtenAt[about] ?? 0, place: null, isOpenDoubt: false })),
      ...others.map(({ about, text, at, isDoubt }): Note => ({ subject, kind: isDoubt ? "doubt" : kindOf(about), text, at, place: isDoubt ? about : null, isOpenDoubt: isDoubt })),
      ...earlier.map(({ text, at, isDoubt }): Note => ({ subject, kind: "earlier", text, at, place: null, isOpenDoubt: isDoubt })),
    ];
  }).sort((a, b) => b.at - a.at);
}

/** How many doubts are open in a program, by the rule of `openDoubts` in the service: what left the route does not count. */
export function openDoubtsOf(program: Program, studies: Studies): number {
  const outside = new Set<Notebook>([...program.outside.steps, ...program.outside.problems]);
  return notesOf([program], studies).filter(({ subject, isOpenDoubt }) => isOpenDoubt && !outside.has(subject)).length;
}
