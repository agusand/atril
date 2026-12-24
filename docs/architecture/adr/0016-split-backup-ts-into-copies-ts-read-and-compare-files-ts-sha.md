<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:16@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0016: Split backup.ts into copies.ts (read and compare), files.ts (shared file helpers) and known-branches.ts (the kept answers)

## Status

- Status: adopted
- Revision: 1

## Context

Decision 11 kept backup.ts as one module of 306 lines, and said that the split is judged again if the file gains another responsibility or its file helpers become shared by several modules. Both happen in this change: comparing histories from the last common change and keeping the person's answer are new responsibilities, and putInPlace and orCopyFailed are now used by both backup.ts and known-branches.ts.

## Decision

packages/server/src/backup.ts keeps the policy of making, keeping and rotating copies. copies.ts reads personal databases and folders of copies and compares their histories, without changing them. files.ts holds the file helpers that several modules share. known-branches.ts owns known-branches.json. This replaces architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:11. The one-line read of the last journal row that architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:12 places in backup.ts now lives in copies.ts, still apart from the one in personal-store.ts.

## Rationale

The recorded condition to judge decision 11 again is met. The parts now change for different reasons: how copies are kept, how histories are compared, and how an answer is stored. Dependencies go one way: backup.ts uses copies.ts, known-branches.ts and files.ts, and none of them imports backup.ts. personal-store.ts and study.ts take only the location and advice helpers from copies.ts instead of depending on the backup policy for them.

## Consequences

Point, Copy and the reading functions are exported between modules of the package, but index.ts publishes only the Ahead, Comparison and CopiesState types. Later work that reads copies can use copies.ts without importing the rotation policy. Decision 11 no longer describes the code and should be marked as superseded.

## Alternatives considered

- **Move the contents of copies.ts, files.ts and known-branches.ts back into packages/server/src/backup.ts, as decision 11 says.**: It would make one module of well over 400 lines with several reasons to change, and any module that only reads or compares copies would depend on the one that creates and deletes them.

## Evidence

- [supports] Personal Harness architect review: The recorded condition to judge decision 11 again is met. The parts now change for different reasons: how copies are kept, how histories are compared, and how an answer is stored. Dependencies go one way: backup.ts uses copies.ts, known-branches.ts and files.ts, and none of them imports backup.ts. personal-store.ts and study.ts take only the location and advice helpers from copies.ts instead of depending on the backup policy for them.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my15wozi-3x-fqdy
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my15wozi-3x-fqdy
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
