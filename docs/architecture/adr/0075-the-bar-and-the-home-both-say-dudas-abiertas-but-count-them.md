<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:75@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0075: The bar and the home both say 'dudas abiertas' but count them by different rules. The home uses openDoubts of the service, which has every unresolved doubt. The bar counts the doubts of notesOf, which

## Status

- Status: adopted
- Revision: 1

## Context

The architect (review-architect-my22swmg-5x-ec0t) asked: The bar and the home both say 'dudas abiertas' but count them by different rules. The home uses openDoubts of the service, which has every unresolved doubt. The bar counts the doubts of notesOf, which turns those written before beginning a session again into the kind 'earlier'. After writing one doubt in a session and pressing 'Empezar de nuevo', the home says 1 and the bar says none. Is a doubt from before beginning again still open? Options: It is still open: the bar counts it too; Keep both counts as they are; Take the number out of the bar.

## Decision

It is still open: the bar counts it too

## Rationale

Justification of the architect (review-architect-my22swmg-5x-ec0t), delegated by the developer: Beginning again does not solve a doubt, and the service already says that it is open, so the bar should follow the same rule. A test against the service then keeps both together, as decision 71 does for closed phases.

## Consequences

Both numbers follow the rule of the service, also without connection. The text keeps its sign of being from before in the list that is shown without the service.

## Alternatives considered

- **Keep both counts as they are**: The two numbers can differ on the same screen after a session begins again, with nothing that explains why.
- **Take the number out of the bar**: There is one count, that of the home, and the bar no longer reminds one of open doubts.

## Evidence

- [supports] Personal Harness architect question dialog: Agustín Andreacchi chose "It is still open: the bar counts it too" in the architect's question and delegated the justification to the architect (review-architect-my22swmg-5x-ec0t)
- [supports] Personal Harness architect review: Beginning again does not solve a doubt, and the service already says that it is open, so the bar should follow the same rule. A test against the service then keeps both together, as decision 71 does for closed phases.

## Policies

No policy applies: The architect's question cites design principles, not engineering policies: duplicated-knowledge, architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:71, packages/server/src/text-list.ts openDoubtsIn.

## Authority and approval

- Level: 3
- Factors: not given
- Retroactive: no
- Decided by: developer Agustín Andreacchi
- Owned by role: developer
- Validation: not-required
- Approvals:
  - developer Agustín Andreacchi approved adoption, evidence: Agustín Andreacchi chose "It is still open: the bar counts it too" in the architect's question and delegated the justification to the architect (review-architect-my22swmg-5x-ec0t)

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
