<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:51@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0051: Keep the signs of an earlier study in deploy/src/cli.ts as well as in the service

## Status

- Status: adopted
- Revision: 1

## Context

Recovering on a new computer must not speak of a study that cannot be read. The command needs to know whether the folder ever had one, and the service answers only with sentences.

## Decision

hadStudy in deploy/src/cli.ts recognises by file name whether a data folder has or had a study, although createStudy in packages/server/src/study.ts has its own list of those signs (the content database, the folder of copies and leftByRestore).

## Rationale

The two lists serve different purposes: the service refuses to create a study over a lost one, and the command only chooses which sentences to show. The one in the command is deliberately wider, since any replaced- file counts. It changes no data, and a restore always puts aside what was there.

## Consequences

A new kind of sign added to the service has to be added to hadStudy too. If it is forgotten, the worst case is a wrong sentence saying that nothing is lost, while the files stay in the folder.

## Alternatives considered

- **Export from packages/server/src/restore.ts a function signsOfStudy(dataDirectory) that returns personal.db, content.db, the folder of copies and leftByRestore, and use it in createStudy and in deploy/src/cli.ts instead of hadStudy.**: It changes how the service guards the creation of a study, only to choose a sentence in one command, and the cost of a missed sign is only wording.

## Evidence

- [supports] Personal Harness architect review: The two lists serve different purposes: the service refuses to create a study over a lost one, and the command only chooses which sentences to show. The one in the command is deliberately wider, since any replaced- file counts. It changes no data, and a restore always puts aside what was there.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:10@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1t9f61-38-o49g
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1t9f61-38-o49g
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
