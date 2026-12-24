<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:69@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0069: Keep the listing of a program's phases in both titles.ts and summary.ts

## Status

- Status: adopted
- Revision: 1

## Context

The change needs all the phases of a program in two new places: to give them a title and to say which ones are closed. Both write the same one-line traversal of route, alternativeRoutes, stages and phases. This touches the signal duplicated-knowledge.

## Decision

phasesOf in packages/server/src/titles.ts and the first line of closedPhasesOf in packages/server/src/summary.ts each list the phases of the main route and of the alternative ones, through their stages.

## Rationale

The line holds no rule of the study: it only follows the shape that the Program type of academic-content declares, so the type checker points at both places if that shape changes. What could diverge, when a phase is closed and what it is called, has one owner each.

## Consequences

A new place where phases can live, such as another kind of route, has to be added in both, and also in program-scope.ts, which walks the stages for its own order. If a third place needs the plain list of phases, it should be extracted.

## Alternatives considered

- **Export phasesOf(program: Program): Phase[] from packages/server/src/program-scope.ts and use it in titlesOf and in closedPhasesOf.**: It would tie the summary and the titles to the module of the scope to save one line that the types already check.

## Evidence

- [supports] Personal Harness architect review: The line holds no rule of the study: it only follows the shape that the Program type of academic-content declares, so the type checker points at both places if that shape changes. What could diverge, when a phase is closed and what it is called, has one owner each.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:10@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1zy604-5g-is8e
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1zy604-5g-is8e
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
