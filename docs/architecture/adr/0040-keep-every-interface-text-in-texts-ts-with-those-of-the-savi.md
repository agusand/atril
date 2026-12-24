<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:40@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0040: Keep every interface text in texts.ts, with those of the saving and the copies

## Status

- Status: adopted
- Revision: 1

## Context

This change adds about 110 lines of words to a file that was already near the size at which this project looks at a file.

## Decision

packages/web/src/texts.ts stays as one file, with the new `saving` and `copies` groups inside it, although it is past 300 lines.

## Rationale

The file has one reason to change: what the interface says. It is almost all a flat table grouped by screen, with a few small formatting functions, and the groups share helpers such as `number` and `changes`. The states and notices are checked against their types with `satisfies`, so its size hides no logic.

## Consequences

All the words are found and revised in one place. The file goes on growing with each screen, so this should be looked at again if a group gets rules of its own or a second language is wanted.

## Alternatives considered

- **Move the `saving` and `copies` groups, with `problems`, `moment` and `changes`, to packages/web/src/saving/texts.ts, and import them from the components of saving/**: It would split one table by size and not by reason to change, and leave two places in which to look for what the interface says.

## Evidence

- [supports] Personal Harness architect review: The file has one reason to change: what the interface says. It is almost all a flat table grouped by screen, with a few small formatting functions, and the groups share helpers such as `number` and `changes`. The states and notices are checked against their types with `satisfies`, so its size hides no logic.

## Policies

No policy applies: No policy in force speaks of the size of a file or of where the interface texts live; the matter comes from the oversized-file signal.

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1m87q7-23-dzfz
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1m87q7-23-dzfz
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
