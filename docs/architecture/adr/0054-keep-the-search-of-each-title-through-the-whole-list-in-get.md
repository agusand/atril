<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:54@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0054: Keep the search of each title through the whole list in GET /programs/:program

## Status

- Status: adopted
- Revision: 1

## Context

http.ts now calls nameIn(all, reference) for each reference of the scope, where before it read the Map directly. nameIn searches the list linearly, and the scope holds the activities, editions, parts, concepts and problems of one program.

## Decision

The route names each thing of a program with nameIn over the list of all its titles, so the work grows with the square of the number of things that the program covers.

## Rationale

The size is bounded by the hand-written content of one program, the service has one user, and each step is only a comparison of short strings in memory. Reusing nameIn keeps one rule for the name of a problem.

## Consequences

The request stays correct and its cost is small at the size of a program written by hand. If a program comes to cover many thousands of parts, or this request is measured as slow, this line is the first to change.

## Alternatives considered

- **In packages/server/src/http.ts remove `all` and write `const named = scope.map((reference) => { const title = titles.get(reference); return { reference, title: title === undefined ? reference : nameIn([{ reference, title }], reference) ?? reference }; });`.**: It gives the same answer, and no measurement shows a cost that a person would notice at the present volume.

## Evidence

- [supports] Personal Harness architect review: The size is bounded by the hand-written content of one program, the service has one user, and each step is only a comparison of short strings in memory. Reusing nameIn keeps one rule for the name of a problem.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1wnnxg-44-8b8a
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1wnnxg-44-8b8a
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
