import { addressOfPart, addressOfProgram, HOME, LIBRARY, NOTES, PROBLEMS, ROUTE, STUDY, type Place } from "../study/address.ts";
import { numberOfPhase } from "../study/route.ts";
import type { Program } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import { nameOfReading } from "./places.ts";
import type { Section } from "./sections.ts";
import type { Crumb } from "./Shell.tsx";

const { sections } = texts.shell;

/** The section of the bar that a screen belongs to. */
export function sectionOf({ screen }: Place): Section {
  switch (screen) {
    case "step": return "study";
    case "problem": return "problems";
    case "marking": return "route";
    default: return screen;
  }
}

/** Where one is, from the program down to what is open. `address` is that of the screen. */
export function crumbsOf(program: Program, place: Place, address: string): Crumb[] {
  const own: Crumb = { text: program.title, path: addressOfProgram(program.id) };
  switch (place.screen) {
    case "home": return [{ text: sections.home, path: HOME }];
    case "study": return [own, { text: sections.study, path: STUDY }];
    case "step": return [own, { text: sections.study, path: STUDY }, { text: nameOfReading(place.step), path: address }];
    case "problems": return [own, { text: sections.problems, path: PROBLEMS }];
    case "problem": return [own, { text: sections.problems, path: PROBLEMS }, { text: place.problem.title, path: address }];
    case "notes": return [own, { text: sections.notes, path: NOTES }];
    case "library": return [own, { text: sections.library, path: LIBRARY }];
    case "marking": return [own, { text: sections.route, path: address }];
    case "route": {
      const phase = program.stages.flatMap(({ phases }) => phases).find(({ id }) => id !== null && id === place.part);
      return [own, { text: sections.route, path: ROUTE }, ...(phase === undefined || phase.id === null ? [] : [{ text: texts.shell.phase(numberOfPhase(program, phase)), path: addressOfPart(program.id, phase.id) }])];
    }
  }
}
