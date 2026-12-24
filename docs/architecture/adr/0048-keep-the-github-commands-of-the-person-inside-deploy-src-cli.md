<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:48@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0048: Keep the GitHub commands of the person inside deploy/src/cli.ts

## Status

- Status: adopted
- Revision: 1

## Context

The change adds five short command functions to cli.ts, which is the entry point with the command table and one function for each command. The file passes the size at which this project looks at it (signals oversized-file and growing-composition-root).

## Decision

startRecovery, recoverFromGithub, connectGithub, sendNow and sendApart stay in deploy/src/cli.ts, although the file goes a little past 300 lines. What they do (connecting, sending, bringing back, warning) lives in deploy/src/github/.

## Rationale

The file keeps one reason to change: what each command asks, says and calls. The commands are already in a dispatch table, not in a chain of branches. The new functions only join modules of src/github with the shared recover, configOf and isConfirmed, so the rules of the copies are not mixed in.

## Consequences

cli.ts is read as the full list of what a person can do. If the GitHub commands grow rules of their own, or another group of commands arrives, the split has to be judged again.

## Alternatives considered

- **Move startRecovery, recoverFromGithub, connectGithub, sendNow and sendApart to a new deploy/src/github/commands.ts, and pass recover, configOf and the wording helpers to it from cli.ts.**: recoverFromGithub continues in recover, which stays in cli.ts, so the new module would import the entry point or receive its functions as parameters. That adds indirection for about 50 lines with a single caller.

## Evidence

- [supports] Personal Harness architect review: The file keeps one reason to change: what each command asks, says and calls. The commands are already in a dispatch table, not in a chain of branches. The new functions only join modules of src/github with the shared recover, configOf and isConfirmed, so the rules of the copies are not mixed in.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:10@2`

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
