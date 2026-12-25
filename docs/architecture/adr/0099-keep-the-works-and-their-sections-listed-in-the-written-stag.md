<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:99@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0099: Keep the works and their sections listed in the written stage 3, next to its 57 readings

## Status

- Status: adopted
- Revision: 1

## Context

Stage 3 now has phases and readings, so its list of works repeats by hand the sections of its activities. Decisions 89 and 94 accepted the same repetition only for stages 2 and 1. Decision 88 asks to check the works of a stage again when its phases are written.

## Decision

The stage fields-and-fourier keeps its `resources` with the `parts` of each book in program.yaml, although each reading already names its own sections in its activity file.

## Rationale

The reasons of decision 94 hold here. The application derives the books of a stage only from the main reading of each step, so without the list the free books with the role `alternative` (OpenStax and the 8.02 notes) would not appear among them, nor would Griffiths. The notes of the list also say which way is free and in which phases each book is used. The lists of Halliday, 8.02, Marsden-Tromba, OpenStax, Simmons, Lebl, Tong, Skinner and Feynman II were compared with the readings of this change, and they agree.

## Consequences

Whoever adds, moves or removes a section in a reading of stage 3 also updates the list of the stage. No check compares the two. If they drift, the reading stays right and only the summary of the books of the stage is wrong.

## Alternatives considered

- **In content/programs/physics-mathematics/program.yaml, remove `resources` from the stage fields-and-fourier, or only the `parts` of each entry, and let the application derive the sections from the activities**: With the present web, the first hides the free alternatives and the notes that help to choose, and the second shows every book as read whole. Deriving the list needs a change in the web, and this change is content only.

## Evidence

- [supports] Personal Harness architect review: The reasons of decision 94 hold here. The application derives the books of a stage only from the main reading of each step, so without the list the free books with the role `alternative` (OpenStax and the 8.02 notes) would not appear among them, nor would Griffiths. The notes of the list also say which way is free and in which phases each book is used. The lists of Halliday, 8.02, Marsden-Tromba, OpenStax, Simmons, Lebl, Tong, Skinner and Feynman II were compared with the readings of this change

## Policies

No policy applies: The active policies govern typing, abstractions, mutable state, language idiom and technical design in code. None covers whether a stage of the academic content repeats the sections that its readings name.

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my3map22-c6-q3x8
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my3map22-c6-q3x8
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
