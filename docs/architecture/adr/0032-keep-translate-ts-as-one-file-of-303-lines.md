<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:32@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0032: Keep translate.ts as one file of 303 lines

## Status

- Status: adopted
- Revision: 1

## Context

The new file has 303 lines, about the size at which the oversized-file signal asks for a look. `factsOf` has about 60 lines, most of them one switch over the session events.

## Decision

packages/web/src/saving/translate.ts stays as one module with both directions of the translation: from the records to a session (`sessionFrom`) and from an event to the facts to record (`factsOf`), with the private helpers for places, texts and reading that they use.

## Rationale

The file has one reason to change: how the state of a session corresponds to what the study records. The two directions must agree, and they share `referenceOf`, `slotOf`, `textsOf`, `goingOn`, `isAskedIn` and the pair `whereIs`/`placeIn`. All of it is pure functions, without input or output. The switch has one short case for each event, at a single level.

## Consequences

A change in what is recorded for an event is made and read in one file. If the file grows with another responsibility, or the reading progress gets more rules, `readingFacts` and the helpers of places are the first piece to take out.

## Alternatives considered

- **Move `whereIs`, `placeIn`, `leafOf` and `readingFacts` from packages/web/src/saving/translate.ts to a new packages/web/src/saving/places.ts, and `referenceOf`, `askedIn` and `isAskedIn` to a third module that both import.**: The helpers of places need the same small functions as the rest, so the split needs a third module to avoid a cycle. It would separate the two directions that have to change together, only to go below a number of lines.

## Evidence

- [supports] Personal Harness architect review: The file has one reason to change: how the state of a session corresponds to what the study records. The two directions must agree, and they share `referenceOf`, `slotOf`, `textsOf`, `goingOn`, `isAskedIn` and the pair `whereIs`/`placeIn`. All of it is pure functions, without input or output. The switch has one short case for each event, at a single level.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1eoqav-5-80kh
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1eoqav-5-80kh
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
