<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:71@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0071: Keep the rule of a closed phase in both study/route.ts and the summary of the service

## Status

- Status: adopted
- Revision: 1

## Context

The screens show closed phases in the strip of the home, in the programme and on finishing a reading or a problem. The service gives the same fact, with its date, in GET /summary.

## Decision

isPhaseClosed in packages/web/src/study/route.ts works out by itself when a phase is closed, with the same rule as closedPhasesOf in packages/server/src/summary.ts.

## Rationale

The screens need the answer at once after a mark, and also while the change waits in the browser without connection, when the service does not have it yet. The rule is one line, its comment names the other side, and test/notes.test.ts compares both against the real service in the cases that matter: optional, skipped, postponed, done and begun again.

## Consequences

A change in when a phase closes has to be made in both places, and the test fails if only one changes. The date of closing is still only of the service.

## Alternatives considered

- **Remove isPhaseClosed from packages/web/src/study/route.ts and read closedPhases of GET /summary in Home, Route, ReadLight and OnPaper**: Four screens would wait for a request after each mark, and would say something old or nothing while there is no connection.

## Evidence

- [supports] Personal Harness architect review: The screens need the answer at once after a mark, and also while the change waits in the browser without connection, when the service does not have it yet. The rule is one line, its comment names the other side, and test/notes.test.ts compares both against the real service in the cases that matter: optional, skipped, postponed, done and begun again.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my21o5g5-5r-e77w
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my21o5g5-5r-e77w
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
