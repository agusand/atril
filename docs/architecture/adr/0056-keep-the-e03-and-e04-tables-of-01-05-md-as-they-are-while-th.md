<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:56@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0056: Keep the E03 and E04 tables of 01-05.md as they are while their reading plans carry the finer order

## Status

- Status: adopted
- Revision: 1

## Context

Decision 55 settles this only for E01 and E02. The new plans also differ from the tables of E03 and E04, in order and in some chapters: Feynman II 12 and Goldstein 1.5 and 5.9 are added in stage 3; Strogatz 1 and 13, Pugh 1.2-1.4 and several Teschl sections are added in stage 4, and Teschl 2.3 and 6.7 are left out. The web build reads those tables for the route screen (decision 52).

## Decision

The reading plans of stages 3 and 4 hold the detailed order and choice of readings. The 'Recorrido principal' tables of E03 and E04 in stages/01-05.md stay as they are for now, and the differences stay listed in the notes of each plan.

## Rationale

It is the same bounded duplication that decision 55 accepts. Each difference is written in 'Dónde el plan se aparta' and 'Qué cambiaría' of its notes, and the source is a bridge until the program in content/ lists the stages. The headings and tables of the new files do not match the patterns that packages/web/build/career.ts reads, so the route screen does not change.

## Consequences

Until the tables or content/ are updated, the route screen shows the coarser route of E03 and E04, with some chapters that differ from the plans. Whoever edits those tables has to look at the notes of the plan. The lists of proposed changes are the input for bringing both together.

## Alternatives considered

- **Rewrite the 'Recorrido principal' tables of E03 and E04 in docs/curriculum/physics-mathematics/stages/01-05.md now, with the phases and chapters of the two new plans.**: It would change what the route screen shows, in a commit that only adds reading documents, before anyone else has reviewed the new orders and while that source is a temporary bridge.

## Evidence

- [supports] Personal Harness architect review: It is the same bounded duplication that decision 55 accepts. Each difference is written in 'Dónde el plan se aparta' and 'Qué cambiaría' of its notes, and the source is a bridge until the program in content/ lists the stages. The headings and tables of the new files do not match the patterns that packages/web/build/career.ts reads, so the route screen does not change.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1x4j96-4h-gayo
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1x4j96-4h-gayo
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
