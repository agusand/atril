<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:77@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0077: A cancel while the engine is being reset waits for that reset, up to replyMs

## Status

- Status: adopted
- Revision: 1

## Context

Cancelling while the engine starts returns at once, and cancelling once the prompt was sent is bounded by cancelMs (5 s). Between the two, #beginAgain makes five control requests that do not reach the model, each with a deadline of replyMs (20 s). Engine.answer reads signal.aborted only after them.

## Decision

Engine.answer does not pass the cancel signal to #beginAgain. A question cancelled during new_session, set_model, set_thinking_level, get_state or the reach check ends when those requests end or when one of them passes its deadline.

## Rationale

A healthy engine answers these requests without asking the model, so the wait is only noticeable with a hung engine, and the first missed deadline fails the client and ends it. Nothing goes out to the model in that window. The five steps set and check the locks, so running them as one uninterrupted sequence keeps two resets from interleaving on the same engine.

## Consequences

With an engine that hangs in the reset, a cancel can take about 20 s to be confirmed instead of 5 s, and Tutor.close() waits the same before it closes the engine. The caller has to bound its own shutdown if it needs less.

## Alternatives considered

- **Pass signal to #beginAgain in packages/tutor/src/engine/engine.ts and, when it aborts, give the pending request cancelMs and then close the engine**: It adds another cancellation path and discards an engine that takes several seconds to start, to shorten a wait that is already bounded and only appears when the engine hangs on a request that does not use the model.

## Evidence

- [supports] Personal Harness architect review: A healthy engine answers these requests without asking the model, so the wait is only noticeable with a hung engine, and the first missed deadline fails the client and ends it. Nothing goes out to the model in that window. The five steps set and check the locks, so running them as one uninterrupted sequence keeps two resets from interleaving on the same engine.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my2mmrep-6r-f5ky
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my2mmrep-6r-f5ky
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
