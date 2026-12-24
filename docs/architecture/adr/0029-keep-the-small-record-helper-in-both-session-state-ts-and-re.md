<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:29@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0029: Keep the small record helper in both session-state.ts and records.ts

## Status

- Status: adopted
- Revision: 1

## Context

Both return a copy of a readonly record with one key changed, or without the key when the value is null. This commit adds the second one.

## Decision

`put` in packages/web/src/study/session-state.ts and `withValue` in packages/web/src/saving/records.ts stay as two private functions with the same body.

## Rationale

It is a three-line language idiom and holds no rule of the study. The two modules change for different reasons: one is the state of the screens and the other is what the service has recorded. If one changes, the other does not have to follow.

## Consequences

Each module can be read by itself. If a third module needs the same function, or it gains a rule of its own, it should move to a shared place.

## Alternatives considered

- **Create packages/web/src/record.ts that exports `put`, delete `withValue` from packages/web/src/saving/records.ts and `put` from packages/web/src/study/session-state.ts, and import it in both.**: It adds a generic module and two imports to save three lines that hold no knowledge that could diverge.

## Evidence

- [supports] Personal Harness architect review: It is a three-line language idiom and holds no rule of the study. The two modules change for different reasons: one is the state of the screens and the other is what the service has recorded. If one changes, the other does not have to follow.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1dqhq5-5v-shrm
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1dqhq5-5v-shrm
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
