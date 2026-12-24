<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:59@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0059: Keep the numbers of stages and phases written in the texts of the program

## Status

- Status: adopted
- Revision: 1

## Context

Many notes, motivations and reasons in program.yaml, the activities and the edition notes name stages and phases by number. The guide forbids numbering other readings, but says nothing about stages and phases. The format has no way to write a reference inside prose that the application resolves.

## Decision

The texts of content/ may name a stage or a phase by its number, such as 'llega en la fase 3' or 'la etapa 14', although that number comes from its position in the route.

## Rationale

The application shows the same numbers ('Etapa n de total', 'Fase n'), so the learner can follow them, and those checked against the current order of the route are right. Stages and phases move much less than readings, and a number is shorter to read than a long title. Real dependencies are written with identifiers in `prerequisites`, so a stale number would mislead a sentence but not break the route.

## Consequences

Whoever inserts, splits or moves a stage or a phase has to search content/ for 'etapa' and 'fase' followed by a number and correct them. The notes of stage 6 already mention a possible split that would renumber everything after it.

## Alternatives considered

- **Replace every 'etapa N' and 'fase N' in content/ with the title of the stage or phase, and extend the rule 'Do not number other readings' of content/README.md to stages and phases.**: It would make dozens of short sentences longer to protect against a rare change that a text search finds, while the numbers match what the learner sees on the screen.

## Evidence

- [supports] Personal Harness architect review: The application shows the same numbers ('Etapa n de total', 'Fase n'), so the learner can follow them, and those checked against the current order of the route are right. Stages and phases move much less than readings, and a number is shorter to read than a long title. Real dependencies are written with identifiers in `prerequisites`, so a stale number would mislead a sentence but not break the route.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1ylo5x-4z-7s09
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1ylo5x-4z-7s09
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
