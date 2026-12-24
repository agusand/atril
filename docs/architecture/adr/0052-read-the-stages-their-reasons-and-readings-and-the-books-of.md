<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:52@2 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0052: Read the stages, their reasons and readings, and the books of a career from docs/curriculum until the program lists them

## Status

- Status: revoked
- Reason: Fulfilled: content/ lists the planned stages with their purpose, reason and works, so the web build no longer reads docs/curriculum and career.ts, bibliography.ts and read-plan.ts are deleted.
- Revision: 2

## Context

Decision 17 allows only the titles and numbers of the stages to come from the map. The complete route and the shared library need more, and the content format work that would hold it is the next piece of work.

## Decision

This takes the place of decision 17. Until content/programs/<program>/program.yaml lists its planned stages with their purpose and resources, the web build reads from docs/curriculum/<program>/ the stages of the trunk, the destinations and the branches, with their purpose, reason, readings and what they lead to, and the books of the bibliography with where they are read, how sure their chapters are and which ones the person has. Only packages/web/build/career.ts, bibliography.ts and read-plan.ts read those documents. Study sessions are still built only from content/.

## Rationale

The extension keeps the reason behind decision 17: it is a temporary bridge for display, it does not feed any session, and it leaves the permanent identifiers to the content work. The reading is confined to three build files behind the Plan type, content/ wins where both speak of the same thing, and a test reads the real documents and checks the number of stages, that each has a purpose, that every code resolves and how many books are owned.

## Consequences

The build depends on the headings, field names and tables of several documents, so editing them can break the test. The addresses of stages use the codes of the documents (e05, d1, r2) and may change when the program defines its own identifiers; an old one then opens the route without a stage. When program.yaml lists the planned stages, career.ts, bibliography.ts, read-plan.ts and the Plans parameter are deleted.

## Alternatives considered

- **Add the planned stages, with purpose and resources, to route.stages in content/programs/physics-mathematics/program.yaml and their books to the catalogue now, and delete career.ts, bibliography.ts, read-plan.ts and the Plans parameter**: It is the final form, but it would fix the permanent identifiers of 33 stages and dozens of works, many with titles or editions still unconfirmed, inside a change about two screens and ahead of the content format work that has to define them.

## Evidence

- [supports] Personal Harness architect review: The extension keeps the reason behind decision 17: it is a temporary bridge for display, it does not feed any session, and it leaves the permanent identifiers to the content work. The reading is confined to three build files behind the Plan type, content/ wins where both speak of the same thing, and a test reads the real documents and checks the number of stages, that each has a purpose, that every code resolves and how many books are owned.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`

## Authority and approval

- Level: 2
- Derived level: 2
- Factors: impact medium, reversibility low, uncertainty low, scope low
- Retroactive: no
- Decided by: agent review-architect-my1ufwhu-3h-woxg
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
