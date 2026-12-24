<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:55@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0055: Keep the E01 and E02 tables of 01-05.md as they are while the reading plans carry the finer order

## Status

- Status: adopted
- Revision: 1

## Context

The new plans order the same books more finely than the E01 and E02 tables, and in places differently: Gelfand-Fomin 3 goes before Goldstein 8.6, Apostol II is interleaved with Goldstein 4 and 5, and King 7 goes last. The web build reads those tables for the route screen (decision 52). The sections 'Qué cambiaría en E01', 'Qué cambiaría en E02' and 'Dónde el plan se aparta de E02' record the differences.

## Decision

The reading plans of stages 1 and 2 hold the detailed order of readings. The 'Recorrido principal' tables of E01 and E02 in stages/01-05.md keep the older block order, and the differences stay listed in the notes of each plan.

## Rationale

The duplication is temporary and written down. Tasks T15 and T19 move stage 1 into content/ and make the plan the centre of the application, and decision 52 already treats docs/curriculum as a bridge until then. The headings and tables of the new files do not match the patterns that career.ts reads, so the route screen does not change with this commit.

## Consequences

Until the plans reach content/, the route screen shows the coarse order and the plans the fine one. Whoever edits an E01 or E02 table has to look at the notes of its plan. The lists in the notes are the input for bringing both together.

## Alternatives considered

- **Rewrite the 'Recorrido principal' tables of E01 and E02 in docs/curriculum/physics-mathematics/stages/01-05.md now, with the phases of the two plans.**: It would change what the route screen shows through career.ts, in a commit of reading documents only, before the stage 2 order has been reviewed by anyone else and shortly before the content work replaces that source.

## Evidence

- [supports] Personal Harness architect review: The duplication is temporary and written down. Tasks T15 and T19 move stage 1 into content/ and make the plan the centre of the application, and decision 52 already treats docs/curriculum as a bridge until then. The headings and tables of the new files do not match the patterns that career.ts reads, so the route screen does not change with this commit.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1wyd8b-4e-2ni0
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1wyd8b-4e-2ni0
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
