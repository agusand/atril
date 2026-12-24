<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:24@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0024: Start Atril with a per-user scheduled task and a supervisor of its own

## Status

- Status: adopted
- Revision: 1

## Context

The service has to start with the session on one Windows computer, without administrator rights and without a window, and be started again by a command. The comparison is only in deploy/README.md.

## Decision

Atril starts at logon from a scheduled task of the user, which runs Node inside `conhost.exe --headless`. A small supervisor in deploy/ restarts the service, with a limit of five falls in a row.

## Rationale

The task needs no administrator rights or new dependency, runs as the person who owns the study, and can be started without opening a session. Windows only sees conhost end, so restarting belongs to the supervisor, which is bounded and tested.

## Consequences

The deployment is only for Windows and depends on an option of conhost that is not documented. If Windows removes it, only the action in windows-task.ts has to change.

## Alternatives considered

- **Install it as a Windows service, or start it from the Startup folder**: A Windows service needs an administrator and another account. The Startup folder cannot start it again without opening a session.

## Evidence

- [supports] Personal Harness architect review: The task needs no administrator rights or new dependency, runs as the person who owns the study, and can be started without opening a session. Windows only sees conhost end, so restarting belongs to the supervisor, which is bounded and tested.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 2
- Derived level: 2
- Factors: impact medium, reversibility low, uncertainty medium, scope low
- Retroactive: no
- Decided by: agent review-architect-my1ax4va-59-i04h
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1ax4va-59-i04h
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
