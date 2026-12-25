<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:86@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0086: Keep the claim of outgoing questions inside talk.ts now that it has 543 lines

## Status

- Status: adopted
- Revision: 1

## Context

Decision 83 keeps talk.ts whole at about 464 lines and says that a new responsibility that does not need the open conversation should start in a file of its own. The file now has 543 lines. The draft of each tab did start in its own file (tab-draft.ts), but which tab holds a question that is going out was added to Talk, although those methods only use Kept and the claim.

## Decision

packages/web/src/tutor/talk.ts keeps the map of the questions that this tab holds (#own) and the methods #left, #have and #letGo, next to the state of the conversation. kept.ts stays as plain storage, without knowing about tabs.

## Rationale

It is about 25 lines, and every call is a step of the same life of a question that Talk drives: asking, hearing that it was sent, finishing, settling after a cut and giving it back to the field. The reason of decision 83, one owner for the transitions between asking, opening and losing the connection, still holds, and the races between tabs are tested through the public interface of Talk.

## Consequences

The size named in decision 83 is out of date: the file has 543 lines. If the rules of which tab has a question grow, for example with an expiry or with handing one over between tabs, they should move to kept.ts together with the claim, as tab-draft.ts already does for the draft.

## Alternatives considered

- **Move #own, #left, #have and #letGo from talk.ts to the class Kept in packages/web/src/tutor/kept.ts, pass claim to its constructor, and have Talk call kept.left(), kept.have(id) and kept.letGo(asked).**: It would take about 25 lines out of a file of 543 without separating a transition: Talk would still decide each moment in which a question is claimed or let go, and the behaviour is already pinned by tests.

## Evidence

- [supports] Personal Harness architect review: It is about 25 lines, and every call is a step of the same life of a question that Talk drives: asking, hearing that it was sent, finishing, settling after a cut and giving it back to the field. The reason of decision 83, one owner for the transitions between asking, opening and losing the connection, still holds, and the races between tabs are tested through the public interface of Talk.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my2s633c-83-l151
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my2s633c-83-l151
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
