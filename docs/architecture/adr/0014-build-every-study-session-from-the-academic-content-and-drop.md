<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:14@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0014: Build every study session from the academic content and drop the session plan in code

## Status

- Status: adopted
- Revision: 1

## Context

Decision 7 kept a hand-written plan in TypeScript for the only session that existed, and asked to judge the format again before a second activity got one. The format now has prompts, pages, stops and errata, and this change opens the eight steps of the unit.

## Decision

The sessions are built only from content/: pages, prompts, help, stops and errata come from the content format, and packages/web/build has no plan for any particular activity. This takes the place of architecture decision 7.

## Rationale

The condition that decision 7 names has been met: there are eight real activities instead of one example, and the format has a field for each fact that the plan held. Decision 2 asks that adding a program need no application code.

## Consequences

An author can write a new session with the content guide alone. The web build depends on more fields of the format, so a change in those fields has to be judged against it. Decision 7 no longer describes the code.

## Alternatives considered

- **Keep packages/web/build/plans/ and add one SessionPlan file for each of the other seven activities**: Each fact would be written in the content and again in the code, and every new activity would need a change in the application.

## Evidence

- [supports] Personal Harness architect review: The condition that decision 7 names has been met: there are eight real activities instead of one example, and the format has a field for each fact that the plan held. Decision 2 asks that adding a program need no application code.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 2
- Derived level: 2
- Factors: impact medium, reversibility medium, uncertainty low, scope low
- Retroactive: no
- Decided by: agent review-architect-my12rkos-3a-3p4d
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my12rkos-3a-3p4d
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
