<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:85@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0085: Keep the E20 text, the destinations and branches document and the related map documents as they are while the new reading plans carry the choice and order of readings

## Status

- Status: adopted
- Revision: 1

## Context

Decision 80 settles this only for E17 to E19. The fifteen new plans replace most of the books of the map with free texts and change some prerequisites: D5 no longer needs D3 or D2, and R4 is entered phase by phase. The map and the plans therefore name different books and requirements for the same unit, which touches the signal duplicated-knowledge.

## Decision

The reading plans of stage 20, of destinations D1 to D7 and of branches R1 to R7 hold the detailed choice and order of readings. The E20 text in stages/16-20.md, stages/destinations-and-branches.md, and the related entries in the curriculum's README.md, decisions.md, bibliography.md, coverage.md, open-questions.md and current-readings.md stay as they are for now. The differences stay listed in 20-reading-plan-notes.md, destinations-notes.md and branches-notes.md.

## Rationale

It is the same bounded, temporary duplication that decisions 57, 58, 66, 78 and 80 accept. Each of the three notes lists what would change in the other documents. The plans say that nobody reviewed them, and they name risks still to be checked with the texts open, such as Weigand 6 without its chapters 2 to 4, De Wit 3.1 and Steck 5.8.6 to 5.8.8, so rewriting the map now could mean rewriting it twice.

## Consequences

Until the map is updated, E20 and the entries of the destinations and branches name books and prerequisites that the plans say are not needed, so the student has to be led to the plans directly. Whoever edits the map, or writes these units in content/, has to start from the lists of changes in the three notes. With the trunk, the destinations and the branches all planned, no later plan remains to wait for before that update.

## Alternatives considered

- **Rewrite now the E20 table and text in docs/curriculum/physics-mathematics/stages/16-20.md and the entries of D1 to D7 and R1 to R7 in stages/destinations-and-branches.md with the phases, books and prerequisites of the plans, and update README.md, decisions.md (13), bibliography.md, coverage.md, open-questions.md and current-readings.md to match.**: It would change the map of the last stage and of fourteen optional units in a commit that only adds reading documents, before the plans are reviewed and before their named risks are checked with the texts open.

## Evidence

- [supports] Personal Harness architect review: It is the same bounded, temporary duplication that decisions 57, 58, 66, 78 and 80 accept. Each of the three notes lists what would change in the other documents. The plans say that nobody reviewed them, and they name risks still to be checked with the texts open, such as Weigand 6 without its chapters 2 to 4, De Wit 3.1 and Steck 5.8.6 to 5.8.8, so rewriting the map now could mean rewriting it twice.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 2
- Derived level: 2
- Factors: impact medium, reversibility low, uncertainty low, scope low
- Retroactive: no
- Decided by: agent review-architect-my2q1zr5-7p-dmro
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my2q1zr5-7p-dmro
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
