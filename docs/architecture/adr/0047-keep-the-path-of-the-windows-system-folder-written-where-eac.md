<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:47@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0047: Keep the path of the Windows system folder written where each program is run

## Status

- Status: adopted
- Revision: 1

## Context

The change adds two more uses of `join(process.env["SystemRoot"] ?? "C:\\Windows", "System32", ...)`: one for powershell.exe in deploy/src/menu.ts and one for rundll32.exe in deploy/src/cli.ts. deploy/src/windows-task.ts already has the same expression for schtasks.exe and conhost.exe. This meets the signal duplicated-knowledge.

## Decision

menu.ts and cli.ts build the System32 path from SystemRoot by themselves, as windows-task.ts already does with its private constant.

## Rationale

What is repeated is a stable fact of Windows in one expression, not a rule of Atril. It has no reason to change, so the copies cannot drift in a way that matters, and each use shows the whole path of the program that it runs.

## Consequences

The expression stays in three files of deploy. If finding a system program ever needs a rule of its own, such as a check or another folder, it gets one owner then.

## Alternatives considered

- **Export `system` from deploy/src/windows-task.ts, or move it to a new deploy/src/windows.ts, and import it in menu.ts and cli.ts in place of `join(process.env["SystemRoot"] ?? "C:\\Windows", "System32", ...)`.**: windows-task.ts owns the scheduled task and not the system folder, and a new module for one expression that does not change adds more to read than it saves.

## Evidence

- [supports] Personal Harness architect review: What is repeated is a stable fact of Windows in one expression, not a rule of Atril. It has no reason to change, so the copies cannot drift in a way that matters, and each use shows the whole path of the program that it runs.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1qdllf-2y-xlla
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1qdllf-2y-xlla
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
