<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:65@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0065: Keep translate.ts as one file now that it also records marks, hints and problems

## Status

- Status: adopted
- Revision: 1

## Context

Decision 32 kept the file whole at 303 lines. It said that if the reading progress got more rules, readingFacts and the helpers of places would be the first piece to take out. This change adds two rules about reading progress: the 'mark' case of factsOf and chaptersTakenBack. It also adds the problem as a second subject.

## Decision

packages/web/src/saving/translate.ts stays as one module of about 340 lines. It now also translates the state of a problem, its hints, and the marks of a reading, including the chapters that a mark of read records and that chaptersTakenBack takes back.

## Rationale

The file still has one reason to change: how what is on the screen corresponds to what the study records. The two new reading rules are a few lines each, and they depend on the event and on the state before it, which factsOf already has. The problem goes through the same functions as a session because both are a Subject, so it adds no parallel branch beyond stateFact and start-again. Everything is still pure functions, and problem.test.ts pins the new rules with the real service.

## Consequences

Both directions of the translation are still read in one place. The file is past the size at which this project takes a look. The next rule about how far one read, or a third kind of subject, is the moment to take out readingFacts, chaptersTakenBack, whereIs, placeIn and leafOf together.

## Alternatives considered

- **Create packages/web/src/saving/reading-facts.ts with readingFacts, chaptersTakenBack, the chapters part of the 'mark' case, whereIs, placeIn and leafOf, and import them in translate.ts.**: whereIs and placeIn are also used by the doubts, the texts and the place of the session, and they need isAskedIn, so the new module would either import back from translate.ts or take more helpers with it. That is a wider move than two short rules justify today.

## Evidence

- [supports] Personal Harness architect review: The file still has one reason to change: how what is on the screen corresponds to what the study records. The two new reading rules are a few lines each, and they depend on the event and on the state before it, which factsOf already has. The problem goes through the same functions as a session because both are a Subject, so it adds no parallel branch beyond stateFact and start-again. Everything is still pure functions, and problem.test.ts pins the new rules with the real service.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1z5ujw-57-uxbn
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1z5ujw-57-uxbn
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
