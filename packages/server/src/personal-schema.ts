/** Marks the file as this kind of database. It is "SPER" in ASCII. */
export const APPLICATION_ID = 0x53504552;

/** Number n takes the database from version n - 1 to n. Never edit one that was released: add another. */
export const MIGRATIONS: readonly string[] = [`
  -- Journal: every change, never edited or deleted. Values are JSON, or NULL when nothing was recorded or it was deleted.
  CREATE TABLE change (
    seq INTEGER PRIMARY KEY,
    change_id TEXT NOT NULL UNIQUE,
    device_id TEXT NOT NULL,
    occurred_at INTEGER NOT NULL, -- when the learner made it: UTC, in milliseconds since 1970
    utc_offset INTEGER, -- minutes that the clock of the learner was ahead of UTC, or NULL when the client did not say
    received_at INTEGER NOT NULL, -- when this service stored it
    content_fingerprint TEXT, -- the content that the client was showing, or NULL when it did not say
    undoes INTEGER REFERENCES change (seq),
    field TEXT NOT NULL,
    reference TEXT NOT NULL,
    item TEXT NOT NULL, -- the successor in a decision, the identifier in a text, the detail in a session, and empty in the rest
    based_on TEXT, -- in a text, the change that left it as the learner had it in view, which may not be here; NULL for a new one
    apart_from TEXT, -- in a text, the one that the client named, when this change was kept in another version of it
    old_value TEXT,
    new_value TEXT,
    -- The change that set each value: itself for a new value, an earlier one for a value that an undo brought back.
    old_source INTEGER REFERENCES change (seq),
    new_source INTEGER REFERENCES change (seq),
    -- JSON list: the old identifiers with something recorded that led to this one in the content that the learner had in view.
    settles TEXT NOT NULL,
    -- JSON list: the digests, in the table of titles, of what each thing it speaks of was called, and of the activity or evaluation that asks it.
    titles TEXT NOT NULL,
    knows_titles INTEGER NOT NULL, -- 1 when they are those of the content that the learner had in view, 0 when it is not known
    digest TEXT NOT NULL -- of this change and of the digest before it, in hexadecimal: see journal-digest.ts
  ) STRICT;
  CREATE INDEX change_by_reference ON change (reference, seq);
  CREATE INDEX change_by_writing ON change (item) WHERE field = 'writing';
  -- The result of the journal: the last value of each thing, if it has one.
  CREATE TABLE current_state (
    field TEXT NOT NULL,
    reference TEXT NOT NULL,
    item TEXT NOT NULL,
    value TEXT, -- NULL when the learner deleted it or took it away
    source INTEGER NOT NULL REFERENCES change (seq),
    PRIMARY KEY (field, reference, item)
  ) STRICT, WITHOUT ROWID;
  -- Everything that each identifier was called when something was recorded about it, to read all this without the content. A question is
  -- called what it asks. Rows are never edited or deleted, and each one is named by its digest.
  CREATE TABLE title (digest TEXT PRIMARY KEY, reference TEXT NOT NULL, title TEXT NOT NULL) STRICT, WITHOUT ROWID;
  CREATE INDEX title_by_reference ON title (reference);
`];
