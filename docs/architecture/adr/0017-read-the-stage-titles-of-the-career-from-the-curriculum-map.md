<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:17@2 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0017: Read the stage titles of the career from the curriculum map until the program lists its planned stages

## Status

- Status: revoked
- Reason: Decision 52 takes its place: the web build reads stages, reasons, readings and books from the curriculum map, not only the titles. Retired as decision 23 asks, so that one decision is in force for each subject.
- Revision: 2

## Context

The home says how long the career is, but program.yaml has only the stage that is written. The content format already supports planned stages without steps (packages/academic-content/README.md, 'Planned stages'), and odd/content-split-draft.md leaves listing all of them to a content outcome of its own, O00.

## Decision

The web build takes the titles of all the stages of a career from the table in docs/curriculum/<program>/README.md (packages/web/build/career.ts). This is a temporary bridge, removed when content/programs/<program>/program.yaml lists its planned stages.

## Rationale

Only display titles and stage numbers come from the map; every session is still built only from content/, as decision 14 asks. The bridge is one small parser with a test, it is documented as temporary, and it falls back to the content when the map is missing or does not match. Choosing the permanent identifiers of the planned stages belongs to the content work, not to a screen.

## Consequences

Until the program lists its stages, the web build depends on the format of a table in a document. If the map exists but no row matches, the career silently becomes as long as the content. Career.ts, the Plans parameter and plansOf must be deleted when program.yaml lists the planned stages.

## Alternatives considered

- **Add the other 19 trunk stages to route.stages in content/programs/physics-mathematics/program.yaml as planned stages (id and title, without steps), and delete packages/web/build/career.ts, the Plans type and parameter, careerOf and plansOf.**: It is the final form, but it fixes 19 permanent identifiers and the outline of the program inside a change about the home, ahead of the content outcome that is meant to define them.

## Evidence

- [supports] Personal Harness architect review: Only display titles and stage numbers come from the map; every session is still built only from content/, as decision 14 asks. The bridge is one small parser with a test, it is documented as temporary, and it falls back to the content when the map is missing or does not match. Choosing the permanent identifiers of the planned stages belongs to the content work, not to a screen.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my17ktvp-47-fdwk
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
