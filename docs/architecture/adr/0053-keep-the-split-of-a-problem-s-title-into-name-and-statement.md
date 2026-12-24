<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:53@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0053: Keep the split of a problem's title into name and statement in both journal-rows.ts and export.ts

## Status

- Status: adopted
- Revision: 1

## Context

A problem is stored as one text (name, blank line, statement), so that the digests of the journal cover its words without a migration. Two places read that layout: nameIn for the name and export.ts for the statement.

## Decision

titles.ts joins the name and the statement of a problem into one title. nameIn in journal-rows.ts takes its first line, and writings in export.ts takes the rest itself.

## Rationale

The statement has only one reader, the layout is documented in titles.ts and nameIn, and problem.test.ts pins both halves through the export and the history. A helper would have a single use site today.

## Consequences

If the layout of the title changes, titles.ts, nameIn and the statement line of export.ts must change together, and the tests of the export fail if one is forgotten. A second reader of the statement is the moment to extract it.

## Alternatives considered

- **Add `statementIn(titles, reference)` next to nameIn in packages/server/src/journal-rows.ts, returning what follows the first line of the title of an `exercise:`, and call it in writings of packages/server/src/export.ts instead of the inline split.**: It would be an abstraction with one use site, for a rule of one line that tests already pin.

## Evidence

- [supports] Personal Harness architect review: The statement has only one reader, the layout is documented in titles.ts and nameIn, and problem.test.ts pins both halves through the export and the history. A helper would have a single use site today.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1wnnxg-44-8b8a
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1wnnxg-44-8b8a
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
