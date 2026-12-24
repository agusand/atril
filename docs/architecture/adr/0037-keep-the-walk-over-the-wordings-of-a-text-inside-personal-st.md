<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:37@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0037: Keep the walk over the wordings of a text inside personal-store.ts

## Status

- Status: adopted
- Revision: 1

## Context

The commit adds to PersonalStore the queries that say what each question was called when a text was written. Decisions architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:5 and architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:27 keep the file whole while its only responsibility is the journal and the current state.

## Decision

WORDINGS, wordingsOf, lastTitles and titlesBy stay in packages/server/src/personal-store.ts, although the file is well past the size that decision 5 described.

## Rationale

The new queries read only the journal and its titles, and follow the same based_on and new_source links that this class writes. The rules that depend on the content went to admission.ts and content-store.ts, and the reading of rows to journal-rows.ts. The file still has one reason to change.

## Consequences

What is known about the links between changes stays in one place. The file keeps growing, and should be split if it takes on a responsibility outside the journal, as decision 27 says.

## Alternatives considered

- **Move WORDINGS, wordingRow and wordingsOf to a new packages/server/src/wordings.ts that receives the private `#all` of the store as a function.**: It would expose the private reading of the store for a single method, and separate the walk over the versions of a text from the code that writes the links it follows.

## Evidence

- [supports] Personal Harness architect review: The new queries read only the journal and its titles, and follow the same based_on and new_source links that this class writes. The rules that depend on the content went to admission.ts and content-store.ts, and the reading of rows to journal-rows.ts. The file still has one reason to change.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:10@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1k2q4y-1e-loe2
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1k2q4y-1e-loe2
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
