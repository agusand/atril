<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:84@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0084: Let load.ts own the page size of the history in the web

## Status

- Status: adopted
- Revision: 1

## Context

Decision 35 kept the constant in keeper.ts instead of exporting it from the protocol of the service. changesBetween in load.ts now needs the same limit.

## Decision

LONGEST_PAGE = 500 lives in packages/web/src/saving/load.ts and keeper.ts imports it. It is still written apart from the max(500) of the schema of the service, as decision 35 says.

## Rationale

There are two uses in the web and keeper.ts already imports load.ts, so the lower module is the one that can own the number without a copy or a cycle. The reason of decision 35, not to widen the protocol for one number, is untouched.

## Consequences

The web has one place for this number. Decision 35 still holds against importing it from the service; only the file it names changes.

## Alternatives considered

- **Put `const LONGEST_PAGE = 500` back in keeper.ts and write a second one in load.ts for changesBetween.**: It writes the same limit twice inside the web, and importing it from keeper.ts instead would make a cycle between the two files.

## Evidence

- [supports] Personal Harness architect review: There are two uses in the web and keeper.ts already imports load.ts, so the lower module is the one that can own the number without a copy or a cycle. The reason of decision 35, not to widen the protocol for one number, is untouched.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my2ox7ci-7g-bpcg
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my2ox7ci-7g-bpcg
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
