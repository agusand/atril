<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:43@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0043: Keep the rule of where an attempt's answer can be opened in both Attempt.tsx and study/home.ts

## Status

- Status: adopted
- Revision: 1

## Context

Attempt.tsx offers the answer of an attempt only when the book does not say where it is answered. actToResume needs the reverse of that fact, so that an answer opened outside the act of comparing does not count as something done there.

## Decision

didSomethingIn in packages/web/src/study/home.ts works out by itself, from reading.asked, which answers can only be opened in the act of comparing. Attempt.tsx keeps its own check of reading.asked to decide whether it offers the answer.

## Rationale

Each side is one short lookup over the same declared field, and they ask different things: one needs the span, to name its pages, and the other only needs membership, over attempts and guides together. If they drift apart, a step opens at the reading instead of at the comparison, or the other way round. Nothing is lost or locked, and the comment in home.ts states the dependency.

## Consequences

Whoever changes where Attempt.tsx or ReadText.tsx offers an answer has to look at didSomethingIn too. A third place that needs the rule is the moment to give it one owner in study/asked.ts.

## Alternatives considered

- **Add to packages/web/src/study/asked.ts a function that returns the span where a book answers a prompt, or undefined, and use it in Attempt.tsx (answeredAt) and in the 'comparar' case of didSomethingIn.**: It would only wrap a one-line find over a typed field, and the two callers use its result differently, so it saves little and adds one more name to follow.

## Evidence

- [supports] Personal Harness architect review: Each side is one short lookup over the same declared field, and they ask different things: one needs the span, to name its pages, and the other only needs membership, over attempts and guides together. If they drift apart, a step opens at the reading instead of at the comparison, or the other way round. Nothing is lost or locked, and the comment in home.ts states the dependency.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:10@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1owgwe-2n-s5nf
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1owgwe-2n-s5nf
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
