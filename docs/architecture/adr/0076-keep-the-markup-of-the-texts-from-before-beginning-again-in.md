<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:76@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0076: Keep the markup of the texts from before beginning again in each of the three screens that show them

## Status

- Status: adopted
- Revision: 1

## Context

This change adds the third copy, in the doubts of a light reading, and restyles the other two. Each copy is one line of JSX inside a Fold.

## Decision

OnPaper.tsx, ReadLight.tsx and Hand.tsx each write their own list of the earlier texts: the words, when they were written, and Reworded.

## Rationale

What could go wrong is already in one place: Reworded says how a question changed, texts.hand.writtenOn says the date, and translate.ts and session-state.ts decide which texts are earlier. Only the order of three elements is repeated, and the drawer of a session also puts the question above each text.

## Consequences

A change in how an earlier text looks is made in three files. If one of them gets an action or a rule of its own, such as bringing a text back, that is the moment to extract the component.

## Alternatives considered

- **Create packages/web/src/saving/EarlierTexts.tsx with the Fold and its list, taking the name, the earlier texts and an optional heading for each text, and use it in OnPaper.tsx, ReadLight.tsx and Hand.tsx**: It would save two lines of markup and add a component with an optional heading that only the drawer uses, without gathering any rule.

## Evidence

- [supports] Personal Harness architect review: What could go wrong is already in one place: Reworded says how a question changed, texts.hand.writtenOn says the date, and translate.ts and session-state.ts decide which texts are earlier. Only the order of three elements is repeated, and the drawer of a session also puts the question above each text.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:10@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my23dtk5-60-ykju
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my23dtk5-60-ykju
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
