import { subjectOfReference } from "../saving/translate.ts";
import { nameOf } from "../shell/places.ts";
import type { Place } from "../study/address.ts";
import { everyNotebookOf, notebookOf } from "../study/route.ts";
import { referenceOf } from "../study/studies.ts";
import type { Notebook, Program, Subject } from "../study/study-session.ts";

/** What a question is about: a reading, a problem, a phase or the program, as the study calls it, and in words. */
export interface Spot { program: string; about: string; title: string }

export function spotOfSubject(program: Program, subject: Notebook): Spot {
  return { program: program.id, about: referenceOf(subject), title: nameOf(subject) };
}

function spotOfProgram({ id, title }: Program): Spot {
  return { program: id, about: `program:${id}`, title };
}

/** The same from what the study calls it, in the first program that has it. */
export function spotOfReference(programs: readonly Program[], about: string): Spot | null {
  for (const program of programs) {
    if (about === `program:${program.id}`) return spotOfProgram(program);
    const subject = subjectOfReference(everyNotebookOf([program]), about);
    if (subject !== undefined) return spotOfSubject(program, subject);
  }
  return null;
}

/** What a screen has open. Those that have nothing of their own are about the program. */
export function spotOf(program: Program, place: Place, now: Subject | null): Spot {
  const subject = subjectOf(program, place, now);
  return subject === null ? spotOfProgram(program) : spotOfSubject(program, subject);
}

function subjectOf(program: Program, place: Place, now: Subject | null): Notebook | null {
  switch (place.screen) {
    case "step": return place.step;
    case "problem": return place.problem;
    case "study": return now;
    case "route": {
      const phase = program.stages.flatMap(({ phases }) => phases).find(({ id }) => id !== null && id === place.part);
      return phase === undefined ? null : notebookOf(program, phase);
    }
    default: return null;
  }
}

export type SpotKind = "reading" | "problem" | "phase" | "program";
export function kindOf({ about }: Pick<Spot, "about">): SpotKind {
  if (about.startsWith("activity:")) return "reading";
  return about.startsWith("exercise:") ? "problem" : about.startsWith("phase:") ? "phase" : "program";
}
