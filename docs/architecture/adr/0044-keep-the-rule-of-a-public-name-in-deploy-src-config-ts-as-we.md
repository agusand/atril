<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:44@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0044: Keep the rule of a public name in deploy/src/config.ts as well as in the service

## Status

- Status: adopted
- Revision: 1

## Context

The configuration now refuses the same public addresses that the service refuses, so the person learns it when typing the address and in Spanish. The service keeps its own check, because it can be started without the deployment.

## Decision

PUBLIC_NAME and the checks of addressFrom in deploy/src/config.ts repeat the rule of publicOrigin in packages/server/src/service.ts, and stay written in both places.

## Rationale

Each side checks its own input. The rule is one short expression that rarely changes, and a difference is safe: the service still has the last word, and the trial of a new release stops an address that it does not accept before the active release is touched.

## Consequences

A change to the accepted public names has to be made in both files. If only the service changes, the configuration can accept an address that the service then refuses when it starts, or refuse one that it would accept.

## Alternatives considered

- **Move the rule out of publicOrigin into a small module of packages/server/src that exports whether an address is public, and import it in deploy/src/config.ts and packages/server/src/service.ts.**: It changes the service, which is outside this change, to share one expression whose divergence is caught by the service itself.

## Evidence

- [supports] Personal Harness architect review: Each side checks its own input. The rule is one short expression that rarely changes, and a difference is safe: the service still has the last word, and the trial of a new release stops an address that it does not accept before the active release is touched.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:10@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1q0idn-2r-9ibr
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1q0idn-2r-9ibr
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
