<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:92@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0092: Keep the stage 1 gap tables inside each book's card file until the stage 1 plan is rewritten

## Status

- Status: adopted
- Revision: 1

## Context

The chapters/README.md defines a card as a description of a chapter. The four files also list which stage 1 problems and readings lack support, using the current problem and reading numbers. Some gaps, such as the rope on a curve and the pendulum's period, appear in more than one card file and in odd/research/audit-stage-1-readings.md. The plans and problems of stage 1 change later.

## Decision

Each of the four card files keeps its table 'Donde la etapa 1 pide algo que la ficha no sostiene', although it speaks of the plan and its problems rather than of the book, and overlaps with the stage 1 audit.

## Rationale

The tables are the direct input for correcting stage 1, each one is read next to the evidence that supports it, and today only stage 1 uses these cards. They are findings of a dated review, not a rule that something else reads.

## Consequences

When the stage 1 plan or its problems change, the same change must update or remove these tables, because their problem and reading numbers would go stale. If another stage starts to use the same cards, its gaps go in the notes of its own plan.

## Alternatives considered

- **Remove the table 'Donde la etapa 1 pide algo que la ficha no sostiene' from the four card files and put one merged table in docs/curriculum/physics-mathematics/stages/01-reading-plan-notes.md**: It would separate each gap from its evidence and build a merged table just before the plan it describes is rewritten.

## Evidence

- [supports] Personal Harness architect review: The tables are the direct input for correcting stage 1, each one is read next to the evidence that supports it, and today only stage 1 uses these cards. They are findings of a dated review, not a rule that something else reads.

## Policies

No policy applies: The eight applicable policies govern code, typing, tooling and abstractions; none covers where findings are placed in curriculum documents.

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my3dug69-ab-lj0s
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my3dug69-ab-lj0s
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
