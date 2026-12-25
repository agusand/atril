<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:94@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0094: Keep the works and their sections listed in the rewritten stage 1, next to its 92 readings

## Status

- Status: adopted
- Revision: 1

## Context

Until now stage 1 had no `resources`. The rewritten stage has eight works and lets the person choose between Dourmashkin and Kleppner, so it repeats by hand sections that its activities already list. Decision 89 accepted the same repetition for stage 2 only.

## Decision

The stage reading-physics-again has `resources` with the `parts` of each book in program.yaml, although each reading already names its own sections in its activity file. Sections that a reading only offers as supplementary, such as Georgi 5.1 and 5.2 and Simmons § 6, are not in the list of the stage.

## Rationale

The reasons of decision 89 hold here too. Without the list, the application derives the books of a stage only from the main reading of each step, so Kleppner, which has the role `alternative`, would not appear among them. A work without `parts` is shown as the whole book. The notes of the list also help to choose a book. The lists of Dourmashkin, Kleppner, Tong and Georgi were compared with the readings in this change, and only the supplementary Georgi sections are missing.

## Consequences

Whoever adds, moves or removes a section in a reading of stage 1 also updates the list of the stage. No check compares the two. If they drift, the reading stays right and only the summary of books of the stage is wrong.

## Alternatives considered

- **In content/programs/physics-mathematics/program.yaml, remove `resources` from the stage reading-physics-again, or only the `parts` of each entry, and let the application derive the sections from the activities.**: With the present web, the first hides Kleppner and the notes that help to choose, and the second shows every book as read whole. Deriving the list needs a change in the web, and this commit is content only.

## Evidence

- [supports] Personal Harness architect review: The reasons of decision 89 hold here too. Without the list, the application derives the books of a stage only from the main reading of each step, so Kleppner, which has the role `alternative`, would not appear among them. A work without `parts` is shown as the whole book. The notes of the list also help to choose a book. The lists of Dourmashkin, Kleppner, Tong and Georgi were compared with the readings in this change, and only the supplementary Georgi sections are missing.

## Policies

No policy applies: The active policies govern typing, abstractions, mutable state, language idiom and technical design in code. None covers whether a stage of the academic content repeats the sections that its readings name.

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my3gu33d-ay-pbbm
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my3gu33d-ay-pbbm
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
