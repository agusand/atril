<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:19@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0019: Keep restoreBackup as one function with nested cleanup blocks

## Status

- Status: adopted
- Revision: 1

## Context

The deep-nesting signal is met: a try/finally for the lock, a try/finally for restoring.partial, the orCopyFailed closure, and a try/catch that puts the old database back. File moves, comparison and branch bookkeeping already sit in helpers (putAside, putBack, putInPlace, lostWith, forgetBranches, rememberBranch).

## Decision

restoreBackup in packages/server/src/restore.ts keeps the lock, the sign of an unfinished restore, the replacement and its rollback in one function of about 45 lines, although its blocks nest four levels deep.

## Rationale

Each level guards a different resource or failure, and their order is what makes the operation recoverable. Seeing that order in one place matters more here than a lower nesting depth. The function is under the 50-80 line hint, and the tests cover a failed rename, a failed put-back, a failed delete and an interrupted restore.

## Consequences

The recovery protocol can be read and reviewed in one place. Whoever adds another step or resource to it should extract the replacement block at that moment.

## Alternatives considered

- **Extract the body of the orCopyFailed closure into a private function replaceWith({ file, partial, personal, dataDirectory, changes, isLossKnown, now }) called from restoreBackup**: It would have a single caller and seven inputs, and it would separate the rollback from the finally block that decides whether the sign stays, without removing any failure path.

## Evidence

- [supports] Personal Harness architect review: Each level guards a different resource or failure, and their order is what makes the operation recoverable. Seeing that order in one place matters more here than a lower nesting depth. The function is under the 50-80 line hint, and the tests cover a failed rename, a failed put-back, a failed delete and an interrupted restore.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my18j4fx-4k-33qc
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my18j4fx-4k-33qc
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
