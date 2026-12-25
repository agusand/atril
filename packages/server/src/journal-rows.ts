import { z } from "zod";
import { ownerOf } from "academic-content";
import { journalEntry, type JournalEntry, type Title } from "./study-state.ts";

// Turns the rows of the journal into what they say.

/** What identifies a row of the current state. */
export interface Key {
  field: string;
  reference: string;
  item: string;
}

export const changeRow = z.object({
  seq: z.int(), change_id: z.string(), device_id: z.string(), occurred_at: z.int(), utc_offset: z.int().nullable(), received_at: z.int(), content_fingerprint: z.string().nullable(), undone_id: z.string().nullable(),
  field: z.string(), reference: z.string(), item: z.string(),
  based_on: z.string().nullable(), apart_from: z.string().nullable(), old_value: z.string().nullable(), new_value: z.string().nullable(),
  old_source: z.int().nullable(), new_source: z.int().nullable(), knows_titles: z.int(), titled: z.string(),
});
export type ChangeRow = z.infer<typeof changeRow>;

/** The titles of a change, in JSON. */
export const TITLED = `(
  SELECT json_group_array(json_object('reference', title.reference, 'title', title.title))
  FROM json_each(change.titles) AS named JOIN title ON title.digest = named.value
) AS titled`;

export const CHANGES = `SELECT change.*, undone.change_id AS undone_id, ${TITLED} FROM change LEFT JOIN change AS undone ON undone.seq = change.undoes`;

const titlesSchema = z.array(z.strictObject({ reference: z.string(), title: z.string() }));
export function titlesFrom(titled: string): Title[] {
  return titlesSchema.parse(JSON.parse(titled));
}

/** What asks a prompt or a question. Undefined for anything else. */
export function askerOf(reference: string): string | undefined {
  return /^(?:prompt|question):/.test(reference) ? ownerOf(reference)?.owner : undefined;
}

/** Whether it is something with words that are answered: a prompt, a question or a problem. */
export function isAsked(reference: string): boolean {
  return /^(?:prompt|question|exercise):/.test(reference);
}

/** What something was called, so that it can be read on its own. Of a problem, only its name, which is the first line. */
export function nameIn(titles: readonly Title[], reference: string): string | undefined {
  const called = (one: string | undefined) => titles.find((title) => title.reference === one)?.title;
  const [own, asker] = [called(reference), called(askerOf(reference))];
  if (reference.startsWith("exercise:")) return own?.split("\n", 1)[0];
  return own === undefined || asker === undefined ? own : `${asker}: ${own}`;
}

export function subjectOf({ field, reference, item }: Key): object {
  if (field === "succession") return { field, reference, successor: item === "" ? null : item };
  if (field === "session") return { field, reference, detail: item };
  if (field === "conversation") {
    const [conversation, message = null] = item.split("/");
    return { field, reference, conversation, message };
  }
  return field === "writing" ? { field, reference, writing: item } : { field, reference };
}

export function toEntry(row: ChangeRow): JournalEntry {
  const value = (text: string | null): unknown => (text === null ? null : JSON.parse(text));
  return journalEntry.parse({
    seq: row.seq, changeId: row.change_id, deviceId: row.device_id, occurredAt: row.occurred_at, receivedAt: row.received_at,
    contentFingerprint: row.content_fingerprint, utcOffset: row.utc_offset,
    title: nameIn(titlesFrom(row.titled), row.reference) ?? null, isTitleSure: row.knows_titles === 1, undoes: row.undone_id, ...subjectOf(row),
    ...(row.field === "writing" ? { basedOn: row.based_on, apartFrom: row.apart_from } : row.field === "conversation" ? { basedOn: row.based_on } : {}),
    oldValue: value(row.old_value), newValue: value(row.new_value),
  });
}
