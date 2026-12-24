<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:64@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0064: Keep the branch of the problem screen inside App, with its body in OnPaper

## Status

- Status: adopted
- Revision: 1

## Context

Decision 41 keeps App as one component of about 90 lines and says that a branch should be extracted if another kind of screen is added. This change adds the problem screen and the loading of the contents. App now has about 110 lines.

## Decision

App in packages/web/src/App.tsx stays as the one component that goes from an address to a screen, now also for a problem. The body of each screen is in its own component (InSession, OnPaper, Outside), and App keeps only the frame, the title, the header and the notices of each one.

## Rationale

What decision 41 wanted out of App is out: the acts and their ledge moved to InSession, and the problem is in OnPaper. The branch that remains is about 14 lines of wiring at the same level as the others, and it shares the header, the notices, the links and the program with them. Extracting it would give a component with one use and about ten props.

## Consequences

The way from an address to a screen is still read in one place. A branch with state of its own, or one more kind of screen, should be extracted with its frame.

## Alternatives considered

- **Create packages/web/src/InProblem.tsx with the whole `if (problem !== null)` branch of App (frame, title, Header, Elsewhere, Arriving and OnPaper), receiving the problem, the program, the contents, the keeper, the view, the header, the links, the title and the notices as props.**: It has a single use and would mostly move shared values into a long list of props, without making any rule simpler or easier to test.

## Evidence

- [supports] Personal Harness architect review: What decision 41 wanted out of App is out: the acts and their ledge moved to InSession, and the problem is in OnPaper. The branch that remains is about 14 lines of wiring at the same level as the others, and it shares the header, the notices, the links and the program with them. Extracting it would give a component with one use and about ten props.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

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
- Recorded by: agent review-architect-my1z043v-54-5c6z
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
