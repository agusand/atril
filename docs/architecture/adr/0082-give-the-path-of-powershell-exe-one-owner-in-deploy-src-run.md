<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:82@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0082: Give the path of powershell.exe one owner in deploy/src/run.ts

## Status

- Status: adopted
- Revision: 1

## Context

Decision 47 kept the System32 expression in each file. This change needs powershell.exe in a third place, to end a tree of processes.

## Decision

menu.ts, github/warn.ts and run.ts use the constant POWERSHELL of deploy/src/run.ts. The other system programs keep their path written where they are run, as decision 47 says.

## Rationale

The full path of the same program was about to be written three times. run.ts is already the module for running other programs and is imported for other reasons, so no module is added for one expression, which was the reason of decision 47 against sharing it.

## Consequences

There is one place for the path of PowerShell. schtasks.exe, conhost.exe, rundll32.exe and the programs of connect.ts still build theirs.

## Alternatives considered

- **Remove POWERSHELL from run.ts and write the join of SystemRoot, System32, WindowsPowerShell, v1.0 and powershell.exe in run.ts, menu.ts and github/warn.ts.**: It repeats a five-part path three times and saves nothing, because the shared home already exists.

## Evidence

- [supports] Personal Harness architect review: The full path of the same program was about to be written three times. run.ts is already the module for running other programs and is imported for other reasons, so no module is added for one expression, which was the reason of decision 47 against sharing it.

## Policies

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
