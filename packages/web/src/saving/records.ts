import type { ChangeRequest } from "server/protocol";
import type { Wording } from "../study/session-state.ts";

type Of<Field extends ChangeRequest["field"]> = Extract<ChangeRequest, { field: Field }>;
type Only<Each, Name extends PropertyKey> = Each extends unknown ? Pick<Each, Name & keyof Each> : never;
export type ActivityValue = Of<"activity">["value"];
export type ReadingValue = Of<"reading">["value"];
export type ProblemValue = Of<"problem">["value"];
export type TextValue = NonNullable<Of<"writing">["value"]>;
export type Detail = Of<"session">["detail"];
export type DetailValue<Name extends Detail> = NonNullable<Extract<Of<"session">, { detail: Name }>["value"]>;
export type PlaceValue = DetailValue<"place">;

/** One thing and the value that it gets. Null is that nothing is recorded, that it was taken away, or that a text is deleted. */
export type Fact =
  | { field: "activity"; reference: string; value: ActivityValue | null }
  | { field: "reading"; reference: string; value: ReadingValue | null }
  | { field: "problem"; reference: string; value: ProblemValue | null }
  | Only<Of<"session">, "field" | "reference" | "detail" | "value">
  | { field: "writing"; reference: string; writing: string; value: TextValue | null }
  | { field: "succession"; reference: string; successor: string | null; value: Of<"succession">["value"] };

/** When something was done, in milliseconds, and the local time of the person then: minutes ahead of UTC, or null if it is not known. */
export interface Moment { at: number; utcOffset: number | null }

/**
 * A text. `reference` is what it was written about, `shownAt` what that is today, `changeId` the change that left it as it is, and
 * `askedAs` what its question said while it was written, if today it says something else.
 */
export interface Text extends Moment { writing: string; reference: string; shownAt: string; value: TextValue; changeId: string; askedAs: readonly Wording[] }

/** A text about something that its step does not ask any more. `title` is what its question said the last time that it changed, and `successors` what took its place. */
export interface Unplaced extends Omit<Text, "shownAt"> { owners: readonly string[]; title: string | null; successors: readonly string[]; canDecide: boolean }

/** A detail of a session, with its time. */
export type Shown = Extract<Fact, { field: "session" }> & Moment;

/** What the service knows, with what waits to reach it on top. */
export interface Records {
  activities: Readonly<Record<string, ActivityValue>>;
  readings: Readonly<Record<string, ReadingValue>>;
  problems: Readonly<Record<string, ProblemValue>>;
  details: readonly Shown[];
  texts: readonly Text[];
  unplaced: readonly Unplaced[];
  /** When each activity and each problem was begun again for the last time. What was done before belongs to another time. */
  restarts: Readonly<Record<string, number>>;
}

export const nothingRecorded: Records = { activities: {}, readings: {}, problems: {}, details: [], texts: [], unplaced: [], restarts: {} };

/** What it is about, to know when two changes speak of the same thing. */
export function subjectOf(fact: Fact): string {
  switch (fact.field) {
    case "writing": return `writing ${fact.writing}`;
    case "session": return `session ${nameOfDetail(fact)}`;
    case "succession": return `succession ${fact.reference} ${fact.successor}`;
    default: return `${fact.field} ${fact.reference}`;
  }
}

/** Of a session there is one value of each detail, and one for each hint. */
export function nameOfDetail(detail: Pick<Extract<Fact, { field: "session" }>, "detail" | "reference" | "value">): string {
  const name = `${detail.detail} ${detail.reference}`;
  return detail.detail === "hint" && detail.value !== null && "hint" in detail.value ? `${name} ${detail.value.hint}` : name;
}

/** Whether it says how something is as a whole. Each of those is a fact of its own: beginning again must not disappear under the next one. */
export function isState(fact: Fact): fact is Extract<Fact, { field: "activity" | "problem" }> {
  return fact.field === "activity" || fact.field === "problem";
}

/** That something was opened is not a mark that can be older or newer than another: it is a fact, and what counts is its first time. */
export function isOpening(detail: Detail): boolean {
  return detail === "answer" || detail === "hint";
}

export function detailOf<Name extends Detail>({ details }: Records, detail: Name, reference: string): Extract<Shown, { detail: Name }> | undefined {
  return details.find((each): each is Extract<Shown, { detail: Name }> => each.detail === detail && each.reference === reference);
}

/** The text with that identifier, wherever it is shown. */
export function textOf({ texts, unplaced }: Records, writing: string): Text | Unplaced | undefined {
  return texts.find((text) => text.writing === writing) ?? unplaced.find((text) => text.writing === writing);
}

export function valueOf(records: Records, fact: Fact): Fact["value"] {
  switch (fact.field) {
    case "activity": return records.activities[fact.reference] ?? null;
    case "reading": return records.readings[fact.reference] ?? null;
    case "problem": return records.problems[fact.reference] ?? null;
    case "session": return records.details.find((each) => nameOfDetail(each) === nameOfDetail(fact))?.value ?? null;
    case "writing": return textOf(records, fact.writing)?.value ?? null;
    case "succession": return null;
  }
}

/** `occurredAt` is when the person did it, and `changeId` which change it is. */
export function apply(records: Records, { fact, occurredAt: at, utcOffset = null, changeId }: { fact: Fact; occurredAt: number; utcOffset?: number | null; changeId: string }): Records {
  switch (fact.field) {
    case "activity": {
      const activities = withValue(records.activities, fact.reference, fact.value);
      return fact.value?.status === "pending" ? { ...records, activities, restarts: { ...records.restarts, [fact.reference]: at } } : { ...records, activities };
    }
    case "reading": return { ...records, readings: withValue(records.readings, fact.reference, fact.value) };
    case "problem": {
      const problems = withValue(records.problems, fact.reference, fact.value);
      return fact.value?.status === "pending" ? { ...records, problems, restarts: { ...records.restarts, [fact.reference]: at } } : { ...records, problems };
    }
    case "session": {
      const others = records.details.filter((each) => nameOfDetail(each) !== nameOfDetail(fact));
      return { ...records, details: fact.value === null ? others : [...others, { ...fact, at, utcOffset }] };
    }
    case "writing": {
      const { writing, reference, value } = fact;
      if (textOf(records, writing) === undefined) {
        return value === null ? records : { ...records, texts: [...records.texts, { writing, reference, shownAt: reference, value, at, utcOffset, changeId, askedAs: [] }] };
      }
      // It can be in several places: moved to one of the questions that took the place of its own, and still waiting for the other.
      const updated = <Each extends Text | Unplaced>(all: readonly Each[]): Each[] =>
        all.flatMap((text) => (text.writing !== writing ? [text] : value === null ? [] : [{ ...text, value, at, utcOffset, changeId }]));
      return { ...records, texts: updated(records.texts), unplaced: updated(records.unplaced) };
    }
    case "succession": {
      const { reference, successor, value } = fact;
      const about = records.unplaced.filter((text) => text.reference === reference);
      const moved = value.decision === "accepted" && successor !== null ? about.map(({ owners: _owners, title: _title, successors: _successors, canDecide: _canDecide, ...text }): Text => ({ ...text, shownAt: successor })) : [];
      return { ...records, unplaced: records.unplaced.filter((text) => !about.includes(text)), texts: [...records.texts, ...moved] };
    }
  }
}

/** What one had in view and is not in a study that took its place, or is there with another value. */
export function missingFrom(study: Records, before: Records): Seen[] {
  const facts: Seen[] = [
    ...Object.entries(before.activities).map(([reference, value]): Seen => ({ fact: { field: "activity", reference, value }, at: 0, utcOffset: null })),
    ...Object.entries(before.readings).map(([reference, value]): Seen => ({ fact: { field: "reading", reference, value }, at: 0, utcOffset: null })),
    ...Object.entries(before.problems).map(([reference, value]): Seen => ({ fact: { field: "problem", reference, value }, at: 0, utcOffset: null })),
    ...before.details.map(({ at, utcOffset, ...fact }): Seen => ({ fact, at, utcOffset })),
    ...[...before.texts, ...before.unplaced].map(({ reference, writing, value, at, utcOffset }): Seen => ({ fact: { field: "writing", reference, writing, value }, at, utcOffset })),
  ];
  return facts.filter(({ fact }) => !isSame(valueOf(study, fact), fact.value));
}

/** Something that was in view, and when it was done. */
export interface Seen extends Moment { fact: Fact }

/** Whether two values say the same, whatever the order of their fields. */
export function isSame(one: unknown, other: unknown): boolean {
  if (typeof one !== "object" || typeof other !== "object" || one === null || other === null) return one === other;
  const [a, b] = [new Map(Object.entries(one)), new Map(Object.entries(other))];
  return a.size === b.size && [...a].every(([name, value]) => b.has(name) && isSame(value, b.get(name)));
}

function withValue<Value>(record: Readonly<Record<string, Value>>, name: string, value: Value | null): Readonly<Record<string, Value>> {
  if (value !== null) return { ...record, [name]: value };
  const { [name]: _gone, ...others } = record;
  return others;
}
