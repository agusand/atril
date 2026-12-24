<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:21@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0021: Keep the equivalence levels written out in the HTTP protocol

## Status

- Status: adopted
- Revision: 1

## Context

The same three levels are in packages/academic-content/src/schema/changes.ts and in its published changes.schema.json. protocol.ts has to be importable by a browser, and the code of academic-content reads files, so the enum of that package cannot be imported there.

## Decision

suggestionsAnswer in packages/server/src/protocol.ts lists the levels of equivalence (full, partial, none) itself, instead of deriving them from academic-content.

## Rationale

The answer is a versioned wire contract, so its values are better stated explicitly. A new level would be a change of the protocol that clients have to know about. Deriving the levels from the JSON schema would lose the literal types, because TypeScript reads a JSON import as string[].

## Consequences

If academic-content adds a level, protocol.ts has to be changed too. Until then GET /suggestions would answer 500 for a suggestion with that level, because the answer is validated before it is sent.

## Alternatives considered

- **In packages/server/src/protocol.ts, import academic-content/schemas/changes.schema.json and build the equivalence schema from the enum in it, instead of z.enum(["full", "partial", "none"]).**: The values would be typed as string instead of the three literals, and the wire contract would change silently with the content format, to save one line of a small and stable set.

## Evidence

- [supports] Personal Harness architect review: The answer is a versioned wire contract, so its values are better stated explicitly. A new level would be a change of the protocol that clients have to know about. Deriving the levels from the JSON schema would lose the literal types, because TypeScript reads a JSON import as string[].

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:8@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my19cv4i-4w-vwfq
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my19cv4i-4w-vwfq
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
