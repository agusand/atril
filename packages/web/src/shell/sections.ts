import { HOME, LIBRARY, NOTES, PROBLEMS, ROUTE, STUDY } from "../study/address.ts";
import type { IconName } from "./Icon.tsx";

export type Section = "home" | "study" | "route" | "problems" | "notes" | "library";
export interface SectionLink { section: Section; path: string; icon: IconName; keys: string }

/** Where one can go from anywhere. All but the first are of the program that is open. */
export const sections: readonly SectionLink[] = [
  { section: "home", path: HOME, icon: "home", keys: "G I" },
  { section: "study", path: STUDY, icon: "study", keys: "G E" },
  { section: "route", path: ROUTE, icon: "route", keys: "G P" },
  { section: "problems", path: PROBLEMS, icon: "problem", keys: "G R" },
  { section: "notes", path: NOTES, icon: "note", keys: "G N" },
  { section: "library", path: LIBRARY, icon: "books", keys: "G B" },
];
