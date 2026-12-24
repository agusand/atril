<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:25@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0025: Translate what the service says with a table of sentences in deploy

## Status

- Status: adopted
- Revision: 1

## Context

The commands of the service speak English and the person who uses the deployment reads Spanish. The deployment uses each release only through its commands and its address.

## Decision

deploy/src/spanish.ts recognises the English sentences of the service commands and gives them in Spanish. What it does not know is shown as it is.

## Rationale

The table is in one file, a sentence that is not known is shown and not hidden, and a test compares the main recovery sentences with the real service.

## Consequences

A change of wording in packages/server/src/cli.ts can need a change in spanish.ts. Sentences that no test covers would appear in English until someone notices.

## Alternatives considered

- **Add a machine-readable output with codes to the commands of packages/server and translate the codes**: It widens the public contract of the service for a single consumer, and the present cost of a missed sentence is only a line in English.

## Evidence

- [supports] Personal Harness architect review: The table is in one file, a sentence that is not known is shown and not hidden, and a test compares the main recovery sentences with the real service.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:10@2`

## Authority and approval

- Level: 2
- Derived level: 2
- Factors: impact low, reversibility low, uncertainty medium, scope low
- Retroactive: no
- Decided by: agent review-architect-my1ax4va-59-i04h
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1ax4va-59-i04h
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
