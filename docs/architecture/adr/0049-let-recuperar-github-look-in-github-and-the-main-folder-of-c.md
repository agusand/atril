<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:49@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0049: Let recuperar --github look in GitHub and the main folder of copies, and not in the configured second folder

## Status

- Status: adopted
- Revision: 1

## Context

recover(home, copies) passes `copies ?? usual` as the only --second folder of the recover command of the service. If a person has both a second folder and GitHub, a better copy in the second folder is not considered in that run.

## Decision

With --github, the copy brought from GitHub takes the place of the configured second folder for that recovery. The configured second folder is compared only by recuperar without --github.

## Rationale

The person names the source with --github, and the feature is for someone who has one disk and no second folder. Before anything changes, the command says the date and the number of changes of the copy and what would be missing, and asks. What is there now is kept with another name.

## Consequences

Somebody with both places who wants the best of the second folder runs recuperar without --github. No copy is deleted in either case.

## Alternatives considered

- **Make the recover command of packages/server accept several --second folders, and in deploy/src/cli.ts pass both `usual` and the folder brought from GitHub.**: It changes the command contract of the service, which installed releases also have to understand, for a combination of places that the person of this project does not have.

## Evidence

- [supports] Personal Harness architect review: The person names the source with --github, and the feature is for someone who has one disk and no second folder. Before anything changes, the command says the date and the number of changes of the copy and what would be missing, and asks. What is there now is kept with another name.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1qq1ht-33-1abz
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1qq1ht-33-1abz
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
