import { createHash } from "node:crypto";
import { z } from "zod";
import { StorageError, type Database, type Row } from "./storage.ts";
import type { Title } from "./study-state.ts";

// SQLite does not notice when some letters of a text change on the disk. Each change of the journal therefore has a digest
// of itself and of the digest before it: any difference in the past shows in the first place where it is, and the last digest
// stands for the whole history. A migration that rewrites changes has to write their digests again.

const COLUMNS = [
  "seq", "change_id", "device_id", "occurred_at", "utc_offset", "received_at", "content_fingerprint", "undoes", "field", "reference", "item", "based_on",
  "apart_from", "old_value", "new_value", "old_source", "new_source", "settles", "titles", "knows_titles",
] as const;
type Column = (typeof COLUMNS)[number];

const CHANGES_AT_ONCE = 5000;
const titlesSchema = z.array(z.string());
const titleRow = z.object({ reference: z.string(), title: z.string(), digest: z.string() });

/** What `current_state` must have according to the journal, and what it has. */
const STATE_DIFFERENCES = `
  WITH expected AS (
    SELECT field, reference, item, new_value, new_source FROM change
    WHERE seq IN (SELECT max(seq) FROM change GROUP BY field, reference, item) AND new_source IS NOT NULL
  ), found AS (SELECT field, reference, item, value, source FROM current_state)
  SELECT * FROM (SELECT * FROM expected EXCEPT SELECT * FROM found) UNION ALL SELECT * FROM (SELECT * FROM found EXCEPT SELECT * FROM expected) LIMIT 1
`;

/** `previous` is the digest of the change before it, or empty text for the first one. */
export function digestOfChange(previous: string, change: Readonly<Record<Column, unknown>>): string {
  return digest([previous, ...COLUMNS.map((column) => change[column])]);
}

export function digestOfTitle({ reference, title }: Title): string {
  return digest([reference, title]);
}

/** Reads everything that was recorded and fails if something is not as it was written. */
export function checkContents(database: Database): void {
  const damaged = (what: string): never => database.failAsDamaged(what);
  try {
    let previous = "";
    let last = 0;
    const named = new Set<string>();
    // By pages, so that others can write meanwhile: what was already read does not change.
    for (let page = changesAfter(database, 0); page.length > 0; page = changesAfter(database, last)) {
      for (const change of page) {
        const expected = digestOfChange(previous, pick(change));
        if (change["seq"] !== last + 1 || change["digest"] !== expected) damaged(`The change ${last + 1} is not as it was written.`);
        for (const title of titlesSchema.parse(JSON.parse(String(change["titles"])))) named.add(title);
        previous = expected;
        last += 1;
      }
    }
    if (database.first(() => true, STATE_DIFFERENCES)) damaged("What is shown is not what the history says.");
    const titles = database.all((row) => titleRow.parse(row), "SELECT reference, title, digest FROM title");
    // They are read after the changes, which are never stored before their titles.
    for (const { digest: found } of titles) named.delete(found);
    if (named.size > 0) damaged("Some titles that the history names are gone.");
    if (titles.some(({ digest: found, ...title }) => digestOfTitle(title) !== found)) damaged("A title is not as it was written.");
  } catch (error) {
    if (error instanceof StorageError) throw error;
    // A number too large to read, for example.
    damaged("Something in it cannot be read.");
  }
}

function changesAfter(database: Database, seq: number): Row[] {
  return database.all((row) => row, "SELECT * FROM change WHERE seq > ? ORDER BY seq LIMIT ?", seq, CHANGES_AT_ONCE);
}

function pick(row: Row): Record<Column, unknown> {
  const { seq, change_id, device_id, occurred_at, utc_offset, received_at, content_fingerprint, undoes, field, reference, item } = row;
  const { based_on, apart_from, old_value, new_value, old_source, new_source, settles, titles, knows_titles } = row;
  return {
    seq, change_id, device_id, occurred_at, utc_offset, received_at, content_fingerprint, undoes, field, reference, item, based_on, apart_from, old_value,
    new_value, old_source, new_source, settles, titles, knows_titles,
  };
}

function digest(parts: readonly unknown[]): string {
  return createHash("sha256").update(JSON.stringify(parts)).digest("hex");
}
