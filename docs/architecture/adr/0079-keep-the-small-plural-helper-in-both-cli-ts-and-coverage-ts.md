<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:79@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0079: Keep the small plural helper in both cli.ts and coverage.ts

## Status

- Status: adopted
- Revision: 1

## Context

The change adds the same one-line function to cli.ts and coverage.ts, and a similar expression inside a sentence of compare.ts. This touches the signal duplicated-knowledge.

## Decision

The function `amount(count, noun)`, which writes a count with its noun in singular or plural, stays private in both cli.ts and coverage.ts, and compare.ts keeps its own inline plural.

## Rationale

It is wording of the output in English, not a rule of the content. It is one line, it has no reason to change, and a difference between the copies would only affect how one message reads.

## Consequences

Each module that prints stays independent of the others. If the messages are translated, or a noun needs an irregular plural, the three places have to be changed together, and that is the moment to give them one owner.

## Alternatives considered

- **Create packages/academic-content/src/amount.ts that exports `amount`, import it in cli.ts and coverage.ts in place of their private copies, and use it in describeAdditions of compare.ts.**: It adds a module and three imports for one line of wording that carries no knowledge of the domain and has no other natural owner in the package.

## Evidence

- [supports] Personal Harness architect review: It is wording of the output in English, not a rule of the content. It is one line, it has no reason to change, and a difference between the copies would only affect how one message reads.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:10@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my2nv309-73-xo04
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my2nv309-73-xo04
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
