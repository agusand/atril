import type { Activity, Content, Part, Prompt, Resource } from "academic-content";
import { bookIdOf } from "../src/study/shelves.ts";
import type { BookInHand, BookReading, Leaf, Remark, RemarkKind, Section, Span } from "../src/study/study-session.ts";
import { availabilityOf, doorsOf, editionOf, nameOfPart, partOf, printingsOf, promptReference, shortNameOf, titleOf, wayTo, type Edition } from "./catalogue.ts";
import { renderBlock, renderInline } from "./markdown.ts";

interface Pages { from: number; to: number }
interface Place { parts?: readonly string[] | undefined; pages?: Pages | undefined }

/** One resource laid out in pages, to find where something falls. */
interface Laid { resource: Resource; edition: Edition; sections: { part: Part; at: number }[]; from: number; to: number }

/**
 * Lays the books of an activity one after the other, with only the pages to be read, and puts each remark, erratum and
 * question on its pages. A page shared by two sections belongs to the one that begins there. `met` has the editions of the readings before.
 */
export function bookReading(content: Content, activity: Activity, resources: readonly Resource[], met: ReadonlySet<string>): BookReading {
  const books: BookInHand[] = [];
  const sections: Section[] = [];
  const leaves: Leaf[] = [];
  const laid = resources.map((resource): Laid => {
    const { work, edition } = editionOf(content, resource.edition);
    const title = edition.title ?? work.title;
    books.push({
      id: bookIdOf(resource.edition), title, short: shortNameOf(content, work), authors: work.authors ?? [], edition: renderInline(edition.designation ?? ""), note: renderBlock(edition.note ?? ""),
      use: renderInline(resource.note ?? ""), isFirst: !met.has(resource.edition), doors: doorsOf(edition, resource.parts), ...availabilityOf(edition),
    });
    const from = leaves.length;
    const parts = resource.parts?.map((id) => partOf(edition, id)) ?? [{ id: edition.id, type: "other", title } satisfies Part];
    const own = parts.map((part) => {
      const at = sections.length;
      // Where it begins, also when its only page ends up belonging to the next section.
      let first: number | undefined;
      for (const page of pagesOf(part)) {
        const shared = leaves.findIndex((leaf, i) => i >= from && page !== null && leaf.page === page);
        first ??= shared === -1 ? leaves.length : shared;
        if (shared === -1) leaves.push({ id: `${resource.edition}/${page === null ? part.id : `p${page}`}`, section: at, page, ends: null });
        else leaves[shared] = { id: `${resource.edition}/p${page}`, section: at, page, ends: sections[leaves[shared]?.section ?? at]?.number || null };
      }
      const start = first ?? leaves.length;
      const reference = resource.parts === undefined ? `edition:${resource.edition}` : `part:${resource.edition}/${part.id}`;
      sections.push({ ...nameOfPart(part), reference, book: books.length - 1, from: start, to: start });
      return { part, at };
    });
    return { resource, edition, sections: own, from, to: leaves.length - 1 };
  });
  // The identifier of a leaf is how one gets to it: a second leaf with the same one could never be reached.
  const repeated = leaves.find(({ id }, i) => leaves.findIndex((leaf) => leaf.id === id) !== i);
  if (repeated !== undefined) throw new Error(`${activity.id}: "${repeated.id}" is read twice. Put the parts of one edition in a single core resource.`);
  sections.forEach((section, i) => {
    const own = leaves.flatMap((leaf, at) => (leaf.section === i ? [at] : []));
    sections[i] = { ...section, from: own[0] ?? section.from, to: own.at(-1) ?? section.from };
  });

  const remarks = laid.flatMap((each) => remarksOf(each, leaves));
  if ((activity.instructions ?? "").trim() !== "" && leaves.length > 0) {
    remarks.unshift(remark("opening", { from: 0, to: 0 }, renderBlock(activity.instructions ?? "")));
  }
  return { kind: "book", books, sections, leaves, remarks, asked: askedOf(activity, laid, leaves) };
}

function pagesOf({ pages }: Part): (number | null)[] {
  return pages === undefined ? [null] : Array.from({ length: pages.to - pages.from + 1 }, (_, i) => pages.from + i);
}

function remark(kind: RemarkKind, span: Span, html: string, more: Partial<Remark> = {}): Remark {
  return { kind, ...span, html, section: null, says: null, printings: null, ...more };
}

function remarksOf(laid: Laid, leaves: readonly Leaf[]): Remark[] {
  const { resource, edition } = laid;
  const placed = (kind: RemarkKind, places: Resource["attention"]): Remark[] => (places ?? []).flatMap((place) => {
    const html = renderInline(place.note);
    const printings = printingsOf(place);
    const span = spanOf(laid, leaves, place);
    // Without pages, the leaf is a whole part: only its name says which section the remark is about.
    const section = span !== null && leaves[span.from]?.page === null && place.parts !== undefined ? numbersOf(edition, place) : null;
    if (span !== null) return [remark(kind, span, html, { section, printings })];
    if (kind !== "skippable") return [];
    const before = leafBefore(laid, leaves, place);
    return [remark("omitted", { from: before, to: before }, html, { section: numbersOf(edition, place), printings })];
  });
  const errata = (edition.errata ?? []).flatMap(({ correction, says, ...place }) => {
    const span = place.parts === undefined && place.pages !== undefined && !reads(laid, place.pages) ? null : spanOf(laid, leaves, place);
    return span === null ? [] : [remark("errata", span, renderInline(correction), {
      says: says === undefined ? null : renderInline(says),
      printings: printingsOf(place),
    })];
  });
  const stops = (resource.stops ?? []).flatMap((place) => {
    const span = spanOf(laid, leaves, place, "whole");
    return span === null ? [] : [remark("stop", { from: span.to, to: span.to }, renderInline(place.note), { section: place.pages === undefined ? numbersOf(edition, place) : null, printings: printingsOf(place) })];
  });
  return [...errata, ...placed("skippable", resource.skippable), ...placed("attention", resource.attention), ...stops];
}

function numbersOf(edition: Edition, { parts = [] }: Place): string {
  return parts.map((id) => partOf(edition, id)).map((part) => part.number ?? titleOf(part)).join(", ");
}

function reads({ resource, sections }: Laid, pages: Pages): boolean {
  return resource.parts === undefined || sections.some(({ part }) => part.pages !== undefined && part.pages.from <= pages.to && pages.from <= part.pages.to);
}

/**
 * The leaves of a place, or null when it is not read. "whole" keeps the last page of a section even when another one
 * begins on it, which is where one stops. A section that owns no page, because the next one begins on its only one,
 * has that one.
 */
function spanOf({ resource, sections, edition, from, to }: Laid, leaves: readonly Leaf[], { parts, pages }: Place, end: "own" | "whole" = "own"): Span | null {
  const named = parts?.map((id) => wayTo(edition.contents, id).map((part) => part.id));
  const read = parts === undefined || resource.parts === undefined ? sections : sections.filter(({ part }) =>
    // The place is the section, is inside it, or contains it. A book read whole contains any place.
    named?.some((way) => way.includes(part.id)) || wayTo(edition.contents, part.id).some(({ id }) => parts.includes(id)));
  if (read.length === 0) return null;
  const ownsNone = (at: number): boolean => !leaves.some(({ section }) => section === at);
  const own = leaves.flatMap(({ page, section }, i) => {
    if (i < from || i > to) return [];
    const inPart = named === undefined || read.some(({ part, at }) =>
      section === at || ((pages !== undefined || end === "whole" || ownsNone(at)) && page !== null && part.pages !== undefined && part.pages.from <= page && page <= part.pages.to));
    return inPart && (pages === undefined || page === null || (pages.from <= page && page <= pages.to)) ? [i] : [];
  });
  const [first, last] = [own[0], own.at(-1)];
  return first === undefined || last === undefined ? null : { from: first, to: last };
}

/**
 * Where to say that a part is not read: on the page where one would meet it. If it comes before the first page read, on
 * that one; if it has no pages, at the end of what is read of its book.
 */
function leafBefore({ edition, from, to }: Laid, leaves: readonly Leaf[], { parts, pages }: Place): number {
  const start = pages?.from ?? partOf(edition, parts?.[0] ?? "").pages?.from;
  if (start === undefined) return to;
  const before = leaves.findLastIndex(({ page }, i) => i >= from && i <= to && page !== null && page <= start);
  return before === -1 ? from : before;
}

function askedOf(activity: Activity, laid: readonly Laid[], leaves: readonly Leaf[]): BookReading["asked"] {
  const span = ({ where, pages }: Prompt): Span | null => {
    const id = where?.slice(where.indexOf(":") + 1) ?? "";
    for (const each of laid) {
      if (id !== each.resource.edition && !id.startsWith(`${each.resource.edition}/`)) continue;
      const part = id.slice(each.resource.edition.length + 1);
      const found = spanOf(each, leaves, { parts: part === "" ? undefined : [part], pages });
      if (found !== null) return found;
    }
    return null;
  };
  return (activity.prompts ?? []).filter(({ role }) => role === "guide" || role === "try").flatMap((prompt) => {
    // A question for the reading that names no place goes with all of it.
    const found = span(prompt) ?? (prompt.role === "guide" ? { from: 0, to: leaves.length - 1 } : null);
    return found === null ? [] : [{ prompt: promptReference(activity, prompt.id), ...found }];
  }).sort((a, b) => a.from - b.from || a.to - b.to);
}
