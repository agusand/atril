<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:46@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0046: Let the person choose whether the scheduled task of Atril has a logon trigger

## Status

- Status: adopted
- Revision: 1

## Context

Decision 24 (architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:24) records the start at logon as a fact. The person now chooses between that and starting by hand, so that nothing takes memory while they do not study.

## Decision

Atril is always run by the per-user scheduled task and its supervisor. The task has a logon trigger only when the person chose to start with Windows. Otherwise the same task is run on demand from the Start menu or a command. This refines decision 24, which says that Atril starts at logon.

## Rationale

The reasons of decision 24 still hold: no administrator rights, no window, a start at any time and a bounded supervisor. Only the trigger varies, so both ways share one mechanism, one stop order and one recovery path.

## Consequences

The start mode lives in config.json as `startsWithWindows`, and `configurar --inicio` registers the task again. By hand, Atril cannot be opened from other devices while it is off, and an update or going back starts it only to check the release. Stopping it makes a copy of the study.

## Alternatives considered

- **In by-hand mode, register no task and have the Start menu shortcut launch `atril.mjs supervise` directly**: It would add a second way to start with its own handling of the window and of the life of the process, while the task already starts it without a window and ignores a second start.

## Evidence

- [supports] Personal Harness architect review: The reasons of decision 24 still hold: no administrator rights, no window, a start at any time and a bounded supervisor. Only the trigger varies, so both ways share one mechanism, one stop order and one recovery path.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 2
- Derived level: 2
- Factors: impact medium, reversibility low, uncertainty low, scope low
- Retroactive: no
- Decided by: agent review-architect-my1q6tgo-2u-p2p2
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1q6tgo-2u-p2p2
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
