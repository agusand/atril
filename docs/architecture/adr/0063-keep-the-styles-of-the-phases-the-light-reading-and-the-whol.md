<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:63@2 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0063: Keep the styles of the phases, the light reading and the whole library in problem.css until the new look

## Status

- Status: revoked
- Reason: The new look is here and each screen has its own stylesheet again, as decision 13 says.
- Revision: 2

## Context

Decision 13 gives each act or group of acts a stylesheet of its own, and route.css and library.css already exist. This change puts new rules of the route and of the library in problem.css, and a comment in route.css says so. The task states that a new look replaces the presentation later.

## Decision

packages/web/src/styles/problem.css holds the rules of the problem on paper, and also those of the light reading, of the phases and readings of the route (.phase, .closing, .readings, .reading-row, .change-of-book, .why-skip) and of the library shelf (.all-books). The rules of the old .bookcase stay unused in library.css.

## Rationale

The file has 42 lines, its first comment says most of what it holds, and route.css points to it. The stylesheets are what the new look replaces, so sorting these rules now would be work on code that is about to go. No behaviour depends on where they are.

## Consequences

Until the new look arrives, a change to the route or the library has to look in two stylesheets, and library.css keeps about ten rules that nothing uses. The new look has to go back to one stylesheet for each screen, as decision 13 says, and remove the .bookcase rules.

## Alternatives considered

- **Move .phase, .closing, .readings, .reading-row, .change-of-book and .why-skip, with their media queries, from problem.css to route.css. Move .all-books to library.css and delete the .bookcase rules there. Move .light-reading to read.css.**: It moves about 25 lines between files that the new look rewrites, and the order of the imports would have to be checked again for rules of equal specificity, with no change that the person can see.

## Evidence

- [supports] Personal Harness architect review: The file has 42 lines, its first comment says most of what it holds, and route.css points to it. The stylesheets are what the new look replaces, so sorting these rules now would be work on code that is about to go. No behaviour depends on where they are.

## Policies

No policy applies: No active policy sets how stylesheets are divided. The guideline comes from decision 13 and the structure-placement signal.

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1z043v-54-5c6z
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent el-gentleman
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
