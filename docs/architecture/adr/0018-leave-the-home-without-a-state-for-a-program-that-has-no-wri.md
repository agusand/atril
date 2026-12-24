<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:18@2 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0018: Leave the home without a state for a program that has no written steps

## Status

- Status: revoked
- Reason: Its condition is over: a program can now be only a plan, and the home says so instead of saying that every step is done.
- Revision: 2

## Context

The content format allows a program without a route, or with planned stages only (packages/academic-content/README.md, 'Planned stages'), and buildPrograms keeps such a program with stages: []. For it, standingOf([], {}, null) returns { kind: "done", step: null, closed: null }, so the home would say "Terminaste todos los pasos" although nothing was studied. The only program in content/, physics-mathematics, has eight steps, and both example programs have steps too.

## Decision

The home does not handle a program whose stages have no steps. standingOf returns "done" for an empty list of steps, and that is accepted while every program in content/ has at least one written step.

## Rationale

No content in the repository reaches this state, so nobody sees the wrong text today. How a program that is only planned should be shown (hidden, or listed as not written yet) is better chosen when one exists.

## Consequences

The first program published with planned stages only would show a false statement of completion. Handle that state in the same change that adds such a program to content/.

## Alternatives considered

- **In packages/web/src/study/home.ts add a kind "unwritten" to Standing, returned by standingOf when steps.length === 0. Give it its own texts in texts.inicio.standing and in the title and lead of Home.tsx, and add a test of standingOf([], {}, null) in packages/web/test/home.test.ts.**: It adds a state, its texts and a branch of the screen for content that does not exist yet, before anyone has decided how a program that is only planned should appear.

## Evidence

- [supports] Personal Harness architect review: No content in the repository reaches this state, so nobody sees the wrong text today. How a program that is only planned should be shown (hidden, or listed as not written yet) is better chosen when one exists.

## Policies

No policy applies: No listed policy governs which content states a screen must present; the choice adds no abstraction, type escape, dependency or shared mutable state.

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my17ub4g-4b-ai2n
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent el-gentleman
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
