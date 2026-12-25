<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:98@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0098: Keep two definitions of what left the route: no scope in the service, no main route in the web build

## Status

- Status: adopted
- Revision: 1

## Context

An activity that is only in an area or an alternative route would be in program_scope, so the service would count it in the progress and in openDoubts. The web would list it under 'Lo que ya no está en el recorrido', and openDoubtsOf would leave its doubts out. Today the only program of content/ has no alternative routes, and every activity in its areas is also a step of its route, so the two definitions give the same result.

## Decision

The service (ContentStore.outsidePrograms) calls outside what no program covers through its route, alternative routes, stages, phases or areas. The web build (outsideOf in packages/web/build/build-program.ts) calls outside what no main route has. Both stay as they are while no content has an activity that is only in an area or in an alternative route.

## Rationale

The web only draws the main route, so anything else needs a place there to be opened, and the service already gives its records with the program. The two rules differ only for content that does not exist, and the web did not show or count such activities before this change either.

## Consequences

Whoever adds an activity only to an area or to an alternative route has to decide where the web shows it. Until then it would appear as having left the route, and the open doubts of the bar and of the home could differ.

## Alternatives considered

- **In outsideOf of packages/web/build/build-program.ts, leave out the activities named in the areas and alternativeRoutes of any program, and their exercises, so that only what no program covers goes to outside**: It would repeat the scope rule of packages/server/src/program-scope.ts in the web for a case that no content has, and those activities would then have no address in the web.

## Evidence

- [supports] Personal Harness architect review: The web only draws the main route, so anything else needs a place there to be opened, and the service already gives its records with the program. The two rules differ only for content that does not exist, and the web did not show or count such activities before this change either.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my3m6up1-c5-0n0q
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my3m6up1-c5-0n0q
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
