<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:26@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0026: Write the five session details out in each schema list instead of generating the lists

## Status

- Status: adopted
- Revision: 1

## Context

A session detail appears in five discriminated unions: the current state, the request, the journal entry and two answers. Adding a detail means editing each of them, plus the words of the export.

## Decision

sessionState, changeRequest and journalEntry in study-state.ts, and studyAnswer and suggestionsAnswer in protocol.ts, each list the five session details explicitly. They share the subject fragments (act, sessionPlace, outcome, recall, practice) and the value schemas.

## Rationale

What defines a detail (its name, the kind of reference it is about and its value schema) has one owner, and only the envelopes repeat. The explicit tuples keep the exact inferred types of the discriminated unions without casts, and match how the states and texts are already written in the same files. The guide says what to edit for a new detail, and the export switch and sessionDetails follow from sessionState.

## Consequences

A new detail needs an entry in each union. If one is missed in protocol.ts, the compiler does not report it: the answer fails to parse when that detail is first shown.

## Alternatives considered

- **In study-state.ts, replace the explicit lists with one table of details and a generic helper that maps it to the members of each union, and use that helper in protocol.ts for studyAnswer and suggestionsAnswer.**: Mapping a tuple of Zod object schemas loses the exact tuple type unless it is cast or uses elaborate mapped types. That is more machinery than five short, stable lines per list justify.

## Evidence

- [supports] Personal Harness architect review: What defines a detail (its name, the kind of reference it is about and its value schema) has one owner, and only the envelopes repeat. The explicit tuples keep the exact inferred types of the discriminated unions without casts, and match how the states and texts are already written in the same files. The guide says what to edit for a new detail, and the export switch and sessionDetails follow from sessionState.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:8@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:10@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1bevxj-5g-c08s
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1bevxj-5g-c08s
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
