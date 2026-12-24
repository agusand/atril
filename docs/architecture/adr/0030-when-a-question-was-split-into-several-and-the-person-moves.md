<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:30@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0030: When a question was split into several, and the person moves an old text to one of its successors, should the browser keep offering that text for the other successors? `apply` removes it from `unplace

## Status

- Status: adopted
- Revision: 1

## Context

The architect (review-architect-my1dqhq5-5v-shrm) asked: When a question was split into several, and the person moves an old text to one of its successors, should the browser keep offering that text for the other successors? `apply` removes it from `unplaced` for all of them. The service keeps it waiting for the rest: packages/server/test/unplaced.test.ts:86-88 accepts `a` and still expects the text with owner `activity:b`. The test in this commit pins the opposite for the browser: successors [a, b], accept a, `unplaced` is []. The keeper of the next  Options: Keep `apply` as a provisional view, and make the keeper load the study again after a confirmed decision; Make `apply` keep the text waiting for the successors that are not decided; Leave it as it is.

## Decision

Keep `apply` as a provisional view, and make the keeper load the study again after a confirmed decision

## Rationale

Justification of the architect (review-architect-my1dqhq5-5v-shrm), delegated by the developer: Only the service knows which step owns each remaining successor, so asking it again after a rare decision gives the right answer without copying its rules in the browser. The text is then hidden only while the decision travels.

## Consequences

This commit does not change. While the decision travels the text is hidden everywhere, and once it is confirmed the service says exactly where it still waits, with the right owners. It costs one more load for each decision, which is a rare action.

## Alternatives considered

- **Make `apply` keep the text waiting for the successors that are not decided**: The pure function agrees with the service about successors, but the browser does not know which owner belongs to each successor. The step where the text was just moved could keep showing it as unplaced until the next load.
- **Leave it as it is**: Nothing is lost in the service, but after moving a text to one successor the other step stops offering it until the page is reloaded or another change arrives.

## Evidence

- [supports] Personal Harness architect question dialog: Agustín Andreacchi chose "Keep `apply` as a provisional view, and make the keeper load the study again after a confirmed decision" in the architect's question and delegated the justification to the architect (review-architect-my1dqhq5-5v-shrm)
- [supports] Personal Harness architect review: Only the service knows which step owns each remaining successor, so asking it again after a rare decision gives the right answer without copying its rules in the browser. The text is then hidden only while the decision travels.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 3
- Factors: not given
- Retroactive: no
- Decided by: developer Agustín Andreacchi
- Owned by role: developer
- Validation: not-required
- Approvals:
  - developer Agustín Andreacchi approved adoption, evidence: Agustín Andreacchi chose "Keep `apply` as a provisional view, and make the keeper load the study again after a confirmed decision" in the architect's question and delegated the justification to the architect (review-architect-my1dqhq5-5v-shrm)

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
