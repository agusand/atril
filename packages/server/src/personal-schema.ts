/** Marks the file as this kind of database. It is "SPER" in ASCII. */
export const APPLICATION_ID = 0x53504552;

/** Number n takes the database from version n - 1 to n. Never edit one that was released: add another. */
export const MIGRATIONS: readonly string[] = [`
  -- Journal: every change, never edited or deleted. Values are JSON, or NULL when nothing was recorded.
  CREATE TABLE change (
    seq INTEGER PRIMARY KEY,
    change_id TEXT NOT NULL UNIQUE,
    device_id TEXT NOT NULL,
    occurred_at INTEGER NOT NULL, -- when the learner made it: UTC, in milliseconds since 1970
    received_at INTEGER NOT NULL, -- when this service stored it
    content_fingerprint TEXT, -- the content that the client was showing, or NULL when it did not say
    undoes INTEGER REFERENCES change (seq),
    field TEXT NOT NULL,
    reference TEXT NOT NULL,
    successor TEXT NOT NULL, -- empty except in decisions about a successor
    old_value TEXT,
    new_value TEXT,
    -- The change that set each value: itself for a new value, an earlier one for a value that an undo brought back.
    old_source INTEGER REFERENCES change (seq),
    new_source INTEGER REFERENCES change (seq),
    -- JSON list: the old identifiers with something recorded that led to this one in the content that the learner had in view.
    settles TEXT NOT NULL
  ) STRICT;
  CREATE INDEX change_by_reference ON change (reference, seq);
  -- The result of the journal: the last value of each thing, if it has one.
  CREATE TABLE current_state (
    field TEXT NOT NULL,
    reference TEXT NOT NULL,
    successor TEXT NOT NULL,
    value TEXT NOT NULL,
    source INTEGER NOT NULL REFERENCES change (seq),
    PRIMARY KEY (field, reference, successor)
  ) STRICT, WITHOUT ROWID;
`];
