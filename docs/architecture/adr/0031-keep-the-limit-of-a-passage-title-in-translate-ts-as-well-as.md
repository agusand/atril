<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:31@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0031: Keep the limit of a passage title in translate.ts as well as in the schema of the service

## Status

- Status: adopted
- Revision: 1

## Context

The schema refuses a longer title or one in several lines. The browser checks it before making the fact, so that such a place is recorded as the beginning of the text instead of being refused.

## Decision

`whereIs` in packages/web/src/saving/translate.ts keeps its own check of a passage title (one line, at most 300 characters), next to the `passage` schema of packages/server/src/study-state.ts.

## Rationale

It is one small, stable limit with one use in the browser, and the place where it is copied says that it is the limit of the study. If they ever differ, the shared changeRequest schema refuses the change before it is sent and the person is told, so the difference is not silent.

## Consequences

Whoever lowers the limit in the schema has to lower LONGEST_PASSAGE too. If the browser needs another limit of the schema, export the schemas of the values from server/protocol and use them.

## Alternatives considered

- **Export `placeValue` from packages/server/src/protocol.ts and, in `whereIs`, keep the passage only when `placeValue.safeParse({ where: referenceOf(session), passage: place }).success`, deleting LONGEST_PASSAGE.**: It widens the public protocol module and makes the pure translation run a schema for a single limit that rarely changes and whose mismatch is visible.

## Evidence

- [supports] Personal Harness architect review: It is one small, stable limit with one use in the browser, and the place where it is copied says that it is the limit of the study. If they ever differ, the shared changeRequest schema refuses the change before it is sent and the person is told, so the difference is not silent.

## Policies

No policy applies: No policy in the index speaks of a rule written in two places; the signal that applies is duplicated-knowledge.

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1e0szq-5x-hrp0
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1e0szq-5x-hrp0
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
