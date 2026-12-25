<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:100@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0100: Keep the reading on the electric potential before the one on Gauss's law, with a warning for whoever reads Halliday

## Status

- Status: adopted
- Revision: 1

## Context

The person's own book, Halliday, is now what is studied, and it has Gauss's law (chapter 27) before the potential (chapter 28). The free way, 8.02, has the potential (chapter 3) before Gauss's law (chapter 4). The two ways share one list of steps, so one of them reads two chapters in the other order.

## Decision

Phase charges-at-rest keeps physics.electric-potential before physics.gauss-law, the order of the 8.02 notes, and the instructions of the first one tell whoever goes with Halliday to do the next reading first.

## Rationale

The order of the route is that of the only way that was tried from beginning to end. The other order for Halliday comes from its index, and nobody opened the book. The warning is at the start of the instructions of the first reading and again in the note of the resource of the second one, so whoever goes with Halliday sees it before opening chapter 28. Each reading is recorded on its own, so doing them in the other order loses no progress.

## Consequences

Whoever goes with Halliday does two readings in an order that is not that of the list, and the application goes on offering the potential first. If somebody opens Halliday 27 and 28 and confirms their order, or finds that 8.02 chapter 4 can be read before chapter 3, the order of the steps should be looked at again.

## Alternatives considered

- **In content/programs/physics-mathematics/program.yaml, phase charges-at-rest, put `- activity: physics.gauss-law` before `- activity: physics.electric-potential`, and move the warning, turned around for whoever goes with Liao, to the instructions of gauss-law.yaml**: It would take the tried way out of its order to follow one that is known only by its index, and it would need the same warning for the other book.

## Evidence

- [supports] Personal Harness architect review: The order of the route is that of the only way that was tried from beginning to end. The other order for Halliday comes from its index, and nobody opened the book. The warning is at the start of the instructions of the first reading and again in the note of the resource of the second one, so whoever goes with Halliday sees it before opening chapter 28. Each reading is recorded on its own, so doing them in the other order loses no progress.

## Policies

No policy applies: No active engineering policy covers the order of two readings in a phase of the academic content.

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
