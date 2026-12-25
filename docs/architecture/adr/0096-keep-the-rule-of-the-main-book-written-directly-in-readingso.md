<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:96@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0096: Keep the rule of the main book written directly in readingsOfBooks and not through mainBookOf

## Status

- Status: adopted
- Revision: 1

## Context

The change removes readingsOf, which grouped the readings with mainBookOf, and groups them in one pass inside the study layer. The same one-expression rule, that the main book is the first of the list, is therefore read in shell/places.ts, study/route.ts and study/shelves.ts.

## Decision

readingsOfBooks in packages/web/src/study/shelves.ts takes the first book of a reading (reading.books[0]) by itself, as booksInOrder in study/route.ts already does, instead of calling mainBookOf of shell/places.ts.

## Rationale

mainBookOf belongs to shell and also composes the words of what is read, which is work that the grouping does not need. No file of study imports from shell, and calling it from there would turn that dependency around. What is repeated is one array access whose order is fixed by the data type, not a rule with branches.

## Consequences

If the main book stops being the first of the list, three places change: mainBookOf, booksInOrder and readingsOfBooks. The study layer stays independent of shell, and the grouping does not build text for each reading.

## Alternatives considered

- **Add to packages/web/src/study/route.ts `export const firstBookOf = ({ reading }: Pick<Step, "reading">): Book | undefined => (reading?.kind === "book" ? reading.books[0] : undefined);` and use it in readingsOfBooks, booksInOrder and mainBookOf**: It adds a name and edits two files that this change does not need to touch, to save one array access. booksInOrder also needs the whole list of books, so it would still read it by itself.

## Evidence

- [supports] Personal Harness architect review: mainBookOf belongs to shell and also composes the words of what is read, which is work that the grouping does not need. No file of study imports from shell, and calling it from there would turn that dependency around. What is repeated is one array access whose order is fixed by the data type, not a rule with branches.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:10@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my3ix985-bd-huww
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my3ix985-bd-huww
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
