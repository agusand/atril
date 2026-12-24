<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:36@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0036: Check the digests of a copy with unknown values each time that the state of the copies is read

## Status

- Status: adopted
- Revision: 1

## Context

hasNewerValues goes through orNewer, which reads the whole copy when a value cannot be understood. GET /backups calls backupState synchronously, so the service does not answer meanwhile. The README measures 3 s for making a copy with every check at 5 years of use (171 MB), so several copies of a newer version would add up to a noticeable wait on each request.

## Decision

copiesIn keeps deciding that a copy with the same tables is of a newer version only after checkIntegrity and checkContents have read all of it, also when GET /backups asks for the state in the process of the service.

## Rationale

The full read happens only for copies apart from the study that hold a current value that this version does not know, which needs a return to an older version and an older study. It ends when the person updates, which is what the messages ask for. In exchange, a copy with a changed letter is not presented as sound and of a newer version. The ordinary case reads only the values set after the last common change.

## Consequences

While an older version runs next to such copies, GET /backups costs one whole read of each of them. If that wait is noticed in use, the result can be kept by name, size and date of the file, or be taken from the process that makes the daily copies.

## Alternatives considered

- **In copiesIn, list a copy as newer as soon as a current value cannot be decoded, without checkIntegrity or checkContents, and leave the check of the digests to kindOf in planRecovery.**: The start, the backup command and GET /backups would then say 'It is not damaged' of a copy with the same tables whose text changed on the disk, which is the difference that this change exists to tell.

## Evidence

- [supports] Personal Harness architect review: The full read happens only for copies apart from the study that hold a current value that this version does not know, which needs a return to an older version and an older study. It ends when the person updates, which is what the messages ask for. In exchange, a copy with a changed letter is not presented as sound and of a newer version. The ordinary case reads only the values set after the last common change.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 2
- Derived level: 2
- Factors: impact medium, reversibility low, uncertainty low, scope low
- Retroactive: no
- Decided by: agent review-architect-my1ikh73-10-dda4
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1ikh73-10-dda4
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
