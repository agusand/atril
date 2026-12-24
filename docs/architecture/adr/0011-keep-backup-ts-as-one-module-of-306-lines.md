<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:11@2 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0011: Keep backup.ts as one module of 306 lines

## Status

- Status: revoked
- Reason: Replaced by decision 16, see decision 23
- Revision: 2

## Context

The new file has 306 lines. The digest rules, the locks, the folder checks and the SQLite access already live in journal-digest.ts, data-lock.ts, folders.ts and storage.ts. What remains is short functions about one subject, the copies in a folder.

## Decision

packages/server/src/backup.ts stays one module that makes, reads, compares and rotates the copies of personal.db, although it is slightly over the guideline of about 300 lines.

## Rationale

The file has one reason to change: how copies are made and kept. Its functions are short and at one level each, and rotation depends on the same private Copy and End types that the reading of copies produces. Decision architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:5 applied the same criterion to personal-store.ts.

## Consequences

Readers find the whole policy of copies in one place. Restore and export must go in modules of their own. If this file gains another responsibility, or its file helpers become shared by several modules, the split is judged again.

## Alternatives considered

- **Move KEPT, rotate, copiesIn, namesIn and the Copy, Copies and End types to a new packages/server/src/backup-rotation.ts and import them from backup.ts.**: copyInto, copyBefore and backupState also use copiesIn, namesIn and endOf, so the split would export private details and add a dependency in both directions, only to save a few lines over the guideline.

## Evidence

- [supports] Personal Harness architect review: The file has one reason to change: how copies are made and kept. Its functions are short and at one level each, and rotation depends on the same private Copy and End types that the reading of copies produces. Decision architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:5 applied the same criterion to personal-store.ts.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:10@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my11nsyj-30-89kg
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent el-gentleman
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
