<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:35@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0035: Keep the page size of the history in keeper.ts as well as in the schema of the service

## Status

- Status: adopted
- Revision: 1

## Context

The keeper asks for the largest page of the history that the service gives, and stops looking when a page comes shorter than that. The number is written on both sides of the protocol.

## Decision

`LONGEST_PAGE = 500` in packages/web/src/saving/keeper.ts stays written there, next to the `max(500)` of the history query in packages/server/src/protocol.ts.

## Rationale

It is one number with one use on each side, and a lower limit in the service cannot pass unseen: the tests of the keeper ask the real service for pages of 500, one of them over a history of more than 510 changes. A higher limit does no harm. Decision 31 already accepted the same for the length of a passage title.

## Consequences

Whoever lowers the limit of the service has to change the keeper too, and the tests against the real service fail until that is done.

## Alternatives considered

- **Export the limit as a constant from packages/server/src/protocol.ts, use it in the schema of the history query, and import it in keeper.ts instead of LONGEST_PAGE**: It widens the public surface of the protocol for one number whose drift the tests already catch.

## Evidence

- [supports] Personal Harness architect review: It is one number with one use on each side, and a lower limit in the service cannot pass unseen: the tests of the keeper ask the real service for pages of 500, one of them over a history of more than 510 changes. A higher limit does no harm. Decision 31 already accepted the same for the length of a passage title.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1hphoq-r-itms
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1hphoq-r-itms
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
