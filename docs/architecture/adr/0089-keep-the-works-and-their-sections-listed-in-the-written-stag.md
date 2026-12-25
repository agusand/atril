<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:89@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0089: Keep the works and their sections listed in the written stage 2, next to its 65 readings

## Status

- Status: adopted
- Revision: 1

## Context

packages/academic-content/README.md says that, once activities are written, what each one uses goes in the activity and the stage keeps only its main works. Stage 1, also written, has no `resources`. Stage 2 repeats by hand the sections of Cline, Goldstein, Marsden–Tromba, Tong and others that its activities already list. The two lists differ in one place today: Cline 14.2 to 14.5, which physics.small-oscillations has only as reference.

## Decision

The stage analytical-mechanics keeps its `resources` with the full `parts` of each book in program.yaml, although each reading already names its own sections in its activity file.

## Rationale

The current application uses this list. `neededBy` in packages/web/src/study/shelves.ts shows the stage's works when there are any. Without them it derives the books only from the main reading of each step, so Goldstein, which has the role `alternative`, would not appear among the books of the stage. `Works` in packages/web/src/route/Route.tsx shows a work without `parts` as the whole book, so dropping only the parts would tell the person to read each book entire. The notes also say which book is the thread, which is free and which is not needed, and no activity holds that.

## Consequences

Whoever adds, moves or removes a section in a reading of stage 2 also has to update the list of the stage in program.yaml. No check compares the two. If they drift, the reading itself stays right, and only the summary of books of the stage is wrong.

## Alternatives considered

- **In content/programs/physics-mathematics/program.yaml, remove `resources` from the stage analytical-mechanics, or remove only the `parts` of each entry, and let the application derive the sections from the activities.**: With today's web, removing `resources` hides Goldstein and the notes that help to choose a book, and removing only `parts` shows every book as read whole. Deriving the list needs a change in the web first, and this commit is content only.

## Evidence

- [supports] Personal Harness architect review: The current application uses this list. `neededBy` in packages/web/src/study/shelves.ts shows the stage's works when there are any. Without them it derives the books only from the main reading of each step, so Goldstein, which has the role `alternative`, would not appear among the books of the stage. `Works` in packages/web/src/route/Route.tsx shows a work without `parts` as the whole book, so dropping only the parts would tell the person to read each book entire. The notes also say which book i

## Policies

No policy applies: The active policies govern typing, abstractions, mutable state, language idiom and technical design in code. None covers whether a stage of the academic content repeats the sections that its readings name.

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my3aqxzg-9m-mutd
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my3aqxzg-9m-mutd
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
