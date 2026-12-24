<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:5@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0005: Keep personal-store.ts as one file of 327 lines

## Status

- Status: adopted
- Revision: 1

## Context

The file holds the PersonalStore class, its result types, its row schemas and the functions that decode rows. The table definitions are already in personal-schema.ts, the value schemas in study-state.ts and the SQLite access in storage.ts.

## Decision

packages/server/src/personal-store.ts stays as one module although it is slightly over the guideline of about 300 lines.

## Rationale

Everything in it changes for one reason: how the journal and the current state are stored and read. Its methods are short, and the row schemas and decoders are private details of its queries.

## Consequences

Readers find the whole persistence of the personal state in one place. The file should be split if it gains another responsibility, such as backup, restore, export or synchronization.

## Alternatives considered

- **Move stateRow, changeRow, sourcedRow, subjectOf, decodeState and toEntry to a new packages/server/src/personal-rows.ts and import them from personal-store.ts.**: The rows and the queries that select them always change together, so the split would only add exports and imports for private details.

## Evidence

- [supports] Personal Harness architect review: Everything in it changes for one reason: how the journal and the current state are stored and read. Its methods are short, and the row schemas and decoders are private details of its queries.

## Policies

No policy applies: No active policy sets a file size; the guideline comes from the oversized-file signal, which allows keeping a cohesive file with a reason.

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my0u8s4i-1u-vrbj
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my0u8s4i-1u-vrbj
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
