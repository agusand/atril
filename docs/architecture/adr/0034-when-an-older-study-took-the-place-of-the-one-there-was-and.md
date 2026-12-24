<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:34@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0034: When an older study took the place of the one there was, and the person goes on working and only later presses 'bring back', should the old marks (state of the step, how far one read, page, judgement)

## Status

- Status: adopted
- Revision: 1

## Context

The architect (review-architect-my1g8xo3-d-zap7) asked: When an older study took the place of the one there was, and the person goes on working and only later presses 'bring back', should the old marks (state of the step, how far one read, page, judgement) go over those made since? `bringBack` protects texts, but records every differing mark again with the time of now. For example, a step that was in progress in the lost study and was completed after the replacement goes back to in progress. `#yieldToNewer` in the same file follows the opposite rule: Options: Bring back a mark only when it surely does not go over a later one; Keep it as it is: bringing back restores every mark that was in view.

## Decision

Bring back a mark only when it surely does not go over a later one

## Rationale

Justification of the architect (review-architect-my1g8xo3-d-zap7), delegated by the developer: It gives marks the rule that the keeper already follows after a time without connection, so later work is not undone without a notice. What it can miss is a state that the person sets again with one action.

## Consequences

Work done after the replacement is never undone. The details of the session (page, judgement, act) are compared by their time. The state of a step and how far one read have no time in the records, so they come back only where the study has nothing; a step completed only in the lost study, and in progress in the older one, has to be closed again.

## Alternatives considered

- **Keep it as it is: bringing back restores every mark that was in view**: The whole state of the lost study returns with one action, including steps completed only there. Marks made after the replacement are overwritten without a notice, though they stay in the history of the service.

## Evidence

- [supports] Personal Harness architect question dialog: Agustín Andreacchi chose "Bring back a mark only when it surely does not go over a later one" in the architect's question and delegated the justification to the architect (review-architect-my1g8xo3-d-zap7)
- [supports] Personal Harness architect review: It gives marks the rule that the keeper already follows after a time without connection, so later work is not undone without a notice. What it can miss is a state that the person sets again with one action.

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
  - developer Agustín Andreacchi approved adoption, evidence: Agustín Andreacchi chose "Bring back a mark only when it surely does not go over a later one" in the architect's question and delegated the justification to the architect (review-architect-my1g8xo3-d-zap7)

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
