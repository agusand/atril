<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:83@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0083: Keep talk.ts whole as the one owner of the state of the conversation with the tutor

## Status

- Status: adopted
- Revision: 1

## Context

The file is born above the size at which this project looks at a file (about 300 lines). The pure rules are already apart: live.ts (order of an answer and standing), question.ts, kept.ts, spot.ts and tutor-service.ts.

## Decision

packages/web/src/tutor/talk.ts stays as one class of about 464 lines that owns the view of the panel: the state of the tutor, the open conversation, the list, and the question that is going out.

## Rationale

What is left are transitions over one shared state: the view, the turn that discards late answers, the connection and the timer. Opening, asking, finding out what became of a question and deleting all read and change the same open conversation, so a split would pass that state between classes without separating a reason to change.

## Consequences

The races between opening, asking and losing the connection are read in one place and tested through one public interface. A new responsibility that does not need the open conversation should start in a file of its own.

## Alternatives considered

- **Move showList, erase and bringBack, with list, erased and eraseProblem, from talk.ts to a new class in packages/web/src/tutor/past-talks.ts, which Panel and Past would subscribe to.**: Deleting the open conversation has to begin another one and change the mode of the panel, so the new class would need callbacks into Talk, and the panel two subscriptions, to move about 40 lines.

## Evidence

- [supports] Personal Harness architect review: What is left are transitions over one shared state: the view, the turn that discards late answers, the connection and the timer. Opening, asking, finding out what became of a question and deleting all read and change the same open conversation, so a split would pass that state between classes without separating a reason to change.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my2ox7ci-7g-bpcg
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my2ox7ci-7g-bpcg
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
