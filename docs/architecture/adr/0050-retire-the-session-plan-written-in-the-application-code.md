<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:50@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0050: Retire the session plan written in the application code

## Status

- Status: adopted
- Revision: 1

## Context

Decision 7 kept the plan of the first session in TypeScript until a second activity got one. That moment came: all eight activities open from content, and the plan was deleted in 7dc1441. The register still showed decision 7 as adopted, next to decision 14, which replaces it. The developer chose to retire it (decision 23) and confirmed it in the conversation.

## Decision

Decision 7 no longer holds: no study session has a plan in the application code. Sessions are built from the academic content, as decision 14 says.

## Rationale

The condition that decision 7 set for judging it again was met, and the code already follows decision 14. Keeping both in force misleads whoever consults the register.

## Consequences

One decision in force for this subject. Decision 7 stays readable, with what replaced it.

## Alternatives considered

- **Leave decision 7 adopted**: The register would keep two contradictory decisions in force

## Evidence

- [supports] commit 7dc1441: Deletes packages/web/build/plans/hamilton-principle.ts and builds every session from the content

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 3
- Factors: not given
- Retroactive: no
- Decided by: developer Agustín Andreacchi
- Owned by role: developer
- Validation: not-required
- Approvals:
  - developer Agustín Andreacchi approved adoption, evidence: Si dale a todo

## Supersession chain

- Supersedes: [ADR 0007](0007-the-session-plan-holds-facts-about-the-academic-activity-ins.md)
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: developer Agustín Andreacchi
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
