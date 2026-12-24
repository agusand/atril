<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:12@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0012: Keep the read of the last journal row in both the writer and the backup module

## Status

- Status: adopted
- Revision: 1

## Context

Both modules run SELECT seq, digest FROM change ORDER BY seq DESC LIMIT 1 with an equal two-field Zod schema. The rule that matters, how a digest is computed, has a single owner in journal-digest.ts.

## Decision

personal-store.ts (#append, lastRow) and backup.ts (endOf, endRow) each keep their own one-line query for the seq and digest of the last change.

## Rationale

What is repeated is a trivial read by primary key, not the digest rule. The two uses have different purposes: one continues the chain inside the write transaction, and the other identifies the end of a copy. If the table changes, both queries fail visibly in the existing tests.

## Consequences

A change to the names of these columns edits two queries. If a third module needs the end of the journal, the read should move to journal-digest.ts.

## Alternatives considered

- **Export endOf and its schema from packages/server/src/journal-digest.ts, and use it in backup.ts and in PersonalStore.#append instead of lastRow and its query.**: It would remove one line of SQL and one schema, with no rule at risk of diverging in silence, so the gain does not justify changing the write path.

## Evidence

- [supports] Personal Harness architect review: What is repeated is a trivial read by primary key, not the digest rule. The two uses have different purposes: one continues the chain inside the write transaction, and the other identifies the end of a copy. If the table changes, both queries fail visibly in the existing tests.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my11nsyj-30-89kg
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my11nsyj-30-89kg
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
