<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:9@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0009: Should the service refuse a `writing` identifier that already belongs to a text about another reference? The guide says that sending the same `writing` again edits it, but the key of current_state is

## Status

- Status: adopted
- Revision: 1

## Context

The architect (review-architect-my0zktdm-2j-ne2u) asked: Should the service refuse a `writing` identifier that already belongs to a text about another reference? The guide says that sending the same `writing` again edits it, but the key of current_state is (field, reference, item). If a client edits a carried text and sends `shownAt` as its `reference`, a second text with the same identifier is stored without a warning, and writings() then returns both. Options: Refuse it; Keep it, and document that the identity is the pair; Keep it as it is.

## Decision

Refuse it

## Rationale

Justification of the architect (review-architect-my0zktdm-2j-ne2u), delegated by the developer: The identifier is meant to name one text, and the journal is never rewritten, so duplicates stored by a client mistake would stay in it for good. A refusal shows the mistake at once, as the service already does for a reused changeId, and it is cheapest to add before any client exists.

## Consequences

A `writing` identifies one text everywhere, and a client that confuses `shownAt` with `reference` gets an error instead of a silent duplicate. It costs one small query for each text recorded and a new refusal code that clients and later pieces must know.

## Alternatives considered

- **Keep it, and document that the identity is the pair**: No new check or code. The guide becomes exact, but a client mistake still leaves two texts with the same identifier, and editing or deleting one does not touch the other.
- **Keep it as it is**: Nothing changes. The guide stays ambiguous, and a duplicate made by mistake can only be found by reading the texts.

## Evidence

- [supports] Personal Harness architect question dialog: Agustín Andreacchi chose "Refuse it" in the architect's question and delegated the justification to the architect (review-architect-my0zktdm-2j-ne2u)
- [supports] Personal Harness architect review: The identifier is meant to name one text, and the journal is never rewritten, so duplicates stored by a client mistake would stay in it for good. A refusal shows the mistake at once, as the service already does for a reused changeId, and it is cheapest to add before any client exists.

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
  - developer Agustín Andreacchi approved adoption, evidence: Agustín Andreacchi chose "Refuse it" in the architect's question and delegated the justification to the architect (review-architect-my0zktdm-2j-ne2u)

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
