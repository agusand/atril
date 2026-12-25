<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:95@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0095: Let the good hints go first when a rewritten statement leaves the old ones on a wrong road

## Status

- Status: adopted
- Revision: 1

## Context

The study records only the position of the last hint opened (packages/web/src/saving/translate.ts), and the tutor context derives the opened and closed hints from those positions (packages/server/src/tutor-context.ts). The rewritten stage 1 statements now give the steps that the first hints asked the person to deduce.

## Decision

The rule that hints are only added at the end has one exception, written in content/README.md: when the statement changed so much that the first hints lead down a road it no longer asks for, the good hints go first, the old ones follow, and the count stays the same. It is applied to hearth-age, stopped-moon and one-g-trip-to-alpha-centauri.

## Rationale

Hints open one at a time from the first, so useful hints placed at the end are reached only after misleading ones, by everybody who comes later. The harm of reordering is limited to whoever had already opened hints in these three problems. The count is unchanged in all three (5, 4 and 6), so every recorded position stays valid.

## Consequences

For someone who had opened hints before the change, the application, the export and the tutor will take the new texts at those positions as opened, although that person read other texts. No answer, mark or progress is lost. Any other reorder of published hints stays forbidden.

## Alternatives considered

- **Restore the previous order of hints in the three exercises, append the new hints after the last one, and remove the 'One exception' paragraph from content/README.md.**: It keeps the record of opened hints exact for a few past openings, but sends every future person who is stuck down the road that the statement abandoned before reaching the useful hints.

## Evidence

- [supports] Personal Harness architect review: Hints open one at a time from the first, so useful hints placed at the end are reached only after misleading ones, by everybody who comes later. The harm of reordering is limited to whoever had already opened hints in these three problems. The count is unchanged in all three (5, 4 and 6), so every recorded position stays valid.

## Policies

No policy applies: The applicable policies govern code, typing, abstractions and tooling; none of them governs the order of hints in academic content.

## Authority and approval

- Level: 2
- Derived level: 2
- Factors: impact low, reversibility medium, uncertainty low, scope low
- Retroactive: no
- Decided by: agent review-architect-my3hh513-b5-stsw
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my3hh513-b5-stsw
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
