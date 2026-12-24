<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:10@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0010: Keep the suggestion rules of texts and of states as two short functions

## Status

- Status: adopted
- Revision: 1

## Context

The change adds a second consumer of the ledger. The choice between retired and unknown, and the grouping of successors by reason, are now written in both functions, about six lines each. This touches the signal duplicated-knowledge. The rules that carry real knowledge, what obstructs a step and which decision applies, were already extracted and have one owner.

## Decision

followText in text-carry.ts and suggestionsAbout in carry-over.ts each turn a resolution of the ledger into suggestions (retired or unknown, and grouping by reason). They share only Decisions, obstacleOf and the Suggestion types.

## Rationale

The two walks differ on purpose: states compete and merge, while texts never compete and keep a decision since their first change. What remains in common is a small mapping into a typed result, so the compiler checks the reasons in both places. Each function reads whole without the other.

## Consequences

A change in how retired or unknown identifiers are reported must be made in both functions. The tests of states and of texts each pin their own side. A third kind of record that follows the ledger would justify extracting the mapping.

## Alternatives considered

- **Export from carry-over.ts a function suggestionsFor(state, resolution, isOpen, reasonAt) that returns the retired or unknown suggestion, or the successors grouped by reason, and call it from suggestionsAbout and followText.**: It would need callbacks for whether something remains, whether it was dismissed and the reason at each successor, and followText also needs the ungrouped list for waits. The indirection costs more than the few lines it removes.

## Evidence

- [supports] Personal Harness architect review: The two walks differ on purpose: states compete and merge, while texts never compete and keep a decision since their first change. What remains in common is a small mapping into a typed result, so the compiler checks the reasons in both places. Each function reads whole without the other.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:10@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my108ksw-2o-icd9
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my108ksw-2o-icd9
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
