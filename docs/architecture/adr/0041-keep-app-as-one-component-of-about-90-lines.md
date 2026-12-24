<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:41@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0041: Keep App as one component of about 90 lines

## Status

- Status: adopted
- Revision: 1

## Context

This change adds the opening phase, the notices of the saving and the state of what is saved to App. That takes the function slightly past the 50-80 lines at which the long-function signal asks for a look.

## Decision

The App function in packages/web/src/App.tsx stays as one component that reads the view of the keeper, resolves the address and chooses between the opening, the home or route, and the session.

## Rationale

It has one level of abstraction: it wires the address and the view of the keeper to the screens, with one early return for each case. The rules of the saving live in keeper.ts, view.ts and copies-state.ts, and each notice is its own component. The three branches share the address, the links, the mood and the notices, so splitting them would mostly move those values into long lists of props.

## Consequences

The way from an address to a screen is read in one place. If another phase or kind of screen is added, or a branch gets state of its own, that branch should be extracted.

## Alternatives considered

- **Extract the home and route branch and the session branch of App into two components, Outside and InSession, that receive the view, the keeper, the links, the mood and the notices as props**: Each would have one use and about ten props, and no rule would become simpler or easier to test.

## Evidence

- [supports] Personal Harness architect review: It has one level of abstraction: it wires the address and the view of the keeper to the screens, with one early return for each case. The rules of the saving live in keeper.ts, view.ts and copies-state.ts, and each notice is its own component. The three branches share the address, the links, the mood and the notices, so splitting them would mostly move those values into long lists of props.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1mixby-27-jdgl
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1mixby-27-jdgl
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
