import type { ContentStore } from "./content-store.ts";
import { askerOf, nameIn } from "./journal-rows.ts";
import type { PersonalStore } from "./personal-store.ts";
import type { TextsQuery } from "./protocol.ts";
import type { Recorded, RecordedWriting, VersionOfText, WritingState } from "./study-state.ts";
import { followerOfTexts, type Followable } from "./text-carry.ts";

// The texts of the learner in one list, to look through them and to search. Nothing is stored for it, so there is no index that could say
// something else than the texts: each question reads those that there are.

/** A text with where it was written, to say it without asking for anything else. */
export type ListedText = WritingState & VersionOfText & Pick<Recorded<unknown>, "occurredAt" | "utcOffset"> & Whereabouts & {
  /** What the first of its owners is called today. Without any, what the one that it had was called. */
  title: string | null;
  /** What it was asked, when its words last changed. Null when it answers nothing. */
  asked: string | null;
  /** What its place was called: the book and the chapter. */
  placeTitle: string | null;
  /** The identifiers of the programs that have it. */
  programs: readonly string[];
};

export interface TextPage {
  texts: readonly ListedText[];
  /** What to ask for the next page with. */
  next: string | null;
}

/** Where a text is today. Both are empty when what it was about is gone and nothing took its place, or the learner said that it is not the same. */
interface Whereabouts {
  /** What it is shown at, as `writings` says. */
  shownAt: readonly string[];
  /** The activities, evaluations, problems, phases and programs in which to open it, also while it waits for a decision. */
  owners: readonly string[];
}

/** The texts that a query asks for, the last changed first. Two of the same moment go in the order in which they were stored. */
export function listTexts({ program, kind, open, words = "", before, limit }: TextsQuery, content: ContentStore, personal: PersonalStore): TextPage {
  const sought = fold(words).split(/\s+/);
  const last = before === undefined ? undefined : pointIn(before);
  const found = personal.texts({ kind, isOpen: open !== undefined }).filter((text) => {
    const said = fold(text.state.value.text);
    return sought.every((word) => said.includes(word)) && (last === undefined || newestFirst(last, text) < 0);
  }).sort(newestFirst);
  const whereIs = whereaboutsIn(content, personal);
  const programsOf = ownersByProgram(content);
  const placed = found.map((text) => ({ text, ...whereIs(text) })).map((each) => ({ ...each, programs: programsOf(each.owners) }))
    .filter(({ programs }) => program === undefined || programs.includes(program));
  const page = placed.slice(0, limit);
  const titles = content.titlesOf(page.flatMap(({ owners }) => owners.slice(0, 1)));
  const end = placed.length > limit ? page.at(-1)?.text : undefined;
  return {
    texts: page.map(({ text, shownAt, owners, programs }) => ({ ...describe(text, owners[0], titles), shownAt, owners, programs })),
    next: end === undefined ? null : `${end.occurredAt}-${end.source}`,
  };
}

/** How many doubts that are not solved each program has. */
export function openDoubtsIn(content: ContentStore, personal: PersonalStore): (program: string) => number {
  const whereIs = whereaboutsIn(content, personal);
  const programsOf = ownersByProgram(content);
  const programs = personal.texts({ isOpen: true }).map((text) => programsOf(whereIs(text).owners));
  return (program) => programs.filter((those) => those.includes(program)).length;
}

function describe(
  { state, occurredAt, utcOffset, changeId, apartFrom, titles }: RecordedWriting, owner: string | undefined, now: ReadonlyMap<string, string>,
): Omit<ListedText, keyof Whereabouts | "programs"> {
  const { reference, value: { place } } = state;
  const asker = askerOf(reference);
  const today = [...now].map(([of, title]) => ({ reference: of, title }));
  return {
    ...state, occurredAt, utcOffset, changeId, apartFrom,
    title: (owner === undefined ? undefined : nameIn(today, owner)) ?? nameIn(titles, asker ?? reference) ?? null,
    asked: asker === undefined ? null : titles.find((title) => title.reference === reference)?.title ?? null,
    placeTitle: place === undefined ? null : nameIn(titles, place.where) ?? null,
  };
}

/** Only what was written about an old identifier has to be followed. */
export function whereaboutsIn(content: ContentStore, personal: PersonalStore, references?: readonly string[]): (text: Followable<{ reference: string }>) => Whereabouts {
  const { old, follow } = followerOfTexts(content, personal, references);
  const isOld = new Set(old);
  const ownerOf = (reference: string) => askerOf(reference) ?? reference;
  return (text) => {
    const { reference } = text.state;
    if (!isOld.has(reference)) return { shownAt: [reference], owners: [ownerOf(reference)] };
    const { shown, waiting } = follow(text);
    return { shownAt: shown, owners: [...new Set([...shown.map(ownerOf), ...waiting.flatMap(({ homes }) => homes)])] };
  };
}

export function ownersByProgram(content: ContentStore): (owners: readonly string[]) => string[] {
  const programs = content.programs().map(({ id }) => ({ id, owners: new Set(content.ownersIn(id)) }));
  return (some) => programs.filter(({ owners }) => some.some((owner) => owners.has(owner))).map(({ id }) => id);
}

type Point = Pick<Recorded<unknown>, "occurredAt" | "source">;

export function newestFirst(one: Point, other: Point): number {
  return (other.occurredAt - one.occurredAt) || (other.source - one.source);
}

/** The last text of a page, as `next` names it. */
export function pointIn(before: string): Point {
  const [occurredAt = 0, source = 0] = before.split("-").map(Number);
  return { occurredAt, source };
}

/** Without accents or capitals. "ñ" is then the same as "n". */
function fold(text: string): string {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "");
}
