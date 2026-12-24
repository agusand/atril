<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:42@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0042: Keep one walk over the versions of a text, with a flag for going past deletions

## Status

- Status: adopted
- Revision: 1

## Context

The wordings of a text stop at a deletion. The times of a text now have to go past it, so that the very same words brought back keep their earlier time. The change turns the shared constant TEXT_VERSIONS into a function with a boolean argument, which the signal many-parameters asks to look at.

## Decision

textVersions(isPastDeletions) in packages/server/src/personal-store.ts stays as one function that builds the recursive query, evaluated once for WORDINGS and once for TEXT_TIMES.

## Rationale

Both variants follow the same links (undoes with new_source, based_on, and the same reference) and differ only in whether they continue at a deletion. The function is private to the module, has exactly two callers next to it, and the boolean is a literal in each, so no input reaches the SQL text.

## Consequences

The rule that follows the links between versions has one owner. A third way of walking them would be the moment to replace the flag with something more explicit.

## Alternatives considered

- **Replace textVersions(isPastDeletions) with two separate constants, WORDING_VERSIONS and TIME_VERSIONS, each with its complete recursive query.**: It would remove the flag, but it would write the same rule for following undoes and based_on twice, and a correction in one could be missed in the other.

## Evidence

- [supports] Personal Harness architect review: Both variants follow the same links (undoes with new_source, based_on, and the same reference) and differ only in whether they continue at a deletion. The function is private to the module, has exactly two callers next to it, and the boolean is a literal in each, so no input reaches the SQL text.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:10@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1oj3g4-2i-bj7e
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1oj3g4-2i-bj7e
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
