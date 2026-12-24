<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:58@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0058: Keep the E06 table of 06-10.md and the related map documents as they are while the stage 6 reading plan carries the choice and order of readings

## Status

- Status: adopted
- Revision: 1

## Context

Decisions 55, 56 and 57 settle this only for E01 to E05. The stage 6 plan replaces Shankar, Kardar 6 and 7 and Norsen with Zwiebach's course notes, Littlejohn, Tong, Kardar's course notes, Sears–Salinger and the Stanford encyclopedia, and changes the order of the stage. The web build reads the stages and their readings from docs/curriculum (decision 52).

## Decision

The reading plan of stage 6 holds the detailed order and choice of readings. The 'Recorrido principal' table and the text of E06 in stages/06-10.md, the entries on Shankar, Kardar and Norsen in the curriculum's decisions.md, bibliography.md, coverage.md and open-questions.md, and the line of stages/05-reading-plan.md that says stage 6 reads Kardar's chapters, stay as they are for now. The differences stay listed in the notes of the plan.

## Rationale

It is the same bounded, temporary duplication that decision 57 accepts for E05. Every difference is written in 'Con qué libros se lee', 'Dónde el plan se aparta de E06' and 'Qué cambiaría en E06' of the notes. The plan still rests on unconfirmed facts, such as whether the owned Halliday volume includes modern physics, and the closing of Shankar 18 to 20 is left to the stage 8 plan, so rewriting the map now could mean rewriting it twice.

## Consequences

Until the table or content/ is updated, the route screen names for E06 books that the plan says are not needed. E08 and E10 still state Shankar as a prerequisite. The stage 5 plan still recommends buying Kardar partly because stage 6 reads its chapters, which is no longer what stage 6 asks. Whoever edits any of these has to start from the list in the notes.

## Alternatives considered

- **Rewrite now the E06 'Recorrido principal' table and text in docs/curriculum/physics-mathematics/stages/06-10.md with the fifteen phases and their books, update decisions 5 and 9 of decisions.md, bibliography.md, coverage.md and open-questions.md to match, and correct the sentence on Kardar in stages/05-reading-plan.md.**: It would change what the route screen shows, and data the build reads, in a commit that only adds reading documents. It would also do so before the owned editions are confirmed and before the stage 8 plan decides the place of Shankar 18 to 20.

## Evidence

- [supports] Personal Harness architect review: It is the same bounded, temporary duplication that decision 57 accepts for E05. Every difference is written in 'Con qué libros se lee', 'Dónde el plan se aparta de E06' and 'Qué cambiaría en E06' of the notes. The plan still rests on unconfirmed facts, such as whether the owned Halliday volume includes modern physics, and the closing of Shankar 18 to 20 is left to the stage 8 plan, so rewriting the map now could mean rewriting it twice.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 2
- Derived level: 2
- Factors: impact medium, reversibility low, uncertainty low, scope low
- Retroactive: no
- Decided by: agent review-architect-my1yfmub-4v-v74l
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1yfmub-4v-v74l
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
