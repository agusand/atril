<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:33@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0033: keeper.ts begins with 594 lines, about twice the size at which this project looks at a file, and no reason is recorded as there was for translate.ts (303) and personal-store.ts (327). Its class sends

## Status

- Status: adopted
- Revision: 1

## Context

The architect (review-architect-my1f5ur1-8-7qd1) asked: keeper.ts begins with 594 lines, about twice the size at which this project looks at a file, and no reason is recorded as there was for translate.ts (303) and personal-store.ts (327). Its class sends and paces the queue, loads and reconciles the study, and works out what the person is told. The parts share state (#records, #seen, #isStale, #mark), so a full split has a real cost. Should it be divided now? Options: Take out the two pieces that do not need the shared state: the view, and the turns of sending; Keep it as one file and record why; Divide it fully: also take loading and reconciliation to a class of their own.

## Decision

Take out the two pieces that do not need the shared state: the view, and the turns of sending

## Rationale

Justification of the architect (review-architect-my1f5ur1-8-7qd1), delegated by the developer: What is told and when to send change for their own reasons and need little of the state of the keeper, so they can leave without new coupling, while the reconciliation keeps its invariants in one owner. The full split would only spread that shared state over two classes.

## Consequences

The screens import their types from a small module, and the rules of what is told and of when to send can be read and tested without a service. The keeper keeps the reconciliation, which has to stay together, and is still well over 300 lines.

## Alternatives considered

- **Keep it as one file and record why**: The whole protocol is read in one place and no state crosses a module. Changes to wording states, pacing and reconciliation all land in the same file, and the next feature starts from about 600 lines.
- **Divide it fully: also take loading and reconciliation to a class of their own**: Each file is near the usual size, but the sender and the loader both change the records, the mark and the stale sign, so they need a shared mutable object or callbacks between them, and the order of the steps is harder to follow.

## Evidence

- [supports] Personal Harness architect question dialog: Agustín Andreacchi chose "Take out the two pieces that do not need the shared state: the view, and the turns of sending" in the architect's question and delegated the justification to the architect (review-architect-my1f5ur1-8-7qd1)
- [supports] Personal Harness architect review: What is told and when to send change for their own reasons and need little of the state of the keeper, so they can leave without new coupling, while the reconciliation keeps its invariants in one owner. The full split would only spread that shared state over two classes.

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
  - developer Agustín Andreacchi approved adoption, evidence: Agustín Andreacchi chose "Take out the two pieces that do not need the shared state: the view, and the turns of sending" in the architect's question and delegated the justification to the architect (review-architect-my1f5ur1-8-7qd1)

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: developer Agustín Andreacchi
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
