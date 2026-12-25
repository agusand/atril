import type { Navigation } from "../navigation.ts";
import { NEW_NOTE } from "../notes/NotesOf.tsx";
import { markKeys } from "../reading/Marks.tsx";
import { MARKING, type Place } from "../study/address.ts";
import { isBehind, MARKS } from "../study/route.ts";
import type { Studies } from "../study/studies.ts";
import type { Step, Subject } from "../study/study-session.ts";
import { texts } from "../texts.ts";
import type { Mood } from "./mood.ts";
import type { Order } from "./Palette.tsx";
import { nameOf, nameOfReading } from "./places.ts";
import { sections } from "./sections.ts";
import type { Saying } from "./use-saying.ts";

const words = texts.shell;

interface Situation {
  place: Place;
  /** What can be marked from here: what to do now, or the light reading that is open. */
  looked: Subject | null;
  studies: Studies;
  saying: Pick<Saying, "say" | "undo" | "last">;
  mood: Mood;
  goTo: Navigation["goTo"];
  /** After marking a reading as read, one stays with it. */
  onRead: (step: Step) => void;
  onSwitchMood: () => void;
  onShortcuts: () => void;
  onTutor: () => void;
}

/** What is offered to do now, by its keys and in the palette. */
export function ordersOf({ place, looked, studies, saying: { say, undo, last }, mood, goTo, onRead, onSwitchMood, onShortcuts, onTutor }: Situation): Order[] {
  const action = (order: Omit<Order, "group" | "isAction">): Order => ({ ...order, group: words.palette.groups.actions, isAction: true });
  const mark = (step: Step, name: "read" | "known") => (): void => {
    say(texts.marked[name](nameOfReading(step)), [{ subject: step, event: MARKS[name] }]);
    if (name === "read") onRead(step);
  };
  const marks = (subject: Subject): Order[] => ("exercise" in subject
    ? [action({ id: "later", text: words.does.later, detail: subject.title, icon: "later", keys: "S", run: () => say(texts.estudio.leftForLater, [{ subject, event: { type: "mark", closed: "halfway" } }]) })]
    : [
      action({ id: "read", text: words.does.read, detail: nameOf(subject), icon: "check", keys: markKeys.read, run: mark(subject, "read") }),
      action({ id: "known", text: words.does.known, detail: nameOf(subject), icon: "skip", keys: markKeys.known, run: mark(subject, "known") }),
    ]);
  // These screens have a button for a new note, or the one that opens the drawer where they are. The card of a problem has none.
  const canWrite = place.screen === "problem" || place.screen === "step" || (looked !== null && "activity" in looked);
  const note = (): void => document.querySelector<HTMLElement>(`[data-goes-to="${NEW_NOTE}"]`)?.click();
  return [
    ...(looked !== null && !isBehind(looked, studies) ? marks(looked) : []),
    ...(canWrite ? [action({ id: "note", text: words.does.note, detail: "", icon: "note", keys: "N", run: note })] : []),
    action({ id: "tutor", text: words.does.tutor, detail: "", icon: "tutor", keys: "T", run: onTutor }),
    ...(undo === null || last === null ? [] : [action({ id: "undo", text: words.undo, detail: last.says, icon: "undo", keys: "Ctrl Z", run: undo })]),
    // There, the screen has its own button to begin again.
    ...(place.screen === "marking" ? [] : [action({ id: "marking", text: words.does.mark, detail: "", icon: "many", run: () => goTo(MARKING) })]),
    action({ id: "mood", text: texts.mood[mood === "day" ? "night" : "day"], detail: "", icon: mood === "day" ? "moon" : "sun", run: onSwitchMood }),
    action({ id: "shortcuts", text: words.does.shortcuts, detail: "", icon: "keyboard", keys: "?", run: onShortcuts }),
    ...sections.map(({ section, path, icon, keys }): Order => ({ id: `go-${section}`, group: words.palette.groups.places, text: words.sections[section], detail: "", icon, keys, run: () => goTo(path) })),
  ];
}
