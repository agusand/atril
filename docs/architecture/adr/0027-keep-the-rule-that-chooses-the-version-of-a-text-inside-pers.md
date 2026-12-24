<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:27@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0027: Keep the rule that chooses the version of a text inside personal-store.ts

## Status

- Status: adopted
- Revision: 1

## Context

The commit adds to packages/server/src/personal-store.ts the rule that decides whether a change of a text edits it or is kept apart. Decision architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:5 keeps the file whole while it has one responsibility. The same commit moves to admission.ts the rules that depend on the content and its ledger.

## Decision

\#versionFor and #apartFrom stay as private methods of PersonalStore, next to the rule of undo, although the file is well over the size that decision 5 described.

## Rationale

The rule depends only on the journal and the current state, not on the content. It has to run in the same transaction as the write, and it compares sources as the rule of undo in the same class does. It is short and has one caller, so the file still has one reason to change: how the journal and the current state are stored and read.

## Consequences

The rules about the journal stay in one place and those about the content in admission.ts. The file keeps growing. It should be split if it takes on a responsibility outside the journal, such as synchronization between devices.

## Alternatives considered

- **Move #versionFor and #apartFrom to a new packages/server/src/text-versions.ts that receives functions to read a change, the current value and the origin of a version.**: It would expose private rows and sources of the store for a single caller, and would separate two rules that rest on the same comparison of sources.

## Evidence

- [supports] Personal Harness architect review: The rule depends only on the journal and the current state, not on the content. It has to run in the same transaction as the write, and it compares sources as the rule of undo in the same class does. It is short and has one caller, so the file still has one reason to change: how the journal and the current state are stored and read.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1bj1o2-5i-783l
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1bj1o2-5i-783l
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
