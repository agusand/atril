<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:62@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0062: Keep the list of the person's own books in packages/web/build/own-books.ts until the study service has a place for it

## Status

- Status: adopted
- Revision: 1

## Context

Until now the build read that table through bibliography.ts, which this commit deletes with the rest of the bridge to docs/curriculum. The list is personal and belongs to no program, so it does not fit in content/, and the service has no field for it yet.

## Decision

The books that the person has, with what is known of each copy and what to check in it, are written as typed data in packages/web/build/own-books.ts, although docs/curriculum/physics-mathematics/bibliography.md also lists them under 'Tus 12 libros'.

## Rationale

The application needs one typed source that it can check against the catalogue, and the document is no longer read by any code. The list is short, changes rarely, and its file and the README both say that it is temporary. A test pins that the thirteen books appear once each and on the copy that is read.

## Consequences

The two lists can differ, and already do: thirteen books here and twelve in the document. The one in own-books.ts is what the learner sees. When the service can record owned books, the list moves there and the file is deleted.

## Alternatives considered

- **Keep a parser of the 'Tus 12 libros' table of docs/curriculum/physics-mathematics/bibliography.md in packages/web/build and delete own-books.ts**: It would bring back the dependence of the build on the headings and tables of a document, which this commit removes, and would match books by author and title instead of by the identifier of the catalogue.

## Evidence

- [supports] Personal Harness architect review: The application needs one typed source that it can check against the catalogue, and the document is no longer read by any code. The list is short, changes rarely, and its file and the README both say that it is temporary. A test pins that the thirteen books appear once each and on the copy that is read.

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 1
- Derived level: 1
- Factors: impact low, reversibility low, uncertainty low, scope low
- Retroactive: yes
- Decided by: agent review-architect-my1yvpym-52-i8ll
- Owned by role: agent
- Validation: not-required
- Approvals: none

## Supersession chain

- Supersedes: none
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: agent review-architect-my1yvpym-52-i8ll
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
