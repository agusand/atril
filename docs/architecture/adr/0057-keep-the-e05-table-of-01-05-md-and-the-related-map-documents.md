<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:57@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0057: Keep the E05 table of 01-05.md and the related map documents as they are while the stage 5 reading plan carries the choice and order of readings

## Status

- Status: adopted
- Revision: 1

## Context

Decisions 55 and 56 settle this only for E01 to E04. The stage 5 plan goes further than a finer order: following S20 it replaces the four main books of E05 (Callen, Kardar's book, Blitzstein–Hwang as main text, and Wasserman) with owned books and free texts. It also departs from curriculum decisions 5 and 8. The web build reads the E05 table for the route screen (decision 52).

## Decision

The reading plan of stage 5 holds the detailed order and choice of readings. The 'Recorrido principal' table of E05 in stages/01-05.md, and the entries on Callen, Kardar, Blitzstein–Hwang and Wasserman in the curriculum's README.md, decisions.md, bibliography.md and coverage.md, stay as they are for now. The differences stay listed in the notes of the plan.

## Rationale

It is the same bounded, temporary duplication that decisions 55 and 56 accept. Every difference is written in 'Los libros que ya están mandan', 'Dónde el plan se aparta de E05' and 'Qué cambiaría en E05' of the notes. The plan still rests on two unconfirmed facts, that the owned books are Adkins and Sears–Salinger, so rewriting the map now could mean rewriting it twice.

## Consequences

Until the table or content/ is updated, the route screen names for E05 four books that the plan says are not needed. Whoever edits the E05 table or curriculum decisions 5 and 8 has to start from the list in the notes. Confirming the two owned books is the natural moment to bring both together.

## Alternatives considered

- **Rewrite now the E05 'Recorrido principal' table in docs/curriculum/physics-mathematics/stages/01-05.md with Adkins, Sears–Salinger 9 to 12, Tong, Kardar's course notes, Apostol II 13 and 14 and 18.05, and update README.md, decisions 5 and 8 of decisions.md, bibliography.md and coverage.md to match.**: It would change what the route screen shows, and data the build and its test read, in a commit that only adds reading documents. It would also do so before the person confirms that the owned books are Adkins and Sears–Salinger, and while that source is a temporary bridge.

## Evidence

- [supports] Personal Harness architect review: It is the same bounded, temporary duplication that decisions 55 and 56 accept. Every difference is written in 'Los libros que ya están mandan', 'Dónde el plan se aparta de E05' and 'Qué cambiaría en E05' of the notes. The plan still rests on two unconfirmed facts, that the owned books are Adkins and Sears–Salinger, so rewriting the map now could mean rewriting it twice.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 2
- Derived level: 2
- Factors: impact medium, reversibility low, uncertainty low, scope low
- Retroactive: no
- Decided by: agent review-architect-my1xzyhg-4r-x1e5
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1xzyhg-4r-x1e5
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
