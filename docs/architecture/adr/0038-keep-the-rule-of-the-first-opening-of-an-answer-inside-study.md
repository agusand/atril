<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:38@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0038: Keep the rule of the first opening of an answer inside study.ts

## Status

- Status: adopted
- Revision: 1

## Context

The commit adds to Study the rule that picks, for each prompt or question, the first opening since its activity was begun again. The file was already over about 300 lines and grows by about 30. The queries over the journal went to personal-store.ts, under the criterion of decisions 5, 27 and 37.

## Decision

\#answersIn and #restartOfAsker stay as private methods of Study in packages/server/src/study.ts, although the file is over the guideline of about 300 lines.

## Rationale

The rule joins the journal with the content, which is the one responsibility of Study. It uses the same private helpers as the texts and the restarts (#followerOf, #withWhatIsAsked, #restarts) and has one caller. Both methods are short and at one level.

## Consequences

How something recorded reaches the place where it is shown today stays in one class. The file keeps growing, and should be split if it takes on a responsibility other than joining the content with what is recorded.

## Alternatives considered

- **Move #answersIn and #restartOfAsker to a new packages/server/src/openings.ts that receives the openings, the restarts, the content and the functions that #followerOf and #withWhatIsAsked return.**: It would expose private helpers of Study for a single caller, and separate this rule from the ones for texts and restarts that it must follow.

## Evidence

- [supports] Personal Harness architect review: The rule joins the journal with the content, which is the one responsibility of Study. It uses the same private helpers as the texts and the restarts (#followerOf, #withWhatIsAsked, #restarts) and has one caller. Both methods are short and at one level.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:10@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1kogip-1p-xlqa
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1kogip-1p-xlqa
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
