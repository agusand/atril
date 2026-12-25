<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:91@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0091: Count a reading as optional in the whole programme when any of its routes marks it so

## Status

- Status: adopted
- Revision: 1

## Context

The same activity can be a step of several routes, needed in one and optional in another. A phase takes the marks of its own steps, but the whole programme has a single list of activities from all its routes. The test of the tutor's context pins the result for two readings, each optional in one route: 0 de 0 needed and 0 de 2 optional.

## Decision

In ofRoute of packages/server/src/tutor-context.ts, the progress that the tutor gets for a whole programme takes the optional marks of the main route and of all the alternative routes together, so a reading that is optional in any of them is counted among the optional ones.

## Rationale

The study does not record which route the person follows, so no choice of marks is exact for a programme with several routes. No programme in content/ has alternativeRoutes today, so the figure is right for all the real content. It is only a line of context for the tutor: it changes no record and no screen.

## Consequences

If a programme with alternative routes is written, the tutor can be told that a reading needed in the main route is optional when it talks about the whole programme. Phases stay right. Whoever writes the first alternative route has to look at this count again.

## Alternatives considered

- **In ofRoute of packages/server/src/tutor-context.ts, when phase is undefined, build `optional` only from the activities whose every step, in route and alternativeRoutes, has optional === true, and change the last assertion of the test about a phase of another route to `Lecturas completadas: 0 de 2.`**: It adds a rule for combining routes that no real content uses, and it would be a guess too while the route that the person follows is not recorded.

## Evidence

- [supports] Personal Harness architect review: The study does not record which route the person follows, so no choice of marks is exact for a programme with several routes. No programme in content/ has alternativeRoutes today, so the figure is right for all the real content. It is only a line of context for the tutor: it changes no record and no screen.

## Policies

No policy applies: The active policies govern typing, abstractions, mutable state, language idiom, composition and robustness in code. None says how to count a reading that several routes mark differently.

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my3b3tqs-9r-ye9k
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my3b3tqs-9r-ye9k
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
