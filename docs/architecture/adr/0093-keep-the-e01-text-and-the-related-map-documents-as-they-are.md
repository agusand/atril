<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:93@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0093: Keep the E01 text and the related map documents as they are while the rewritten stage 1 plan carries the choice of books

## Status

- Status: adopted
- Revision: 1

## Context

Decision 55 settled this for stage 1 when the plan only ordered the same books more finely. The rewritten plan goes further: it adds a mechanics thread with two routes and two more free texts, makes most of Feynman I optional and drops Simmons chapter 4. The map still names Feynman I, Apostol I, Simmons and King as the books of E01.

## Decision

The reading plan of stage 1 holds the choice and order of its readings, including the books that E01 does not name: Dourmashkin, Kleppner and Kolenkow, Georgi, and Tong's Dynamics and Relativity. The E01 text in stages/01-05.md and the related entries of the curriculum README, the bibliography and coverage.md stay as they are until the map and the plans are brought together.

## Rationale

It is the same situation already accepted for stages 5, 6 and 7 in decisions 57, 58 and 66, where a plan replaced the books of its map entry. The plan is what the student follows, books-to-get.md already names the new books, and the difference is temporary.

## Consequences

The map and the plan name different books for stage 1 until they are brought together. The list of differences in 01-reading-plan-notes.md is the input for that work and has to stay complete.

## Alternatives considered

- **Rewrite the «Recorrido principal» table of E01 in stages/01-05.md with the new books and phases, and add Dourmashkin, Kleppner and Kolenkow, Georgi and Tong's Dynamics and Relativity to bibliography.md, coverage.md and the E01 row of the curriculum README.**: It would change the map for one stage only, while the other stages keep the same kind of difference by recorded decision, and before the person has seen the new plan.

## Evidence

- [supports] Personal Harness architect review: It is the same situation already accepted for stages 5, 6 and 7 in decisions 57, 58 and 66, where a plan replaced the books of its map entry. The plan is what the student follows, books-to-get.md already names the new books, and the difference is temporary.

## Policies

No policy applies: The applicable policies govern code, typing, tooling and abstractions; none covers which curriculum document carries the choice of books.

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my3gg371-aq-22us
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my3gg371-aq-22us
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
