<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:60@2 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0060: Stages 3 to 6 enter content/ with the works of the old map tables (Griffiths and Olver; Pugh; Callen, Kardar, Blitzstein–Hwang and Wasserman; Shankar, Kardar and Norsen). Their newer reading plans say

## Status

- Status: superseded by [ADR 0088](0088-stages-3-to-6-of-content-list-the-works-of-their-reviewed-re.md)
- Revision: 2

## Context

The architect (review-architect-my1ylo5x-4z-7s09) asked: Stages 3 to 6 enter content/ with the works of the old map tables (Griffiths and Olver; Pugh; Callen, Kardar, Blitzstein–Hwang and Wasserman; Shankar, Kardar and Norsen). Their newer reading plans say that most of these books are not needed and replace them with owned or free texts. Decisions 56 to 58 accepted that difference only until the table or content/ was updated, and this commit is that update. How should content/ show these four stages until task T17 writes their phases? Options: Keep the works of the map and say in each of the four stages that a newer plan changes them; Replace now the resources of the four stages with the works of their reading plans; Leave the four stages as they are.

## Decision

Keep the works of the map and say in each of the four stages that a newer plan changes them

## Rationale

Justification of the architect (review-architect-my1ylo5x-4z-7s09), delegated by the developer: A short note in four places prevents the real harm, buying a book that the plan no longer uses, without rewriting now what T17 will write in phases once the owned editions are confirmed.

## Consequences

The learner is warned before getting a book that the plan no longer asks for. The commit stays small, and T17 replaces the lists when it writes the phases.

## Alternatives considered

- **Replace now the resources of the four stages with the works of their reading plans**: content/ and the plans agree at once and follow the rule of reading owned books first. It is a large change with many new works in the catalogue, it rests on owned editions that are still unconfirmed, and T17 will rewrite the same stages in phases.
- **Leave the four stages as they are**: Nothing to do now. Until T17 reaches each stage, the program names as main works books that its own plans mark as 'No hace falta', with nothing that says so, and the learner may buy one.

## Evidence

- [supports] Personal Harness architect question dialog: Agustín Andreacchi chose "Keep the works of the map and say in each of the four stages that a newer plan changes them" in the architect's question and delegated the justification to the architect (review-architect-my1ylo5x-4z-7s09)
- [supports] Personal Harness architect review: A short note in four places prevents the real harm, buying a book that the plan no longer uses, without rewriting now what T17 will write in phases once the owned editions are confirmed.

## Policies

No policy applies: The architect's question cites design principles, not engineering policies: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:56, architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:57, architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:58, duplicated-knowledge, docs/curriculum/physics-mathematics/stages/03-reading-plan.md:20-21, 04-reading-plan.md:18, 05-readi.

## Authority and approval

- Level: 3
- Factors: not given
- Retroactive: no
- Decided by: developer Agustín Andreacchi
- Owned by role: developer
- Validation: not-required
- Approvals:
  - developer Agustín Andreacchi approved adoption, evidence: Agustín Andreacchi chose "Keep the works of the map and say in each of the four stages that a newer plan changes them" in the architect's question and delegated the justification to the architect (review-architect-my1ylo5x-4z-7s09)

## Supersession chain

- Supersedes: none
- Superseded by: [ADR 0088](0088-stages-3-to-6-of-content-list-the-works-of-their-reviewed-re.md)

## Provenance

- Origin: architecture
- Recorded by: developer Agustín Andreacchi
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
