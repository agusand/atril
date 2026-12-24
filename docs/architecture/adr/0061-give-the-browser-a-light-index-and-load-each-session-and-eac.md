<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:61@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0061: Give the browser a light index and load each session and each problem as a module of its own

## Status

- Status: adopted
- Revision: 1

## Context

Decision 15 kept every session in one module while there were eight activities, and rejected this same split for that volume. This commit revokes it, with 58 readings and 11 problems already written, but no decision in force records what takes its place.

## Decision

virtual:study-programs exposes an index with the stages, phases, planned works, library and, for each reading and problem, only what is needed to find it and record it (Step, Problem). The words of each session and problem are one virtual module each, loaded with a dynamic import when it is opened, through Contents and Arriving.

## Rationale

The condition that decision 15 named has arrived: the content grew well past one unit, and most stages are still to be written. The cost that it feared, loading and error states in every screen, stays in one component (Arriving) and one small class (Contents). The route, the home and the saving work with the index alone, so they stay synchronous.

## Consequences

The first load grows with the outline and not with the words. Each field of a session has to be placed in Step or in StudySession, and stepOfSession has to follow. Opening something can fail when there is no connection or after an update, and the screen says so and offers to try again. It has to be judged again if the study service comes to deliver the content.

## Alternatives considered

- **Keep every session and problem rendered inside the single module virtual:study-programs, without Contents, Arriving or the Step and StudySession split**: The first load and each reload in development would grow with every reading, hint and solution of a career of 34 stages, and the words of the solutions would travel with the index.

## Evidence

- [supports] Personal Harness architect review: The condition that decision 15 named has arrived: the content grew well past one unit, and most stages are still to be written. The cost that it feared, loading and error states in every screen, stays in one component (Arriving) and one small class (Contents). The route, the home and the saving work with the index alone, so they stay synchronous.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 2
- Derived level: 2
- Factors: impact medium, reversibility low, uncertainty low, scope low
- Retroactive: no
- Decided by: agent review-architect-my1yvpym-52-i8ll
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1yvpym-52-i8ll
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
