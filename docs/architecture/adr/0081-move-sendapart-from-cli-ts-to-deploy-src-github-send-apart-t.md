<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:81@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0081: Move sendApart from cli.ts to deploy/src/github/send-apart.ts

## Status

- Status: adopted
- Revision: 1

## Context

Decision 48 kept sendApart in cli.ts while it only joined modules of src/github. It now has a time limit, runs the sending in another process, ends it with its children and writes down the failure.

## Decision

The logic of the unattended sending lives in deploy/src/github/send-apart.ts, and cli.ts keeps only the `send-copies` entry that calls it and sets the exit code. The other GitHub commands named in decision 48 stay in cli.ts.

## Rationale

Decision 48 says that the split has to be judged again if the GitHub commands grow rules of their own, and sendApart has. The new module needs nothing from cli.ts, so the indirection that decision 48 rejected does not appear, and the function can be tested with its own signal and clock.

## Consequences

cli.ts is still the full list of commands and gets smaller. Decision 48 stays valid for startRecovery, recoverFromGithub, connectGithub and sendNow. dataOf and noteFailure are exported from send.ts.

## Alternatives considered

- **Keep the whole sendApart function, with its limit and its record of the failure, in deploy/src/cli.ts and delete deploy/src/github/send-apart.ts.**: The entry point would hold rules of the sending, and importing it from a test runs the command line.

## Evidence

- [supports] Personal Harness architect review: Decision 48 says that the split has to be judged again if the GitHub commands grow rules of their own, and sendApart has. The new module needs nothing from cli.ts, so the indirection that decision 48 rejected does not appear, and the function can be tested with its own signal and clock.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:10@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my2ofz70-79-xlxq
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my2ofz70-79-xlxq
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
