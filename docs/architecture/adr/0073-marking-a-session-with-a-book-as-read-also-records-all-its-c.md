<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:73@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0073: Marking a session with a book as read also records all its chapters as read. Undoing that mark opens the session again, but its chapters stay read in the study for ever, because chaptersTakenBack only

## Status

- Status: adopted
- Revision: 1

## Context

The architect (review-architect-my21wii0-5u-t0ps) asked: Marking a session with a book as read also records all its chapters as read. Undoing that mark opens the session again, but its chapters stay read in the study for ever, because chaptersTakenBack only takes back those of a light reading. Should undo take back the chapters that the mark itself recorded? Options: Undo also takes back the chapters that the mark recorded, and only those; Leave it as it is: the chapters of a session stay read.

## Decision

Undo also takes back the chapters that the mark recorded, and only those

## Rationale

Justification of the architect (review-architect-my21wii0-5u-t0ps), delegated by the developer: The reason written for keeping them, that beginning a session again is to work once more with chapters that were read, does not hold for a mark made by mistake. Undo promises to take back the last thing and only that, and a false reading in a journal that is kept for ever is hard to find later.

## Consequences

After a mistaken mark and Ctrl Z the study is as it was, also for the export and for whatever reads the chapters later. Chapters that were already read stay read. It adds one field to a change and to two events.

## Alternatives considered

- **Leave it as it is: the chapters of a session stay read**: It keeps the rule that was there for 'Volver a pendiente', where one did read them. After a mistaken mark the study goes on saying that chapters nobody read are read, and nothing on the screen says so or lets one correct it.

## Evidence

- [supports] Personal Harness architect question dialog: Agustín Andreacchi chose "Undo also takes back the chapters that the mark recorded, and only those" in the architect's question and delegated the justification to the architect (review-architect-my21wii0-5u-t0ps)
- [supports] Personal Harness architect review: The reason written for keeping them, that beginning a session again is to work once more with chapters that were read, does not hold for a mark made by mistake. Undo promises to take back the last thing and only that, and a false reading in a journal that is kept for ever is hard to find later.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 3
- Factors: not given
- Retroactive: no
- Decided by: developer Agustín Andreacchi
- Owned by role: developer
- Validation: not-required
- Approvals:
  - developer Agustín Andreacchi approved adoption, evidence: Agustín Andreacchi chose "Undo also takes back the chapters that the mark recorded, and only those" in the architect's question and delegated the justification to the architect (review-architect-my21wii0-5u-t0ps)

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: developer Agustín Andreacchi
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
