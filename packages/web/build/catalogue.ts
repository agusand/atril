import type { Activity, Content, Part, Work } from "academic-content";
import type { Availability, Check, Door, Help, PartName, Remark } from "../src/study/study-session.ts";
import { surnameOf } from "../src/study/parts.ts";
import { renderInline } from "./markdown.ts";

export type Edition = Work["editions"][number];

export function editionOf(content: Content, path: string): { work: Work; edition: Edition } {
  const [workId = "", editionId] = path.split("/");
  const work = content.works.get(workId);
  const edition = work?.editions.find(({ id }) => id === editionId);
  if (work === undefined || edition === undefined) throw new Error(`There is no edition "${path}".`);
  return { work, edition };
}

/** Of its first author. */
export const lastName = (work: Work): string => surnameOf(work.authors?.[0] ?? work.title);
/** "Feynman I": who wrote it, and its volume if the title has one. */
function nameByAuthor(work: Work): string {
  const volume = / (I{1,3}|IV)$/.exec(work.title)?.[1];
  return volume === undefined ? lastName(work) : `${lastName(work)} ${volume}`;
}

/** What one calls a book among the others of the catalogue. Two of the same author need their title to be told apart. */
export function shortNameOf(content: Content, work: Work): string {
  const name = nameByAuthor(work);
  const isAlone = [...content.works.values()].every((other) => other.id === work.id || nameByAuthor(other) !== name);
  return isAlone || work.authors === undefined ? name : `${name}, ${work.title}`;
}

export function nameOfPart({ type, number = "", title = "" }: Part): PartName {
  return { type: type === "chapter" || type === "lecture" || type === "appendix" ? type : "section", number, title };
}

/** Whether somebody compared the number of a part with the index of the book. */
export function isNumberChecked(edition: Edition, id: string): boolean {
  const own = wayTo(edition.contents, id).findLast(({ verification }) => verification !== undefined)?.verification;
  return (own ?? edition.contentsVerification)?.status === "verified";
}

/** In which printings something holds. Null when it holds in all of them. */
export function printingsOf({ printings }: { printings?: { from?: number | undefined; to?: number | undefined } | undefined }): Remark["printings"] {
  return printings === undefined ? null : { from: printings.from ?? null, to: printings.to ?? null };
}

/** The way down to a part: its ancestors and itself, or nothing when the edition does not have it. */
export function wayTo(parts: readonly Part[] | undefined, id: string): Part[] {
  for (const part of parts ?? []) {
    if (part.id === id) return [part];
    const inside = wayTo(part.parts, id);
    if (inside.length > 0) return [part, ...inside];
  }
  return [];
}

export function partOf(edition: Edition, id: string): Part {
  const part = wayTo(edition.contents, id).at(-1);
  if (part === undefined) throw new Error(`The edition "${edition.id}" has no part "${id}".`);
  return part;
}

export function availabilityOf({ access, language }: Edition): Availability {
  return { isFree: access?.cost === "free", language: language ?? null };
}

/** The addresses where one opens some parts, or the whole edition: that of each part or of what has it inside and, without one, that of the edition. */
export function doorsOf(edition: Edition, parts: readonly string[] = []): Door[] {
  if (parts.length === 0) return edition.url === undefined ? [] : [{ url: edition.url, parts: [] }];
  const placed = parts.map((id) => ({ part: nameOfPart(partOf(edition, id)), url: wayTo(edition.contents, id).findLast(({ url }) => url !== undefined)?.url ?? edition.url }));
  return [...Map.groupBy(placed, ({ url }) => url)].flatMap(([url, there]) => (url === undefined ? [] : [{ url, parts: there.map(({ part }) => part) }]));
}

export function titleOf({ number = "", title = "" }: Part): string {
  return `${number} ${title}`.trim();
}

/** What a typed reference is called, for a person. */
export function nameOf(content: Content, reference: string): string {
  const separator = reference.indexOf(":");
  const [kind, id] = [reference.slice(0, separator), reference.slice(separator + 1)];
  switch (kind) {
    case "activity": return content.activities.get(id)?.title ?? missing(reference);
    case "concept": return content.concepts.get(id)?.name ?? missing(reference);
    case "stage": {
      const [program = "", stage] = id.split("/");
      return content.programs.get(program)?.route?.stages.find((each) => each.id === stage)?.title ?? missing(reference);
    }
    case "edition": return editionOf(content, id).work.title;
    case "part": {
      const [work, editionId, part = ""] = id.split("/");
      const found = editionOf(content, `${work}/${editionId}`);
      return `${found.work.title}, ${titleOf(partOf(found.edition, part))}`;
    }
    default: return missing(reference);
  }
}

function missing(reference: string): never {
  throw new Error(`There is no ${reference.replace(":", ' "')}".`);
}

/** What identifies a prompt everywhere. What the person writes is kept with it. */
export function promptReference(activity: Activity, id: string): string {
  return `prompt:${activity.id}/${id}`;
}

/** The activity that a reference opens, when it is one of the steps. */
export function stepOf(reference: string, steps: ReadonlySet<string>): string | null {
  const id = reference.startsWith("activity:") ? reference.slice("activity:".length) : "";
  return steps.has(id) ? id : null;
}

export function helpOf(content: Content, revisit: readonly string[], steps: ReadonlySet<string>): Help {
  const concepts: Help["concepts"][number][] = [];
  const places: Help["places"][number][] = [];
  for (const reference of revisit) {
    const name = renderInline(nameOf(content, reference));
    const description = reference.startsWith("concept:") ? content.concepts.get(reference.slice("concept:".length))?.description : undefined;
    if (description === undefined) places.push({ name, step: stepOf(reference, steps) });
    else concepts.push({ name, html: renderInline(description) });
  }
  return { concepts, places };
}

export function checksOf(content: Content, activity: Activity): Check[] {
  return [
    checkOf(activity.title, activity.verification),
    ...(activity.resources ?? []).map((resource) => checkOf(editionOf(content, resource.edition).work.title, resource.verification)),
  ];
}

export function checkOf(about: string, verification: Activity["verification"]): Check {
  return {
    about,
    verified: verification?.status === "verified",
    checkedOn: verification?.status === "verified" ? verification.checkedOn : null,
    note: renderInline(verification?.note ?? ""),
    sources: (verification?.sources ?? []).map(({ citation, locator, url }) => ({
      citation: renderInline(citation), locator: renderInline(locator ?? ""), url: url ?? null,
    })),
  };
}
