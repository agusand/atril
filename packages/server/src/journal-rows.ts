import { z } from "zod";
import { journalEntry, type JournalEntry } from "./study-state.ts";

// Turns the rows of the journal into what they say.

/** What identifies a row of the current state. */
export interface Key {
  field: string;
  reference: string;
  item: string;
}

export const changeRow = z.object({
  seq: z.int(), change_id: z.string(), device_id: z.string(), occurred_at: z.int(), received_at: z.int(), content_fingerprint: z.string().nullable(), undone_id: z.string().nullable(),
  field: z.string(), reference: z.string(), item: z.string(),
  based_on: z.string().nullable(), apart_from: z.string().nullable(), old_value: z.string().nullable(), new_value: z.string().nullable(),
  old_source: z.int().nullable(), new_source: z.int().nullable(),
});
export type ChangeRow = z.infer<typeof changeRow>;

export const CHANGES = "SELECT change.*, undone.change_id AS undone_id FROM change LEFT JOIN change AS undone ON undone.seq = change.undoes";

export function subjectOf({ field, reference, item }: Key): object {
  if (field === "succession") return { field, reference, successor: item === "" ? null : item };
  if (field === "session") return { field, reference, detail: item };
  return field === "writing" ? { field, reference, writing: item } : { field, reference };
}

export function toEntry(row: ChangeRow): JournalEntry {
  const value = (text: string | null): unknown => (text === null ? null : JSON.parse(text));
  return journalEntry.parse({
    seq: row.seq, changeId: row.change_id, deviceId: row.device_id, occurredAt: row.occurred_at, receivedAt: row.received_at,
    contentFingerprint: row.content_fingerprint, undoes: row.undone_id, ...subjectOf(row),
    ...(row.field === "writing" ? { basedOn: row.based_on, apartFrom: row.apart_from } : {}), oldValue: value(row.old_value), newValue: value(row.new_value),
  });
}
