import { definitionsOf } from "./definitions.ts";
import { Ledger, type LoadedFile } from "./ledger.ts";
import { studiedParts } from "./readings.ts";
import { routesOf } from "./route.ts";
import { describeReference, ownerOf, parseReference, type EntityKind } from "./schema/common.ts";

/** The longest name that is shown whole. A question can have several lines. */
const MAX_NAME = 80;

/** What changed between two versions of the content, each thing in a sentence. */
export interface Comparison {
  /** Gone, and the ledger does not say what became of it. */
  lost: string[];
  /** By one thing, with how much of the new one is covered. */
  replaced: string[];
  /** Into several things, even if only one remains. No progress goes from one that was split to its parts. */
  split: string[];
  retired: string[];
  /** Readings that ask for other chapters under the same identifier. */
  changed: string[];
  moved: string[];
  /** With another title or, for a question, other words. */
  renamed: string[];
  added: string[];
}

/** One version, with every reference typed: `activity:read`. */
interface Version {
  names: ReadonlyMap<string, string>;
  ledger: Ledger;
  /** What is read in each activity. */
  reads: ReadonlyMap<string, readonly string[]>;
  /** What each route, stage and phase has, in order. */
  order: ReadonlyMap<string, readonly string[]>;
  /** Where each stage, phase, activity and problem is. A problem is in the phase that it closes, or in the activities that have it. */
  places: ReadonlyMap<string, readonly string[]>;
}

/** Compares two versions of the content, for who already studied the first one. The files are valid each one by itself. */
export function compareVersions(older: readonly LoadedFile[], newer: readonly LoadedFile[]): Comparison {
  const [before, after] = [versionOf(older), versionOf(newer)];
  const gone = [...before.names.keys()].filter((reference) => !after.names.has(reference));
  const kept = [...before.names.keys()].filter((reference) => after.names.has(reference));
  const { successors, ...departures } = followDepartures(gone, before, after);
  return {
    ...departures,
    changed: kept.flatMap((reference) => describeReadings(reference, before, after)),
    moved: [...kept.flatMap((reference) => describeMove(reference, before, after)), ...kept.flatMap((reference) => describeOrder(reference, before, after))],
    renamed: kept.filter((reference) => nameIn(before, reference) !== nameIn(after, reference))
      .map((reference) => describeNames(reference, nameIn(before, reference), nameIn(after, reference))),
    added: describeAdditions([...after.names.keys()].filter((reference) => !before.names.has(reference) && !successors.has(reference)), before, after),
  };
}

function versionOf(files: readonly LoadedFile[]): Version {
  const names = new Map<string, string>();
  const reads = new Map<string, string[]>();
  const order = new Map<string, string[]>();
  const places = new Map<string, string[]>();
  const exercises = new Map(files.flatMap(({ document }) => (document.kind === "activity" ? [[document.id, document.exercises ?? []] as const] : [])));
  const place = (container: string, item: string, isInOrder = true) => {
    const known = places.get(item) ?? [];
    // An activity in two routes places its problems twice.
    if (!known.includes(container)) places.set(item, [...known, container]);
    if (isInOrder) order.set(container, [...(order.get(container) ?? []), item]);
  };

  for (const { document } of files) {
    for (const { kind, id, name } of definitionsOf(document)) names.set(`${kind}:${id}`, name);
    if (document.kind === "activity") reads.set(`activity:${document.id}`, (document.resources ?? []).flatMap(studiedParts));
    if (document.kind !== "program") continue;
    for (const { reference: route, stages } of routesOf(document)) {
      for (const { reference: stage, stretches } of stages) {
        place(route, stage);
        for (const { phase, steps } of stretches) {
          const container = phase === undefined ? stage : `phase:${document.id}/${phase.id}`;
          if (phase !== undefined) place(stage, container);
          for (const { activity } of steps) {
            place(container, `activity:${activity}`);
            for (const id of exercises.get(activity) ?? []) place(`activity:${activity}`, `exercise:${id}`, false);
          }
          if (phase?.closing !== undefined) place(container, `exercise:${phase.closing}`, false);
        }
      }
    }
  }
  return { names, ledger: new Ledger(files, (reference) => names.has(reference)), reads, order, places };
}

/** Tells what became of each thing that is gone. What is inside something that is gone too is told only when it had another end. */
function followDepartures(gone: readonly string[], before: Version, after: Version): Pick<Comparison, "lost" | "replaced" | "split" | "retired"> & { successors: ReadonlySet<string> } {
  const [lost, replaced, split, retired]: [string[], string[], string[], string[]] = [[], [], [], []];
  const successors = new Set<string>();
  for (const reference of gone) {
    const outcome = after.ledger.resolve(reference);
    for (const successor of outcome?.successors ?? []) successors.add(successor.reference);
    const owner = ownerOf(reference)?.owner;
    const isOwnerGone = owner !== undefined && before.names.has(owner) && !after.names.has(owner);
    if (isOwnerGone && after.ledger.entryFor(reference) === undefined && (outcome === undefined) === (after.ledger.resolve(owner) === undefined)) continue;

    const name = describe(before, reference);
    if (outcome === undefined) lost.push(name);
    else if (outcome.successors.length === 0) retired.push(name);
    else (outcome.split ? split : replaced).push(`${name} -> ${outcome.successors.map((next) => `${describe(after, next.reference)}: ${next.equivalence}`).join("; ")}`);
  }
  for (const { change: { from } } of before.ledger.entries) {
    if (before.names.has(from) || after.ledger.outcomeOf(from) !== undefined) continue;
    lost.push(`${describeReference(from)} (its entry in the ledger was deleted)`);
  }
  return { lost, replaced, split, retired, successors };
}

function describeReadings(reference: string, before: Version, after: Version): string[] {
  const [old, current] = [before.reads.get(reference) ?? [], after.reads.get(reference) ?? []];
  const idsIn = (list: readonly string[], other: readonly string[]) => list.filter((part) => !other.includes(part)).map((part) => parseReference(part).id);
  const [more, less] = [idsIn(current, old), idsIn(old, current)];
  if (more.length === 0 && less.length === 0) return [];
  const parts = [...(more.length > 0 ? [`now also reads ${more.join(", ")}`] : []), ...(less.length > 0 ? [`no longer reads ${less.join(", ")}`] : [])];
  return [`${describe(after, reference)}: ${parts.join("; ")}`];
}

function describeMove(reference: string, before: Version, after: Version): string[] {
  const placeIn = ({ places }: Version) => (places.get(reference) ?? []).map(describeReference).sort().join(" and ") || "no place in a route";
  const [from, to] = [placeIn(before), placeIn(after)];
  return from === to ? [] : [`${describe(after, reference)}: from ${from} to ${to}`];
}

/** Only what is in both versions counts, so putting something in between is not a new order. */
function describeOrder(reference: string, before: Version, after: Version): string[] {
  const [old, current] = [before.order.get(reference) ?? [], after.order.get(reference) ?? []];
  const common = current.filter((item) => old.includes(item));
  if (common.join() === old.filter((item) => current.includes(item)).join()) return [];
  return [`The order in the ${describe(after, reference)} is now: ${current.map((item) => ownerOf(item)?.localId ?? parseReference(item).id).join(", ")}`];
}

/** What there can be many of, and nobody studies by itself. */
const summedUp: readonly EntityKind[] = ["work", "concept", "dimension"];

/** What is inside something new is not told, and what is new inside something of before is added up. */
function describeAdditions(references: readonly string[], before: Version, after: Version): string[] {
  const alone: string[] = [];
  const sums = new Map<string, { kind: EntityKind; owner: string | undefined; ids: string[] }>();
  for (const reference of references) {
    const { kind, id } = parseReference(reference);
    const nested = ownerOf(reference);
    const isSummedUp = nested === undefined ? summedUp.includes(kind) : kind !== "stage" && kind !== "phase";
    if (!isSummedUp) alone.push(describe(after, reference));
    else if (nested === undefined || before.names.has(nested.owner)) {
      const key = `${kind} ${nested?.owner}`;
      const sum = sums.get(key) ?? { kind, owner: nested?.owner, ids: [] };
      sum.ids.push(nested?.localId ?? id);
      sums.set(key, sum);
    }
  }
  return [...alone, ...[...sums.values()].map(({ kind, owner, ids }) =>
    `${ids.length} ${kind}${ids.length === 1 ? "" : "s"}${owner === undefined ? "" : ` in the ${describeReference(owner)}`}: ${ids.join(", ")}`)];
}

/** Two long questions are shown from a little before their first difference. */
function describeNames(reference: string, from: string, to: string): string {
  const [old, current] = [[...from], [...to]];
  const same = old.findIndex((character, index) => character !== current[index]);
  const start = from.length <= MAX_NAME && to.length <= MAX_NAME ? 0 : Math.max(0, (same === -1 ? old.length : same) - 20);
  const excerpt = (text: readonly string[]) => `"${start === 0 ? "" : "..."}${shorten(text.slice(start).join(""))}"`;
  return `${describeReference(reference)}: from ${excerpt(old)} to ${excerpt(current)}`;
}

function describe(version: Version, reference: string): string {
  return `${describeReference(reference)} (${shorten(nameIn(version, reference))})`;
}

/** On one line, because a question can have several. */
function nameIn({ names }: Version, reference: string): string {
  return (names.get(reference) ?? "").replace(/\s+/g, " ").trim();
}

function shorten(text: string): string {
  return text.length > MAX_NAME ? `${text.slice(0, MAX_NAME)}...` : text;
}
