<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:70@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0070: Keep translate.ts whole with the notes of a phase as a third kind of subject

## Status

- Status: adopted
- Revision: 1

## Context

Decision 65 says that a third kind of subject, or another rule about how far one read, is the moment to take out readingFacts, chaptersTakenBack, whereIs, placeIn and leafOf. This change adds PhaseNotes as a third kind, and `reopen` now uses chaptersTakenBack.

## Decision

packages/web/src/saving/translate.ts stays as one module of about 360 lines, now also with the notes and with the phase as a third kind of subject.

## Rationale

The third kind has no reading and no state: factsOf answers for it before any rule of the reading, so it adds nothing to the pieces that decision 65 wanted out. `reopen` reuses a rule that was there. The file keeps one reason to change, and test/notes.test.ts pins the notes with the real service.

## Consequences

Both directions of the translation are still read in one place. A new rule about how far one read, or a kind of subject that has a reading of its own, is the moment to do the extraction.

## Alternatives considered

- **Create packages/web/src/saving/reading-facts.ts with readingFacts, chaptersTakenBack, whereIs, placeIn and leafOf, and import them in translate.ts.**: whereIs and placeIn also serve the doubts, the texts and the place of the session, so the new module would import back from translate.ts or take more helpers with it, and nothing in this change makes those rules harder to follow.

## Evidence

- [supports] Personal Harness architect review: The third kind has no reading and no state: factsOf answers for it before any rule of the reading, so it adds nothing to the pieces that decision 65 wanted out. `reopen` reuses a rule that was there. The file keeps one reason to change, and test/notes.test.ts pins the notes with the real service.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my218ca3-5o-5sb0
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my218ca3-5o-5sb0
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
