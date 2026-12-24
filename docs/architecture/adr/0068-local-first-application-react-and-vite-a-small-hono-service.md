<!-- oa-origin: architecture:14d5f8cf-d900-4c45-9702-eb586e6e668d:decision:68@1 -->
<!-- Derived from the Organic Architecture store. Do not edit by hand: change the store and run `organic-architecture docs publish`. -->

# ADR 0068: Local-first application: React and Vite, a small Hono service, and SQLite for the personal state and the notes

## Status

- Status: adopted
- Revision: 1

## Context

This takes the place of decision 3 and changes only where the notes live. Decision 3 kept them as Markdown files because the developer wanted to edit them outside. Since then the service gained versions, both versions when two devices write, undo, copies with a chain, a copy on GitHub and an export in Markdown, all of them for texts in the database. The developer was shown what each option gives and chose again on 2026-12-24.

## Decision

The application is a React single-page PWA built with Vite. A small Hono service on Node 24, listening only on the loopback address of the home computer and published to the developer's devices through Tailscale Serve, owns all data. Personal state lives in one SQLite file through node:sqlite, as current-state tables plus one append-only journal written in the same transaction. Notes are one more kind of text in that same file, with the same versions, undo, copies and export as answers and doubts; they are read outside the application through the export and edited only inside it. Validated content goes to a second, disposable database. State is keyed by content identifiers, which are never rewritten: old ones are resolved through the content ledger when reading. Formulas are written in TeX and rendered with KaTeX.

## Rationale

One mechanism keeps every text of the person: a note gets at once the same guarantees, and one search covers notes, doubts and problems. Files edited outside would need a second mechanism for conflicts between devices, history and copies.

## Consequences

Notes cannot be edited with another program. The export is what lets them outlive the application, so it must always carry them. A version of the application older than the notes refuses a study that has one. A search reads every text: about 0.3 s with 5,000 texts of 1,500 characters. The rest of decision 3 stands, except that the second copy is now on GitHub.

## Alternatives considered

- **Notes as Markdown files with an index in the database**: They can be edited outside, but history, conflicts between devices and copies would need a second mechanism, and a note and its index are not saved atomically
- **IndexedDB first with synchronization**: It puts the main copy in browser storage that can be evicted and needs synchronization from the first day
- **Full event sourcing**: Event versions and replayed projections cost too much for one user; the journal gives the history

## Evidence

- [supports] packages/server/test/notes.test.ts: Notes with versions, deletion, undo, copies and export through the existing mechanism, without a change in the tables

## Policies

- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:8@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:11@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:12@2`
- `architecture:c9b98dbd-348f-4d1c-b8e1-a82aa865616f:policy:15@2`

## Authority and approval

- Level: 3
- Factors: not given
- Retroactive: no
- Decided by: developer Agustín Andreacchi
- Owned by role: developer
- Validation: not-required
- Approvals:
  - developer Agustín Andreacchi approved adoption, evidence: Asked '¿Dónde querés que se guarden tus notas?' with a table of what each option gives, the developer chose 'En Atril, con exportación (recomendada)' (2026-12-24). The rest is what they had approved in decision 3.

## Supersession chain

- Supersedes: [ADR 0003](0003-local-first-application-react-and-vite-a-small-hono-service.md)
- Superseded by: none

## Provenance

- Origin: architecture
- Recorded by: developer Agustín Andreacchi
- Source: manual

## Reconsideration

- Provisional: no
- Reconsider when: none
- Reconsiderations: none
